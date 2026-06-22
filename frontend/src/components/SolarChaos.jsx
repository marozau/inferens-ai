import React, { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import * as THREE from "three";

/**
 * SolarChaos — cinematic Three.js Hero scene.
 *
 * Stage 1 (ignition): ~10k volumetric chaos particles sweep inward and
 * snap onto a solar body via a radial wavefront (uFront). Behind the
 * wavefront, particles snap into a volumetric sphere with a white-gold
 * core → orange limb temperature gradient.
 *
 * Stage 2 (sustained): a procedural plasma sphere (simplex-noise FBM in
 * the fragment shader) fades up beneath the particles as their ignition
 * completes, then sustains the sun forever — convecting surface, sun-spots,
 * bright limb flares, ACES tonemapping, sRGB output.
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

// ---------- Volumetric particle ignition (chaos → sun-shaped wavefront) ----------
const PARTICLE_VERT = /* glsl */ `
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
  uniform float uFade;
  uniform float uMaxSize;
  varying vec3 vColor;
  varying float vA;
  varying float vSpark;
  varying float vHueShift;
  void main(){
    float band = 0.16;
    float c = smoothstep(uFront + band, uFront - band, aDist);
    vec3 ch = aChaos;
    float t = uTime;
    // Two-octave turbulent swirl — bigger amplitude → more dramatic chaos
    ch.x += sin(ch.y * 0.45 + t * 0.50 + aRand * 20.0) * 3.6;
    ch.y += cos(ch.z * 0.45 + t * 0.44 + aRand * 14.0) * 3.6;
    ch.z += sin(ch.x * 0.45 + t * 0.55 + aRand * 17.0) * 3.6;
    ch.x += sin(ch.z * 1.10 + t * 1.20 + aRand * 33.0) * 1.4;
    ch.y += cos(ch.x * 1.10 + t * 1.10 + aRand * 25.0) * 1.4;
    ch.z += sin(ch.y * 1.10 + t * 1.30 + aRand * 29.0) * 1.4;
    vec3 pos = mix(ch, position, c);
    // Living surface — two-octave convection that keeps roiling once ignited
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
    // Cap point size to avoid GPU square-clipping artefacts; smaller, denser
    // particles read as a luxurious soft bokeh rather than chunky squares.
    float sz = uSize * aScale * uDpr * (220.0 / -mv.z);
    gl_PointSize = min(sz, uMaxSize);
    float edge = c * (1.0 - c) * 4.0;
    float flick = 0.80 + 0.20 * sin(t * 2.3 + aRand * 40.0);
    // pre-ignition dust drifts with a slow shimmer so the chaos reads as alive
    float dustShimmer = 0.65 + 0.45 * sin(t * 0.9 + aRand * 12.0);
    // subtle per-particle hue jitter (champagne ↔ amber) for the masterpiece feel
    vHueShift = (fract(aRand * 7.13) - 0.5);
    vec3 dustCol = aDust * dustShimmer;
    dustCol.r *= 1.0 + vHueShift * 0.10;
    dustCol.g *= 1.0 - abs(vHueShift) * 0.06;
    dustCol.b *= 1.0 + vHueShift * 0.18;
    vColor = mix(dustCol, aHot, c) + vec3(1.0, 0.95, 0.78) * edge * 0.5;
    vA = (mix(0.55, 0.9, c) * mix(1.0, flick, c) + edge * 0.4) * uFade;
    // ~2% of particles get diffraction spikes — rare, jewel-like sparks
    vSpark = step(0.985, fract(aRand * 13.71)) * (0.6 + 0.4 * flick);
  }
`;
const PARTICLE_FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vA;
  varying float vSpark;
  varying float vHueShift;
  void main(){
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard; // perfect circular boundary → no square clipping
    // Three-layer Gaussian for soft luxury falloff: tight core + bloom + halo.
    float core  = exp(-d * d * 34.0);
    float bloom = exp(-d * d *  9.0) * 0.55;
    float halo  = exp(-d * d *  2.6) * 0.20;
    float a = core + bloom + halo;
    // Diffraction spike (four-arm) for the rare sparkle particles
    vec2 sp = abs(uv);
    float arm =
        (1.0 - smoothstep(0.0, 0.46, max(sp.x, sp.y))) *
        (1.0 - smoothstep(0.0, 0.022, min(sp.x, sp.y)));
    a += arm * vSpark * 0.55;
    // Subtle chromatic dispersion at the rim (warm gold-bronze tint outwards)
    vec3 col = vColor;
    col += vec3(0.55, 0.40, 0.18) * pow(d, 1.6) * 0.5;
    // Pre-multiply colour by the full intensity envelope so true-additive
    // blending sums energy cleanly and fading to vA=0 truly disappears.
    col *= a * vA * 0.62;
    gl_FragColor = vec4(col, 1.0);
  }
`;

// helpers
const mix3 = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const smooth01 = (a, b, x) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

const SolarChaos = forwardRef((props, ref) => {
  const {
    autoRun = true,
    initialProgress = 0,
    runDelay = 0.6,
    runDuration = 7.4,
  } = props || {};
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
    canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none;";
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    camera.position.set(0, 0, 15);

    // Sun anchor. Desktop: offset right so the editorial column on the left
    // stays clean. Mobile: pushed UP and back so it crowns the top of the
    // viewport and leaves a clean editorial zone below for the headline,
    // subhead and CTAs (text-only on the sun is unreadable at small sizes).
    const SUNPOS = mobile
      ? new THREE.Vector3(0.0, 5.4, -3.8)
      : new THREE.Vector3(3.6, 0.4, -1.6);
    const R = mobile ? 2.6 : 4.2;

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
    sunMesh.visible = false;
    sunG.add(sunMesh);

    // ---------- Volumetric chaos→sun particles (Stage-1 ignition) ----------
    // Smaller, denser particles render as a luxurious soft bokeh cloud rather
    // than chunky overlapping squares.
    const PCOUNT = mobile ? 9000 : 16000;
    const position = new Float32Array(PCOUNT * 3);
    const aChaos = new Float32Array(PCOUNT * 3);
    const aDist = new Float32Array(PCOUNT);
    const aDust = new Float32Array(PCOUNT * 3);
    const aHot = new Float32Array(PCOUNT * 3);
    const aRand = new Float32Array(PCOUNT);
    const aScale = new Float32Array(PCOUNT);

    const coreCol = [1.0, 0.95, 0.74];
    const bodyCol = [1.0, 0.74, 0.3];
    const limbCol = [1.0, 0.4, 0.12];

    for (let n = 0; n < PCOUNT; n++) {
      // Even direction on the sphere
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const dx = s * Math.cos(th);
      const dy = u;
      const dz = s * Math.sin(th);
      // Bias outward — defined limb, bright core via accumulation
      const r = R * Math.pow(Math.random(), 0.42);
      // Target position (in sun-group local space, so sunG.position handles offset)
      position[n * 3] = dx * r;
      position[n * 3 + 1] = dy * r;
      position[n * 3 + 2] = dz * r;
      const tt = r / R;
      aDist[n] = tt;
      // Temperature gradient: white-gold core → gold body → orange limb
      const hot =
        tt < 0.5
          ? mix3(coreCol, bodyCol, smooth01(0.0, 0.5, tt))
          : mix3(bodyCol, limbCol, smooth01(0.5, 1.0, tt));
      aHot[n * 3] = hot[0];
      aHot[n * 3 + 1] = hot[1];
      aHot[n * 3 + 2] = hot[2];
      // Dim pre-ignition dust colour — slightly brighter so chaos reads
      aDust[n * 3] = 0.62;
      aDust[n * 3 + 1] = 0.40;
      aDust[n * 3 + 2] = 0.22;
      // Chaotic origin point — wide cloud (in sun-group local space)
      let cx, cy, cz, qq;
      do {
        cx = Math.random() * 2 - 1;
        cy = Math.random() * 2 - 1;
        cz = Math.random() * 2 - 1;
        qq = cx * cx + cy * cy + cz * cz;
      } while (qq > 1);
      const sp = 11 + Math.pow(Math.random(), 0.6) * 8.5;
      aChaos[n * 3] = cx * sp;
      aChaos[n * 3 + 1] = cy * sp * 0.78;
      aChaos[n * 3 + 2] = cz * sp;
      aRand[n] = Math.random();
      aScale[n] = 0.42 + Math.pow(Math.random(), 3) * 1.7;
    }

    const partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute("position", new THREE.BufferAttribute(position, 3));
    partGeo.setAttribute("aChaos", new THREE.BufferAttribute(aChaos, 3));
    partGeo.setAttribute("aDist", new THREE.BufferAttribute(aDist, 1));
    partGeo.setAttribute("aDust", new THREE.BufferAttribute(aDust, 3));
    partGeo.setAttribute("aHot", new THREE.BufferAttribute(aHot, 3));
    partGeo.setAttribute("aRand", new THREE.BufferAttribute(aRand, 1));
    partGeo.setAttribute("aScale", new THREE.BufferAttribute(aScale, 1));
    const partU = {
      uFront: { value: 0 },
      uTime: { value: 0 },
      uSize: { value: mobile ? 2.6 : 3.0 },
      uDpr: { value: dpr },
      uFade: { value: 1 },
      uMaxSize: { value: mobile ? 28.0 : 38.0 },
    };
    const partMat = new THREE.ShaderMaterial({
      uniforms: partU,
      vertexShader: PARTICLE_VERT,
      fragmentShader: PARTICLE_FRAG,
      transparent: true,
      depthWrite: false,
      // True additive blending; the fragment shader pre-multiplies colour by
      // its full intensity envelope so this gives clean energy summation.
      blending: THREE.CustomBlending,
      blendEquation: THREE.AddEquation,
      blendSrc: THREE.OneFactor,
      blendDst: THREE.OneFactor,
    });
    const particles = new THREE.Points(partGeo, partMat);
    sunG.add(particles);

    // ---------- Ambient deep-space dust (background stars) ----------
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

    // ---------- Interaction (parallax + drag-to-orbit) ----------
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
    let progress = initialProgress; // ignition progress (0 → 1)
    let target = initialProgress;
    let autoStart = null;
    let autoTO = 0;
    if (autoRun && !reduce) {
      autoTO = setTimeout(() => {
        autoStart = performance.now();
        target = 1;
      }, runDelay * 1000);
    } else if (reduce) {
      progress = 1;
      target = 1;
    }
    let raf = 0;
    let visible = true;
    let running = false;
    const lerp = (a, b, t) => a + (b - a) * t;

    const tick = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      if (autoStart !== null) {
        const elapsed = (performance.now() - autoStart) / 1000;
        const k = Math.min(1, elapsed / runDuration);
        // easeInOutCubic
        progress = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        if (k >= 1) autoStart = null;
      } else {
        progress += (target - progress) * Math.min(dt * 4.5, 1);
      }
      const e = Math.max(0, Math.min(1, progress));

      // Particles drive the chaos→sun stage, then fade out cleanly so the
      // procedural plasma sphere takes over. Fade starts at e=0.70 and is
      // fully gone by e=0.95 → no leftover glints at full ignition.
      partU.uTime.value = t;
      partU.uFront.value = e * 1.16;
      partU.uFade.value = 1.0 - Math.min(1, Math.max(0, (e - 0.70) / 0.25));

      // Plasma sphere ignites once the wavefront has finished forming the
      // body (cross-dissolve with particles). Hide entirely while unlit so
      // it never reads as a black disk against the chaos cloud.
      const E = Math.min(1, Math.max(0, (e - 0.55) / 0.45));
      sunU.uTime.value = t;
      sunU.uIgn.value = E;
      sunMesh.visible = E > 0.0001;

      sunG.rotation.y += dt * 0.02 + vy;
      vy *= 0.93;

      // Mouse parallax for the camera
      px = lerp(px, tx, 0.04);
      py = lerp(py, ty, 0.04);
      camera.position.x = lerp(camera.position.x, -px * 2.2, 0.05);
      camera.position.y = lerp(camera.position.y, -py * 1.4, 0.05);
      camera.lookAt(0, 0, -1);

      starMat.opacity = 0.55 + 0.3 * (0.5 + 0.5 * Math.sin(t * 0.4));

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
        target = Math.max(0, Math.min(1, p));
        autoStart = null;
      },
      getProgress: () => progress,
      replay: () => {
        progress = 0;
        target = 1;
        autoStart = performance.now();
      },
    };

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(autoTO);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      ro.disconnect();
      partGeo.dispose(); partMat.dispose();
      sunMesh.geometry.dispose(); sunMat.dispose();
      starGeo.dispose(); starMat.dispose();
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
