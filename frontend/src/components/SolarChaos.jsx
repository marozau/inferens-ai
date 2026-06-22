import React, { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import * as THREE from "three";

/**
 * SolarChaos — Three.js scene where ~10,000 dust particles coalesce from
 * a turbulent nebula into an incandescent solar body.
 *
 * The visual progresses with `uFront`: an ignition wavefront that sweeps
 * from the core outward. Behind the wavefront, particles snap to their
 * target position on a volumetric sphere (slightly biased outward for a
 * defined limb), their colour shifts from dim dust → solar body, and the
 * surface keeps simmering forever via a 2-octave convection field.
 *
 * A corona + a luminous core (additive sprites) bloom in as the wavefront
 * advances. Camera is tucked back; sun is offset to the right on desktop
 * so a left-side editorial column remains readable.
 *
 * Exposes an imperative API matching the previous GeodesicChaos:
 *   - setProgress(p)
 *   - getProgress()
 *   - replay()
 */

const VERT = /* glsl */ `
  attribute vec3 aChaos;
  attribute float aDist;
  attribute vec3 aDust;
  attribute vec3 aHot;
  attribute float aRand;
  attribute float aScale;
  uniform float uFront;
  uniform float uTime;
  uniform float uSize;
  uniform float uDpr;
  varying vec3 vColor;
  varying float vA;
  void main(){
    float band = 0.16;
    float c = smoothstep(uFront + band, uFront - band, aDist);
    vec3 ch = aChaos;
    float t = uTime;
    ch.x += sin(ch.y * 0.45 + t * 0.50 + aRand * 20.0) * 2.2;
    ch.y += cos(ch.z * 0.45 + t * 0.44 + aRand * 14.0) * 2.2;
    ch.z += sin(ch.x * 0.45 + t * 0.55 + aRand * 17.0) * 2.2;
    vec3 pos = mix(ch, position, c);
    // Living surface — two-octave convection that keeps roiling after ignition
    vec3 conv = vec3(
      sin(t * 0.70 + position.y * 1.7 + aRand * 10.0),
      sin(t * 0.62 + position.z * 1.7 + aRand * 7.0),
      sin(t * 0.55 + position.x * 1.7 + aRand * 5.0)
    );
    conv += 0.5 * vec3(
      sin(t * 1.40 + position.z * 3.2 + aRand * 18.0),
      sin(t * 1.20 + position.x * 3.2 + aRand * 12.0),
      sin(t * 1.05 + position.y * 3.2 + aRand * 9.0)
    );
    pos += conv * 0.13 * c;
    pos *= 1.0 + sin(t * 0.45 + aRand * 6.28) * 0.024 * c;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * uDpr * (300.0 / -mv.z);
    float edge = c * (1.0 - c) * 4.0;
    float flick = 0.80 + 0.20 * sin(t * 2.3 + aRand * 40.0);
    vColor = mix(aDust, aHot, c) + vec3(1.0, 0.95, 0.78) * edge * 0.5;
    vA = mix(0.16, 0.9, c) * mix(1.0, flick, c) + edge * 0.4;
  }
`;

const FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vA;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    float a = exp(-d * d * 9.5);
    float core = exp(-d * d * 26.0);
    gl_FragColor = vec4(vColor + core * vec3(0.6, 0.45, 0.25), a * vA * 0.85);
  }
