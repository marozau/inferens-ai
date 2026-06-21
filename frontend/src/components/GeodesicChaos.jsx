import React, { useEffect, useRef, useImperativeHandle, forwardRef } from "react";
import * as THREE from "three";

/**
 * GeodesicChaos — Three.js WebGL chaos→order visual.
 *
 * Adopts the motion pattern from a shared reference:
 *  - subdivided icosahedron (geodesic sphere) as the "ordered" state
 *  - thousands of particles scattered in a turbulent nebula as "chaos"
 *  - GLSL shader interpolates each particle from its chaos position to its
 *    target vertex/edge position with a per-particle stagger
 *  - warm (ember/copper) palette in chaos blends to cool (gold/ice) in order
 *  - faint knowledge-graph line segments fade in past ~45% progress
 *  - additive-blended sprite core-glow lights up near the end
 *  - pointer parallax + slow auto-orbit
 *
 * Two usage modes:
 *  - autoRun: animates progress 0 → 1 over `runDuration` once on mount.
 *    (Used in the Hero — gives a first-load reveal.)
 *  - controlled + progressRef: parent imperatively writes progress every frame.
 *    (Used in the ChaosToOrder scrollytelling — scroll drives progress.)
 *
 * Exposes an imperative `setProgress(p)` via ref for the controlled case.
 */

const warmPal = [
  [0.66, 0.45, 0.28],
  [0.79, 0.58, 0.31],
  [0.55, 0.42, 0.3],
];
// Champagne / platinum cool palette — soft, expensive, never blows out yellow.
const coolPal = [
  [0.91, 0.88, 0.82], // warm white
  [0.95, 0.92, 0.86], // platinum
  [0.85, 0.74, 0.55], // champagne
];

function geodesic(subdiv, radius) {
  const t = (1 + Math.sqrt(5)) / 2;
  let verts = [
    [-1, t, 0],
    [1, t, 0],
    [-1, -t, 0],
    [1, -t, 0],
    [0, -1, t],
    [0, 1, t],
    [0, -1, -t],
    [0, 1, -t],
    [t, 0, -1],
    [t, 0, 1],
    [-t, 0, -1],
    [-t, 0, 1],
  ].map((v) => {
    const l = Math.hypot(...v);
    return [v[0] / l, v[1] / l, v[2] / l];
  });
  let faces = [
    [0, 11, 5],
    [0, 5, 1],
    [0, 1, 7],
    [0, 7, 10],
    [0, 10, 11],
    [1, 5, 9],
    [5, 11, 4],
    [11, 10, 2],
    [10, 7, 6],
    [7, 1, 8],
    [3, 9, 4],
    [3, 4, 2],
    [3, 2, 6],
    [3, 6, 8],
    [3, 8, 9],
    [4, 9, 5],
    [2, 4, 11],
    [6, 2, 10],
    [8, 6, 7],
    [9, 8, 1],
  ];
  const mid = new Map();
  function midpoint(a, b) {
    const key = a < b ? a + "_" + b : b + "_" + a;
    if (mid.has(key)) return mid.get(key);
    const va = verts[a];
    const vb = verts[b];
    let m = [(va[0] + vb[0]) / 2, (va[1] + vb[1]) / 2, (va[2] + vb[2]) / 2];
    const l = Math.hypot(...m);
    m = [m[0] / l, m[1] / l, m[2] / l];
    const idx = verts.length;
    verts.push(m);
    mid.set(key, idx);
    return idx;
  }
  for (let s = 0; s < subdiv; s++) {
    const nf = [];
    for (const f of faces) {
      const a = midpoint(f[0], f[1]);
      const b = midpoint(f[1], f[2]);
      const c = midpoint(f[2], f[0]);
      nf.push([f[0], a, c], [f[1], b, a], [f[2], c, b], [a, b, c]);
    }
    faces = nf;
  }
  const eset = new Set();
  const edges = [];
  for (const f of faces) {
    const pairs = [
      [f[0], f[1]],
      [f[1], f[2]],
      [f[2], f[0]],
    ];
    for (const [a, b] of pairs) {
      const k = a < b ? a + "_" + b : b + "_" + a;
      if (!eset.has(k)) {
        eset.add(k);
        edges.push([a, b]);
      }
    }
  }
  const V = verts.map((v) => [v[0] * radius, v[1] * radius, v[2] * radius]);
  return { verts: V, edges };
}

