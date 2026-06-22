import React, { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import * as THREE from "three";

/**
 * SolarChaos — cinematic Three.js Hero scene.
 *
 * Stage 1 (ignition): ~6k chaos particles spiral inward and coalesce toward
 * the sun's surface, fading out as their target is reached.
 * Stage 2 (sustained): a procedural plasma sphere (simplex-noise FBM in the
 * fragment shader) sustains the sun forever — convecting surface, sun-spots,
 * bright flares, chromosphere rim, ACES tonemapping, sRGB output.
 * Plus: additive atmosphere shell, billboarded corona streamers, foreground
 * monolithic blades letting the sun light bleed past, ambient deep-space
 * dust, occasional solar flare arcs (≈ every 5–7s), gentle camera parallax
 * with the cursor, and drag-to-orbit interaction.
 *
 * RAF self-pauses when the canvas leaves the viewport or the tab is hidden.
 */

// ---------- Shared GLSL: simplex noise + fbm + ACES + hash ----------
const NOISE = /* glsl */ `
  vec4 permute(vec4 x){return mod(((x*34.0)+1.0)*x,289.0);}
  vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
  float snoise(vec3 v){const vec2 C=vec2(1.0/6.0,1.0/3.0);const vec4 D=vec4(0.0,0.5,1.0,2.0);
    vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
    vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.0-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
    vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
    i=mod(i,289.0);
    vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
    float n_=0.142857142857;vec3 ns=n_*D.wyz-D.xzx;
    vec4 j=p-49.0*floor(p*ns.z*ns.z);
    vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.0*x_);
    vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.0-abs(x)-abs(y);
    vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
    vec4 s0=floor(b0)*2.0+1.0;vec4 s1=floor(b1)*2.0+1.0;vec4 sh=-step(h,vec4(0.0));
    vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
    vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
    vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
    vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);m=m*m;
    return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}
  float fbm(vec3 p){float a=0.5,s=0.0;for(int i=0;i<OCT;i++){s+=a*snoise(p);p*=2.03;a*=0.5;}return s;}
  vec3 aces(vec3 x){return clamp((x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14),0.0,1.0);}
  float hash21(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
`;

// ---------- chaos-particle ignition shaders ----------
const PARTICLE_VERT = /* glsl */ `
  attribute vec3 aTarget;
  attribute vec3 aChaos;
  attribute float aRand;
  uniform float uProgress;
  uniform float uTime;
  uniform float uSize;
  varying float vA;
  void main() {
    vec3 chaos = aChaos;
    chaos.x += sin(chaos.y * 0.4 + uTime * 0.5 + aRand * 13.0) * 1.6;
    chaos.y += cos(chaos.z * 0.4 + uTime * 0.45 + aRand * 9.0) * 1.6;
    chaos.z += sin(chaos.x * 0.4 + uTime * 0.55 + aRand * 7.0) * 1.6;
    float e = clamp(uProgress, 0.0, 1.0);
    e = e < 0.5 ? 4.0 * e * e * e : 1.0 - pow(-2.0 * e + 2.0, 3.0) / 2.0;
    vec3 pos = mix(chaos, aTarget, e);
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (180.0 / -mv.z);
    // fade in 0→0.5 then out 0.7→1
    vA = smoothstep(0.0, 0.55, e) * (1.0 - smoothstep(0.7, 1.0, e));
  }
`;
const PARTICLE_FRAG = /* glsl */ `
  varying float vA;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    float a = exp(-d * d * 10.0);
    vec3 col = mix(vec3(0.55, 0.42, 0.22), vec3(1.0, 0.78, 0.38), vA);
    gl_FragColor = vec4(col, a * vA * 0.9);
  }
`;

// ---------- canvas radial texture helper (used for sprite-based stars, flares) ----------
function radialTex(stops, anisotropy) {
  const SIZE = 256;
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
  if (anisotropy) tex.anisotropy = anisotropy;
  return tex;
}

const SolarChaos = forwardRef((props, ref) => {
  const containerRef = useRef(null);
  const apiRef = useRef({});

  useImperativeHandle(ref, () => ({
    setProgress: (p) => apiRef.current.setProgress?.(p),
    getProgress: () => apiRef.current.getProgress?.() ?? 0,
    replay: () => apiRef.current.replay?.(),
  }));

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reduce =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = window.innerWidth < 760;
    const OCT = "#define OCT 3\n";

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setClearColor(0x050402, 1);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping; // ACES applied in-shader
    const canvas = renderer.domElement;
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;z-index:2;";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    camera.position.set(0, 0, 15);

    // Sun anchor — slightly right on desktop, centred + top on mobile so the
    // editorial column on the left stays clean.
    const SUNPOS = mobile
      ? new THREE.Vector3(0.4, 2.8, -1.6)
      : new THREE.Vector3(3.6, 0.4, -1.6);
    const R = mobile ? 3.4 : 4.2;

    // ---------- SUN: procedural plasma sphere ----------
    const sunG = new THREE.Group();
    sunG.position.copy(SUNPOS);
    scene.add(sunG);

    const sunU = { uTime: { value: 0 }, uIgn: { value: 0 } };
    const sunMat = new THREE.ShaderMaterial({
      uniforms: sunU,
      vertexShader: /* glsl */ `
        varying vec3 vObj; varying vec3 vN; varying vec3 vW;
        void main(){
          vObj = position;
          vN = normalize(mat3(modelMatrix) * normal);
          vec4 wp = modelMatrix * vec4(position,1.0);
          vW = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader:
        OCT +
        NOISE +
        /* glsl */ `
        uniform float uTime, uIgn;
        varying vec3 vObj; varying vec3 vN; varying vec3 vW;
        void main(){
          vec3 p = normalize(vObj);
          float t = uTime * 0.16;
          float ca = cos(uTime * 0.04), sa = sin(uTime * 0.04);
          p.xz = mat2(ca, -sa, sa, ca) * p.xz;
          vec3 q = p * 2.3;
          float warp = fbm(q + vec3(0.0, t * 0.6, t * 0.2));
          float n = fbm(q * 1.5 + warp * 1.5 + vec3(t, 0.0, t * 0.7));
          float gran = fbm(p * 7.5 + t * 1.6);
          float v = clamp(0.5 + 0.6 * n + 0.18 * gran, 0.0, 1.0);
          vec3 low = vec3(0.32, 0.05, 0.0);
          vec3 mid = vec3(1.0, 0.42, 0.07);
          vec3 hot = vec3(1.0, 0.83, 0.42);
          vec3 wht = vec3(1.0, 0.97, 0.85);
          vec3 col = mix(low, mid, smoothstep(0.22, 0.55, v));
          col = mix(col, hot, smoothstep(0.55, 0.78, v));
          col = mix(col, wht, smoothstep(0.82, 0.97, v));
          col *= 0.45 + 0.55 * smoothstep(0.10, 0.30, v);
          col += hot * pow(max(v - 0.8, 0.0), 2.0) * 2.5;
          vec3 V = normalize(cameraPosition - vW);
          float fres = pow(1.0 - max(dot(vN, V), 0.0), 2.2);
          col += vec3(1.0, 0.5, 0.18) * fres * 1.5;
          col *= 1.6 * uIgn;
          col = aces(col);
          col += (hash21(gl_FragCoord.xy + uTime) - 0.5) * 0.012;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const sunMesh = new THREE.Mesh(
      new THREE.SphereGeometry(R, mobile ? 64 : 96, mobile ? 64 : 96),
      sunMat,
    );
    sunG.add(sunMesh);

    // ---------- Atmosphere rim shell ----------
    const atmoU = { uIgn: { value: 0 } };
    const atmo = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.12, 64, 64),
      new THREE.ShaderMaterial({
        uniforms: atmoU,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.FrontSide,
        vertexShader: /* glsl */ `
          varying vec3 vN; varying vec3 vW;
          void main(){
            vN = normalize(mat3(modelMatrix) * normal);
            vec4 wp = modelMatrix * vec4(position,1.0);
            vW = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uIgn;
          varying vec3 vN; varying vec3 vW;
          void main(){
            vec3 V = normalize(cameraPosition - vW);
            float f = pow(1.0 - max(dot(vN, V), 0.0), 3.0);
            vec3 col = vec3(1.0, 0.55, 0.2) * f * 1.6 * uIgn;
            gl_FragColor = vec4(col, f);
          }
        `,
      }),
    );
    sunG.add(atmo);

    // ---------- Corona streamers (billboard, procedural) ----------
    const corU = { uTime: { value: 0 }, uIgn: { value: 0 } };
    const corona = new THREE.Mesh(
      new THREE.PlaneGeometry(R * 7, R * 7),
      new THREE.ShaderMaterial({
        uniforms: corU,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main(){
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);
          }
        `,
        fragmentShader:
          OCT +
          NOISE +
          /* glsl */ `
          uniform float uTime, uIgn;
          varying vec2 vUv;
          void main(){
            vec2 d = vUv - 0.5;
            float r = length(d) * 2.0;
            if (r > 1.0) discard;
            float ang = atan(d.y, d.x);
            float ray = fbm(vec3(cos(ang) * 2.2, sin(ang) * 2.2, r * 1.6 - uTime * 0.12)) * 0.5 + 0.5;
            float glow = pow(clamp(1.0 - r, 0.0, 1.0), 2.4);
            float rim = smoothstep(0.30, 0.62, r);
            float c = glow * mix(0.35, 1.0, ray) * rim;
            vec3 col = mix(vec3(1.0, 0.55, 0.2), vec3(1.0, 0.8, 0.45), ray) * c * 1.7 * uIgn;
            col = aces(col);
            col += (hash21(gl_FragCoord.xy) - 0.5) * 0.008;
            gl_FragColor = vec4(col, c);
          }
        `,
      }),
    );
    corona.position.copy(SUNPOS);
    scene.add(corona);

    // ---------- Dark monoliths removed — the new shader sun is dramatic
    // enough on its own; the monoliths were occluding it on wide viewports. ----------
    const monoG = new THREE.Group();

    // ---------- Particle ignition (Stage-1 chaos → coalesce) ----------
    const PCOUNT = mobile ? 3500 : 6500;
    const targets = new Float32Array(PCOUNT * 3);
    const chaos = new Float32Array(PCOUNT * 3);
    const rands = new Float32Array(PCOUNT);
    for (let i = 0; i < PCOUNT; i++) {
      // Target = random point on sun surface (with slight outward bias for limb feel)
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const tr = R * (1.0 + Math.random() * 0.03);
      targets[i * 3] = SUNPOS.x + s * Math.cos(th) * tr;
      targets[i * 3 + 1] = SUNPOS.y + u * tr;
      targets[i * 3 + 2] = SUNPOS.z + s * Math.sin(th) * tr;
      // Chaos origin — in a wide cloud around the camera
      let cx, cy, cz, qq;
      do {
        cx = Math.random() * 2 - 1;
        cy = Math.random() * 2 - 1;
        cz = Math.random() * 2 - 1;
        qq = cx * cx + cy * cy + cz * cz;
      } while (qq > 1);
      const sp = 8 + Math.random() * 7;
      chaos[i * 3] = cx * sp + SUNPOS.x;
      chaos[i * 3 + 1] = cy * sp + SUNPOS.y;
      chaos[i * 3 + 2] = cz * sp + SUNPOS.z;
      rands[i] = Math.random();
    }
    const partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute("position", new THREE.BufferAttribute(targets, 3));
    partGeo.setAttribute("aTarget", new THREE.BufferAttribute(targets, 3));
    partGeo.setAttribute("aChaos", new THREE.BufferAttribute(chaos, 3));
    partGeo.setAttribute("aRand", new THREE.BufferAttribute(rands, 1));
    const partU = {
      uProgress: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: mobile ? 3.4 : 4.4 },
    };
    const partMat = new THREE.ShaderMaterial({
      uniforms: partU,
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);

    // ---------- Ambient deep-space dust (380 background stars) ----------
    const STAR_COUNT = mobile ? 220 : 380;
    const starPos = new Float32Array(STAR_COUNT * 3);
    const starCol = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const r = 18 + Math.random() * 22;
      starPos[i * 3] = s * Math.cos(th) * r;
      starPos[i * 3 + 1] = u * r * 0.7;
      starPos[i * 3 + 2] = s * Math.sin(th) * r - 12;
      const warm = Math.random() < 0.22;
      const base = warm ? [1.0, 0.78, 0.45] : [0.78, 0.82, 0.95];
      const mag = 0.4 + Math.random() * 0.6;
      starCol[i * 3] = base[0] * mag;
      starCol[i * 3 + 1] = base[1] * mag;
      starCol[i * 3 + 2] = base[2] * mag;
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
      opacity: 0.8,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // ---------- Solar flare arcs (1-2 active, soft sprite trail) ----------
    const FLARE_SLOTS = 3;
    const PER_FLARE = 56;
    const flarePos = new Float32Array(FLARE_SLOTS * PER_FLARE * 3);
    const flareCol = new Float32Array(FLARE_SLOTS * PER_FLARE * 3);
    const flareGeo = new THREE.BufferGeometry();
    flareGeo.setAttribute("position", new THREE.BufferAttribute(flarePos, 3));
    flareGeo.setAttribute("color", new THREE.BufferAttribute(flareCol, 3));
    const flareMat = new THREE.PointsMaterial({
      size: 0.42,
      vertexColors: true,
      map: radialTex(
        [
          [0, "rgba(255,240,200,1)"],
          [0.45, "rgba(255,170,80,0.45)"],
          [1, "rgba(255,120,40,0)"],
        ],
        renderer.capabilities.getMaxAnisotropy(),
      ),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      opacity: 1,
    });
    const flarePoints = new THREE.Points(flareGeo, flareMat);
    sunG.add(flarePoints);
    const flares = Array.from({ length: FLARE_SLOTS }, () => ({
      alive: false,
      t0: 0,
      dur: 3500,
      ox: 0, oy: 0, oz: 0,
      tx: 0, ty: 0, tz: 0,
      magnitude: 1,
      peak: 1.2,
    }));
    let lastSpawn = -1;
    let nextSpawnGap = 4500;
    const spawnFlare = (now) => {
      const slot = flares.find((f) => !f.alive);
      if (!slot) return;
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const ox = s * Math.cos(th), oy = u, oz = s * Math.sin(th);
      let ax = Math.random() - 0.5, ay = Math.random() - 0.5, az = Math.random() - 0.5;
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
    const updateFlares = (now, gateE) => {
      if (gateE > 0.55 && (lastSpawn < 0 || now - lastSpawn > nextSpawnGap)) {
        spawnFlare(now);
        lastSpawn = now;
        nextSpawnGap = 4500 + Math.random() * 2000;
      }
      const headTint = [1.6, 1.3, 0.85];
      const tailTint = [1.4, 0.6, 0.18];
      for (let fi = 0; fi < FLARE_SLOTS; fi++) {
        const f = flares[fi];
        const base = fi * PER_FLARE * 3;
        if (!f.alive) {
          for (let p = 0; p < PER_FLARE * 3; p++) flareCol[base + p] = 0;
          continue;
        }
        const elapsed = now - f.t0;
        const lifeT = elapsed / f.dur;
        if (lifeT >= 1) {
          f.alive = false;
          for (let p = 0; p < PER_FLARE * 3; p++) flareCol[base + p] = 0;
          continue;
        }
        for (let p = 0; p < PER_FLARE; p++) {
          const trail = p / (PER_FLARE - 1);
          const tau = Math.max(0, lifeT - trail * 0.25);
          const a = Math.sin(Math.PI * tau);
          const rOut = 1 + 0.42 * a;
          const along = (a - trail * 0.03) * f.peak;
          const i3 = base + p * 3;
          flarePos[i3]     = (f.ox * rOut + f.tx * along * f.magnitude) * R;
          flarePos[i3 + 1] = (f.oy * rOut + f.ty * along * f.magnitude) * R;
          flarePos[i3 + 2] = (f.oz * rOut + f.tz * along * f.magnitude) * R;
          const fade =
            (1 - trail) * Math.sin(Math.PI * tau) * Math.max(0, 1 - lifeT * 0.55) * gateE;
          const mix = trail;
          flareCol[i3]     = (headTint[0] * (1 - mix) + tailTint[0] * mix) * fade;
          flareCol[i3 + 1] = (headTint[1] * (1 - mix) + tailTint[1] * mix) * fade;
          flareCol[i3 + 2] = (headTint[2] * (1 - mix) + tailTint[2] * mix) * fade;
        }
      }
      flareGeo.attributes.position.needsUpdate = true;
      flareGeo.attributes.color.needsUpdate = true;
    };

    // ---------- Interaction ----------
    let tx = 0, ty = 0, px = 0, py = 0, vy = 0, drag = false, lx = 0;
    const onPointerMove = (e) => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
      if (drag) {
        vy += (e.clientX - lx) * 0.0007;
        lx = e.clientX;
      }
    };
    const onPointerDown = (e) => {
      drag = true;
      lx = e.clientX;
    };
    const onPointerUp = () => {
      drag = false;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointerup", onPointerUp);

    const ro = new ResizeObserver(() => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    });
    ro.observe(container);
    {
      const w = container.clientWidth;
      const h = container.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }

    // ---------- Animation loop ----------
    const clock = new THREE.Clock();
    let progress = 0; // ignition progress (0 → 1) over ~3.5s
    let raf = 0;
    let visible = true;
    let running = false;
    const lerp = (a, b, t) => a + (b - a) * t;

    const tick = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      progress = Math.min(progress + dt * (reduce ? 2.5 : 0.32), 1);
      // Sun's ignition E follows particle progress with overlap so the plasma
      // sphere fades up as particles fade out (cross-dissolve).
      const E = Math.min(1, Math.max(0, (progress - 0.45) / 0.55));

      sunU.uTime.value = t;
      sunU.uIgn.value = E;
      atmoU.uIgn.value = E;
      corU.uTime.value = t;
      corU.uIgn.value = E;
      partU.uTime.value = t;
      partU.uProgress.value = progress;

      corona.quaternion.copy(camera.quaternion);
      sunG.rotation.y += dt * 0.02 + vy;
      vy *= 0.93;

      // Mouse parallax for the camera + monoliths
      px = lerp(px, tx, 0.04);
      py = lerp(py, ty, 0.04);
      camera.position.x = lerp(camera.position.x, -px * 2.2, 0.05);
      camera.position.y = lerp(camera.position.y, -py * 1.4, 0.05);
      monoG.position.x = lerp(monoG.position.x, px * 1.1, 0.06);
      camera.lookAt(mobile ? 0 : 0, 0, -1);

      starMat.opacity = 0.55 + 0.3 * (0.5 + 0.5 * Math.sin(t * 0.4));
      updateFlares(performance.now(), E);

      renderer.render(scene, camera);

      if (visible && !document.hidden) raf = requestAnimationFrame(tick);
      else running = false;
    };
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
    const onVis = () => { if (!document.hidden) startTick(); };
    document.addEventListener("visibilitychange", onVis);

    apiRef.current = {
      setProgress: (p) => {
        progress = Math.max(0, Math.min(1, p));
      },
      getProgress: () => progress,
      replay: () => {
        progress = 0;
      },
    };

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      ro.disconnect();
      partGeo.dispose(); partMat.dispose();
      sunMesh.geometry.dispose(); sunMat.dispose();
      atmo.geometry.dispose(); atmo.material.dispose();
      corona.geometry.dispose(); corona.material.dispose();
      starGeo.dispose(); starMat.dispose();
      flareGeo.dispose(); flareMat.map.dispose(); flareMat.dispose();
      monoG.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
      renderer.dispose();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="solar-chaos"
      className="absolute inset-0 overflow-hidden"
      aria-hidden="true"
    />
  );
});

SolarChaos.displayName = "SolarChaos";

export default SolarChaos;