`;

const mix3 = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const smooth01 = (a, b, x) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

const SolarChaos = forwardRef(function SolarChaos(
  {
    autoRun = false,
    initialProgress = 0,
    runDelay = 0.6,
    runDuration = 7.4,
    opacity = 1,
    className = "",
    onProgressChange,
  },
  ref,
) {
  const containerRef = useRef(null);
  const progressRef = useRef(initialProgress);
  const targetRef = useRef(initialProgress);
  const autoStartRef = useRef(null);

  useImperativeHandle(
    ref,
    () => ({
      setProgress: (p) => {
        targetRef.current = Math.max(0, Math.min(1, p));
      },
      getProgress: () => progressRef.current,
      replay: () => {
        progressRef.current = 0;
        targetRef.current = 1;
        autoStartRef.current = performance.now();
      },
    }),
    [],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---------- renderer ----------
    const canvas = document.createElement("canvas");
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    container.appendChild(canvas);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setClearColor(0x000000, 0);
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(DPR);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 200);
    camera.position.set(0, 0, 19);

    const group = new THREE.Group();
    scene.add(group);

    // ---------- buffers ----------
    const Rs = 4.7;
    const COUNT = 14000;
    const position = new Float32Array(COUNT * 3);
    const aChaos = new Float32Array(COUNT * 3);
    const aDist = new Float32Array(COUNT);
    const aDust = new Float32Array(COUNT * 3);
    const aHot = new Float32Array(COUNT * 3);
    const aRand = new Float32Array(COUNT);
    const aScale = new Float32Array(COUNT);

    const coreCol = [1.0, 0.95, 0.74];
    const bodyCol = [1.0, 0.74, 0.3];
    const limbCol = [1.0, 0.4, 0.12];

    for (let n = 0; n < COUNT; n++) {
      // even direction on sphere
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const dx = s * Math.cos(th);
      const dy = u;
      const dz = s * Math.sin(th);
      // bias outward — defined limb, bright core via accumulation
      const r = Rs * Math.pow(Math.random(), 0.42);
      position[n * 3] = dx * r;
      position[n * 3 + 1] = dy * r;
      position[n * 3 + 2] = dz * r;
      const t = r / Rs;
      aDist[n] = t;
      // temperature gradient: white-gold core → gold body → orange limb
      const hot =
        t < 0.5
          ? mix3(coreCol, bodyCol, smooth01(0.0, 0.5, t))
          : mix3(bodyCol, limbCol, smooth01(0.5, 1.0, t));
      aHot[n * 3] = hot[0];
      aHot[n * 3 + 1] = hot[1];
      aHot[n * 3 + 2] = hot[2];
      // dim pre-ignition dust colour
      aDust[n * 3] = 0.42;
      aDust[n * 3 + 1] = 0.27;
      aDust[n * 3 + 2] = 0.14;
      // chaotic origin point
      let x, y, z, r2;
      do {
        x = Math.random() * 2 - 1;
        y = Math.random() * 2 - 1;
        z = Math.random() * 2 - 1;
        r2 = x * x + y * y + z * z;
      } while (r2 > 1);
      const sp = 9 + Math.pow(Math.random(), 0.6) * 5.5;
      aChaos[n * 3] = x * sp;
      aChaos[n * 3 + 1] = y * sp * 0.72;
      aChaos[n * 3 + 2] = z * sp;
      aRand[n] = Math.random();
      aScale[n] = 0.42 + Math.pow(Math.random(), 3) * 1.7;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(position, 3));
    geo.setAttribute("aChaos", new THREE.BufferAttribute(aChaos, 3));
    geo.setAttribute("aDist", new THREE.BufferAttribute(aDist, 1));
    geo.setAttribute("aDust", new THREE.BufferAttribute(aDust, 3));
    geo.setAttribute("aHot", new THREE.BufferAttribute(aHot, 3));
    geo.setAttribute("aRand", new THREE.BufferAttribute(aRand, 1));
    geo.setAttribute("aScale", new THREE.BufferAttribute(aScale, 1));

    const uniforms = {
      uFront: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: 4.2 },
      uDpr: { value: DPR },
    };
    const mat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: VERT,
      fragmentShader: FRAG,
    });
    const points = new THREE.Points(geo, mat);
    group.add(points);

    // ---------- corona + core sprites ----------
    function radialTex(stops) {
      // Higher-resolution canvas so the texture doesn't band/pixelate when the
      // sprite is magnified to fill a large portion of the viewport.
      const SIZE = 512;
      const c = document.createElement("canvas");
      c.width = c.height = SIZE;
      const x = c.getContext("2d");
      const half = SIZE / 2;
      const grd = x.createRadialGradient(half, half, 0, half, half, half);
      stops.forEach(([off, col]) => grd.addColorStop(off, col));
      x.fillStyle = grd;
      x.fillRect(0, 0, SIZE, SIZE);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = true;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return tex;
    }
    const coronaMat = new THREE.SpriteMaterial({
      map: radialTex([
        [0,    "rgba(255,205,130,.85)"],
        [0.12, "rgba(255,180,85,.62)"],
        [0.30, "rgba(255,140,55,.35)"],
        [0.55, "rgba(255,120,45,.16)"],
        [0.80, "rgba(255,115,40,.05)"],
        [1,    "rgba(255,110,40,0)"],
      ]),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const corona = new THREE.Sprite(coronaMat);
    group.add(corona);

    const coreMat = new THREE.SpriteMaterial({
      map: radialTex([
        [0, "rgba(255,250,230,1)"],
        [0.35, "rgba(255,225,170,.55)"],
        [1, "rgba(255,210,150,0)"],
      ]),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const core = new THREE.Sprite(coreMat);
    group.add(core);

    // ---------- outer atmospheric halo (gives volumetric depth) ----------
    const haloMat = new THREE.SpriteMaterial({
      map: radialTex([
        [0,    "rgba(255,180,90,0.20)"],
        [0.08, "rgba(255,165,75,0.16)"],
        [0.18, "rgba(255,140,60,0.10)"],
        [0.32, "rgba(255,120,50,0.065)"],
        [0.50, "rgba(255,100,40,0.035)"],
        [0.70, "rgba(255,95,35,0.015)"],
        [0.88, "rgba(255,90,30,0.005)"],
        [1,    "rgba(255,90,30,0)"],
      ]),
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.scale.setScalar(Rs * 6.5);
    group.add(halo);

    // ---------- ambient deep-space dust (depth + life in the dark side) ----------
    const STAR_COUNT = 380;
    const starPos = new Float32Array(STAR_COUNT * 3);
    const starCol = new Float32Array(STAR_COUNT * 3);
    const starPhase = new Float32Array(STAR_COUNT);
    for (let i = 0; i < STAR_COUNT; i++) {
      // Distribute on a sphere shell well behind/around the sun, biased away from
      // direct line of sight so they read as background.
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const r = 18 + Math.random() * 22;
      starPos[i * 3]     = s * Math.cos(th) * r;
      starPos[i * 3 + 1] = u * r * 0.7;
      starPos[i * 3 + 2] = s * Math.sin(th) * r - 12;
      // Cool palette to contrast the warm sun
      const warm = Math.random() < 0.25;
      const base = warm ? [1.0, 0.78, 0.45] : [0.78, 0.82, 0.95];
      const mag = 0.4 + Math.random() * 0.6;
      starCol[i * 3]     = base[0] * mag;
      starCol[i * 3 + 1] = base[1] * mag;
      starCol[i * 3 + 2] = base[2] * mag;
      starPhase[i] = Math.random() * Math.PI * 2;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    starGeo.setAttribute("color", new THREE.BufferAttribute(starCol, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.13,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      opacity: 0.85,
    });
    const stars = new THREE.Points(starGeo, starMat);
    // Attach to the parent SCENE (not the rotating group) so they read as
    // fixed background dust regardless of sun rotation.
    scene.add(stars);

    // ---------- solar flares (1–2 active at once, lifetime ~3.5s) ----------
    const FLARE_SLOTS = 3;
    const PER_FLARE = 64;
    const flarePos = new Float32Array(FLARE_SLOTS * PER_FLARE * 3);
    const flareCol = new Float32Array(FLARE_SLOTS * PER_FLARE * 3);
    const flareGeo = new THREE.BufferGeometry();
    flareGeo.setAttribute("position", new THREE.BufferAttribute(flarePos, 3));
    flareGeo.setAttribute("color", new THREE.BufferAttribute(flareCol, 3));
    const flareMat = new THREE.PointsMaterial({
      size: 0.55,
      vertexColors: true,
      map: radialTex([
        [0, "rgba(255,240,200,1)"],
        [0.45, "rgba(255,170,80,0.45)"],
        [1, "rgba(255,120,40,0)"],
      ]),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      opacity: 1,
    });
    const flarePoints = new THREE.Points(flareGeo, flareMat);
    group.add(flarePoints);

    const flares = [];
    for (let i = 0; i < FLARE_SLOTS; i++) {
      flares.push({
        alive: false,
        t0: 0,
        dur: 3.5,
        ox: 0, oy: 0, oz: 0,
        tx: 0, ty: 0, tz: 0,
        magnitude: 1,
        peak: 1.2,
      });
    }
    let lastSpawn = -1;
    let nextSpawnGap = 4000;
    const spawnFlare = (now) => {
      const slot = flares.find((f) => !f.alive);
      if (!slot) return;
      // Random surface point as origin.
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const ox = s * Math.cos(th), oy = u, oz = s * Math.sin(th);
      // Build a tangent perpendicular to origin.
      let ax = Math.random() - 0.5, ay = Math.random() - 0.5, az = Math.random() - 0.5;
      // Gram-Schmidt: subtract origin component.
      const dot = ax * ox + ay * oy + az * oz;
      ax -= dot * ox; ay -= dot * oy; az -= dot * oz;
      const tl = Math.hypot(ax, ay, az) || 1;
      ax /= tl; ay /= tl; az /= tl;
      slot.alive = true;
      slot.t0 = now;
      slot.dur = 3200 + Math.random() * 1500;
      slot.ox = ox; slot.oy = oy; slot.oz = oz;
      slot.tx = ax; slot.ty = ay; slot.tz = az;
      slot.magnitude = 0.55 + Math.random() * 0.4;
      slot.peak = 1.18 + Math.random() * 0.3;
    };
    // Hide all flare points initially (zero color = invisible with additive).
    for (let i = 0; i < FLARE_SLOTS * PER_FLARE * 3; i++) {
      flareCol[i] = 0;
    }

    const updateFlares = (now, igniteE) => {
      const gated = igniteE > 0.55;
      if (gated && (lastSpawn < 0 || now - lastSpawn > nextSpawnGap)) {
        spawnFlare(now);
        lastSpawn = now;
        nextSpawnGap = 4000 + Math.random() * 2000;
      }
      const headTint = [1.6, 1.3, 0.85];
      const tailTint = [1.4, 0.6, 0.18];
      for (let fi = 0; fi < FLARE_SLOTS; fi++) {
        const f = flares[fi];
        const base = fi * PER_FLARE * 3;
        if (!f.alive) {
          for (let p = 0; p < PER_FLARE * 3; p++) {
            flareCol[base + p] = 0;
          }
          continue;
        }
        const elapsed = now - f.t0;
        const lifeT = elapsed / f.dur;
        if (lifeT >= 1) {
          f.alive = false;
          for (let p = 0; p < PER_FLARE * 3; p++) {
            flareCol[base + p] = 0;
          }
          continue;
        }
        for (let p = 0; p < PER_FLARE; p++) {
          const trail = p / (PER_FLARE - 1);
          // Stretched trail offset → longer visible streak
          const tau = Math.max(0, lifeT - trail * 0.25);
          const a = Math.sin(Math.PI * tau);
          const rOut = 1 + 0.42 * a;
          const along = (a - trail * 0.03) * f.peak;
          const i3 = base + p * 3;
          flarePos[i3]     = (f.ox * rOut + f.tx * along * f.magnitude) * Rs;
          flarePos[i3 + 1] = (f.oy * rOut + f.ty * along * f.magnitude) * Rs;
          flarePos[i3 + 2] = (f.oz * rOut + f.tz * along * f.magnitude) * Rs;
          // Head bright + warm-white, tail fades to deep orange. Additive blending
          // gives the streak its luminous head naturally.
          const fade = (1 - trail) * Math.sin(Math.PI * tau) * Math.max(0, 1 - lifeT * 0.55) * igniteE;
          const mix = trail;
          flareCol[i3]     = (headTint[0] * (1 - mix) + tailTint[0] * mix) * fade;
          flareCol[i3 + 1] = (headTint[1] * (1 - mix) + tailTint[1] * mix) * fade;
          flareCol[i3 + 2] = (headTint[2] * (1 - mix) + tailTint[2] * mix) * fade;
        }
      }
      flareGeo.attributes.position.needsUpdate = true;
      flareGeo.attributes.color.needsUpdate = true;
    };

    // ---------- pointer parallax ----------
    const pointer = { tx: 0, ty: 0, px: 0, py: 0 };
    const onPointer = (e) => {
      pointer.tx = e.clientX / window.innerWidth - 0.5;
      pointer.ty = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onPointer);

    // ---------- resize ----------
    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      if (w < 900) {
        group.position.set(0, 3.4, 0);
        group.scale.setScalar(0.78);
        uniforms.uSize.value = 4.0;
      } else {
        group.position.set(4.8, 0.6, 0);
        group.scale.setScalar(1.0);
        uniforms.uSize.value = 4.6;
      }
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    // ---------- autorun ----------
    if (autoRun && !reduce) {
      setTimeout(() => {
        autoStartRef.current = performance.now();
        targetRef.current = 1;
      }, runDelay * 1000);
    } else if (reduce) {
      progressRef.current = 1;
      targetRef.current = 1;
    }

    // ---------- loop ----------
    const clock = new THREE.Clock();
    let raf;
    let lastEmit = -1;
    const lerp = (a, b, t) => a + (b - a) * t;

    const tick = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      let prog = progressRef.current;
      const target = targetRef.current;
      if (autoStartRef.current !== null) {
        const elapsed = (performance.now() - autoStartRef.current) / 1000;
        const k = Math.min(1, elapsed / runDuration);
        // easeInOutCubic
        const eased =
          k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        prog = eased;
        progressRef.current = prog;
        if (k >= 1) autoStartRef.current = null;
      } else {
        prog += (target - prog) * Math.min(dt * 4.5, 1);
        progressRef.current = prog;
      }
      const e = Math.max(0, Math.min(1, prog));

      uniforms.uTime.value = t;
      uniforms.uFront.value = e * 1.16;

      const pulse = 1 + Math.sin(t * 0.5) * 0.03;
      const shimmer = 0.9 + 0.1 * Math.sin(t * 0.8);
      coronaMat.opacity = Math.max(0, (e - 0.25) / 0.75) * 0.55 * shimmer;
      corona.scale.setScalar(Rs * 3.0 * pulse);
      coreMat.opacity =
        Math.max(0, (e - 0.1) / 0.9) * 0.8 * (0.94 + 0.06 * Math.sin(t * 1.3));
      core.scale.setScalar(Rs * 1.5 * pulse);

      // Outer atmospheric halo — slow breathing, gates with ignition.
      haloMat.opacity = Math.max(0, (e - 0.2) / 0.8) * 0.78 * (0.92 + 0.08 * Math.sin(t * 0.35));
      halo.scale.setScalar(Rs * (6.2 + 0.35 * Math.sin(t * 0.25)));

      // Twinkling background stars: gently modulate opacity via sin(t + phase).
      // Cheap because we only animate the material's opacity, not per-vertex.
      starMat.opacity = 0.55 + 0.32 * (0.5 + 0.5 * Math.sin(t * 0.4));

      updateFlares(performance.now(), e);

      pointer.px = lerp(pointer.px, pointer.tx, 0.035);
      pointer.py = lerp(pointer.py, pointer.ty, 0.035);
      group.rotation.y += dt * (reduce ? 0.012 : 0.026);
      group.rotation.z = pointer.px * 0.05;
      camera.position.x = pointer.px * 1.8;
      camera.position.y = -pointer.py * 1.2;
      // Look at world origin (not the group) so the group's x-offset
      // genuinely shifts the sun toward the right side of the viewport.
      camera.lookAt(0, 0, 0);

      if (onProgressChange && Math.abs(e - lastEmit) > 0.01) {
        lastEmit = e;
        onProgressChange(e);
      }

      renderer.render(scene, camera);
      if (visible && !document.hidden) raf = requestAnimationFrame(tick);
      else running = false;
    };

    // Pause RAF when the canvas leaves the viewport or the tab is hidden.
    // Hero is screen-1 only — once scrolled past, the GPU work was pure waste.
    let visible = true;
    let running = false;
    const startTick = () => {
      if (running || !visible || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    startTick();

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) startTick();
      },
      { rootMargin: "150px 0px" },
    );
    io.observe(container);

    const onVis = () => {
      if (!document.hidden) startTick();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onPointer);
      ro.disconnect();
      geo.dispose();
      mat.dispose();
      flareGeo.dispose();
      flareMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      haloMat.map.dispose();
      haloMat.dispose();
      coronaMat.map.dispose();
      coreMat.map.dispose();
      coronaMat.dispose();
      coreMat.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="solar-chaos"
      className={"relative w-full h-full " + className}
      style={{ opacity }}
      aria-hidden="true"
    />
  );
});

export default SolarChaos;