const VERT_SHADER = /* glsl */ `
  attribute vec3 aChaos;
  attribute vec3 aOrder;
  attribute vec3 aWarm;
  attribute vec3 aCool;
  attribute float aRand;
  attribute float aScale;
  uniform float uProgress;
  uniform float uTime;
  uniform float uSize;
  uniform float uDpr;
  varying vec3 vColor;
  varying float vA;
  void main(){
    float p = uProgress;
    float st = clamp((p - aRand * 0.22) / 0.78, 0.0, 1.0);
    float e = st * st * (3.0 - 2.0 * st);
    vec3 pos = mix(aChaos, aOrder, e);
    float chaos = 1.0 - e;
    float t = uTime;
    pos.x += sin(t * 0.42 + aRand * 31.0) * chaos * 1.5;
    pos.y += cos(t * 0.37 + aRand * 19.0) * chaos * 1.5;
    pos.z += sin(t * 0.33 + aRand * 23.0) * chaos * 1.5;
    pos *= 1.0 + sin(t * 0.32 + aRand * 6.28) * 0.010 * e;
    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * uDpr * (300.0 / -mv.z);
    vColor = mix(aWarm, aCool, e);
    vA = mix(0.28, 0.62, e);
  }
`;

const FRAG_SHADER = /* glsl */ `
  varying vec3 vColor;
  varying float vA;
  void main(){
    // Creamy gaussian bokeh — gives a soft, expensive feel
    float d = length(gl_PointCoord - 0.5);
    float a = exp(-d * d * 7.5);
    gl_FragColor = vec4(vColor, a * vA * 0.6);
  }
`;

const GeodesicChaos = forwardRef(function GeodesicChaos(
  {
    className = "",
    autoRun = false,
    initialProgress = 0,
    runDelay = 0.5,
    runDuration = 3.2,
    opacity = 1,
    radius = 6.1,
    onProgressChange,
  },
  ref,
) {
  const containerRef = useRef(null);
  const progressRef = useRef(initialProgress);
  const targetRef = useRef(initialProgress);
  const autoStartRef = useRef(null);
  const stateRef = useRef({});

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
    const camera = new THREE.PerspectiveCamera(
      50,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      200,
    );
    camera.position.set(0, 0, 22);

    const group = new THREE.Group();
    scene.add(group);

    // ---------- geometry ----------
    const fine = geodesic(3, radius);
    const coarse = geodesic(1, radius);

    const EDGE_PTS = 5200;
    const NODE_PTS = coarse.verts.length;
    const COUNT = EDGE_PTS + NODE_PTS;

    const aChaos = new Float32Array(COUNT * 3);
    const aOrder = new Float32Array(COUNT * 3);
    const aWarm = new Float32Array(COUNT * 3);
    const aCool = new Float32Array(COUNT * 3);
    const aRand = new Float32Array(COUNT);
    const aScale = new Float32Array(COUNT);

    const setChaos = (i) => {
      let x, y, z, r2;
      do {
        x = Math.random() * 2 - 1;
        y = Math.random() * 2 - 1;
        z = Math.random() * 2 - 1;
        r2 = x * x + y * y + z * z;
      } while (r2 > 1);
      const spread = 8 + Math.pow(Math.random(), 0.6) * 5.5;
      aChaos[i * 3] = x * spread;
      aChaos[i * 3 + 1] = y * spread * 0.78;
      aChaos[i * 3 + 2] = z * spread;
    };

    let p = 0;
    for (let i = 0; i < EDGE_PTS; i++, p++) {
      const e = fine.edges[(Math.random() * fine.edges.length) | 0];
      const a = fine.verts[e[0]];
      const b = fine.verts[e[1]];
      const tt = Math.random();
      let ox = a[0] + (b[0] - a[0]) * tt;
      let oy = a[1] + (b[1] - a[1]) * tt;
      let oz = a[2] + (b[2] - a[2]) * tt;
      const l = Math.hypot(ox, oy, oz);
      ox = (ox / l) * radius;
      oy = (oy / l) * radius;
      oz = (oz / l) * radius;
      aOrder[p * 3] = ox;
      aOrder[p * 3 + 1] = oy;
      aOrder[p * 3 + 2] = oz;
      setChaos(p);
      const w = warmPal[(Math.random() * warmPal.length) | 0];
      const c =
        coolPal[Math.random() < 0.7 ? 0 : Math.random() < 0.5 ? 1 : 2];
      aWarm.set(w, p * 3);
      aCool.set(c, p * 3);
      aRand[p] = Math.random();
      aScale[p] = 0.28 + Math.pow(Math.random(), 3) * 1.0;
    }
    for (let i = 0; i < NODE_PTS; i++, p++) {
      const v = coarse.verts[i];
      aOrder[p * 3] = v[0];
      aOrder[p * 3 + 1] = v[1];
      aOrder[p * 3 + 2] = v[2];
      setChaos(p);
      aWarm.set([0.8, 0.58, 0.34], p * 3);
      aCool.set([0.96, 0.9, 0.78], p * 3);
      aRand[p] = Math.random() * 0.35;
      aScale[p] = 1.6 + Math.random() * 0.7;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(aOrder.slice(), 3),
    );
    geo.setAttribute("aChaos", new THREE.BufferAttribute(aChaos, 3));
    geo.setAttribute("aOrder", new THREE.BufferAttribute(aOrder, 3));
    geo.setAttribute("aWarm", new THREE.BufferAttribute(aWarm, 3));
    geo.setAttribute("aCool", new THREE.BufferAttribute(aCool, 3));
    geo.setAttribute("aRand", new THREE.BufferAttribute(aRand, 1));
    geo.setAttribute("aScale", new THREE.BufferAttribute(aScale, 1));

    const uniforms = {
      uProgress: { value: initialProgress },
      uTime: { value: 0 },
      uSize: { value: 3.4 },
      uDpr: { value: DPR },
    };

    const mat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: VERT_SHADER,
      fragmentShader: FRAG_SHADER,
    });

    const points = new THREE.Points(geo, mat);
    group.add(points);

    // ---------- knowledge-graph wireframe ----------
    const lpos = [];
    for (const [a, b] of coarse.edges) {
      const va = coarse.verts[a];
      const vb = coarse.verts[b];
      lpos.push(va[0], va[1], va[2], vb[0], vb[1], vb[2]);
    }
    const lgeo = new THREE.BufferGeometry();
    lgeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(lpos, 3),
    );
    const lmat = new THREE.LineBasicMaterial({
      color: 0xc9a86a,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const lines = new THREE.LineSegments(lgeo, lmat);
    group.add(lines);

    // ---------- core glow sprite ----------
    const glowTex = (() => {
      const s = 256;
      const c = document.createElement("canvas");
      c.width = s;
      c.height = s;
      const ctx = c.getContext("2d");
      const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, "rgba(220,196,150,1)");
      g.addColorStop(0.25, "rgba(201,168,106,0.5)");
      g.addColorStop(1, "rgba(201,168,106,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, s, s);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    })();
    const glowMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xc9a86a,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const glow = new THREE.Sprite(glowMat);
    glow.scale.set(13, 13, 1);
    group.add(glow);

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
      if (w === 0 || h === 0) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      uniforms.uSize.value = w < 760 ? 2.8 : 3.4;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    // ---------- autorun load animation ----------
    if (autoRun && !reduce) {
      setTimeout(() => {
        autoStartRef.current = performance.now();
        targetRef.current = 1;
      }, runDelay * 1000);
    } else if (reduce) {
      progressRef.current = 1;
      targetRef.current = 1;
    }

    // ---------- render loop ----------
    const clock = new THREE.Clock();
    let raf;
    let lastEmit = -1;
    const lerp = (a, b, t) => a + (b - a) * t;

    const tick = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      // smoothly approach target progress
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
      uniforms.uProgress.value = e;
      uniforms.uTime.value = t;
      lmat.opacity = Math.max(0, (e - 0.5) / 0.5) * 0.22;
      glowMat.opacity = Math.max(0, (e - 0.55) / 0.45) * 0.28;
      glow.scale.setScalar(9 + Math.sin(t * 0.4) * 0.6);

      // parallax + slow auto-orbit (luxury, not playful)
      pointer.px = lerp(pointer.px, pointer.tx, 0.035);
      pointer.py = lerp(pointer.py, pointer.ty, 0.035);
      group.rotation.y += dt * (reduce ? 0.012 : 0.022);
      group.rotation.x = pointer.py * 0.28;
      group.rotation.z = pointer.px * 0.08;
      camera.position.x = pointer.px * 2.0;
      camera.position.y = -pointer.py * 1.3;
      camera.lookAt(0, 0, 0);

      // emit progress
      if (onProgressChange && Math.abs(e - lastEmit) > 0.01) {
        lastEmit = e;
        onProgressChange(e);
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    stateRef.current = { renderer, geo, mat, lgeo, lmat, glowMat, glowTex };

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onPointer);
      ro.disconnect();
      geo.dispose();
      mat.dispose();
      lgeo.dispose();
      lmat.dispose();
      glowMat.dispose();
      glowTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="geodesic-chaos"
      className={"relative w-full h-full " + className}
      style={{ opacity }}
      aria-hidden="true"
    />
  );
});

export default GeodesicChaos;
