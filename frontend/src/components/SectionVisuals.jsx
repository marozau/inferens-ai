import React, { useEffect } from "react";
import * as THREE from "three";

/**
 * SectionVisuals — one fixed full-window canvas, many scenes.
 *
 * Each section places a <div data-viz="loop|profiles|memory|workflows|compliance|roadmap|ignite">.
 * This host finds all of them, builds a Three.js scene per kind, and uses scissor
 * test to render each scene only inside the bounds of its host DIV. Far cheaper
 * than spawning N canvases.
 *
 * Drag-to-rotate per viz panel. Click ignite to replay.
 */

function sprite(scene, color, s) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const rad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  rad.addColorStop(0, "rgba(255,255,255,1)");
  rad.addColorStop(0.3, "rgba(255,255,255,.55)");
  rad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = rad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: tex,
      color,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  m.scale.set(s, s, 1);
  return { mesh: m, tex };
}
function pMat(map, color, size, op = 1) {
  return new THREE.PointsMaterial({
    size,
    map,
    color,
    transparent: true,
    opacity: op,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
}
function lMat(color, op = 0.7) {
  return new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: op,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
}
function ptsFrom(arr, mapTex, color, size, op = 1) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(arr, 3));
  return new THREE.Points(g, pMat(mapTex, color, size, op));
}
function makeCam(z, y = 0) {
  const c = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  c.position.set(0, y, z);
  c.lookAt(0, 0, 0);
  return c;
}

const COL = {
  gold: 0xffb454,
  champ: 0xc9a86a,
  champs: 0xe2c98f,
  plat: 0xced6e2,
  white: 0xfff3de,
};

function build_loop(SP) {
  const sc = new THREE.Scene();
  const g = new THREE.Group();
  sc.add(g);
  g.rotation.x = 0.5;
  const N = 1600, Rr = 2.6, tu = 0.32, arr = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const u = Math.random() * 6.283, v = Math.random() * 6.283;
    arr[i * 3] = (Rr + tu * Math.cos(v)) * Math.cos(u);
    arr[i * 3 + 1] = tu * Math.sin(v);
    arr[i * 3 + 2] = (Rr + tu * Math.cos(v)) * Math.sin(u);
  }
  g.add(ptsFrom(arr, SP, COL.champ, 0.07, 0.8));
  const node = sprite(sc, COL.white, 0.7);
  g.add(node.mesh);
  const trailN = 40, tp = new Float32Array(trailN * 3);
  const trail = ptsFrom(tp, SP, COL.gold, 0.16, 0.75);
  g.add(trail);
  const skillsG = new THREE.Group();
  g.add(skillsG);
  let last = 0, added = 0;
  return {
    scene: sc, cam: makeCam(8), group: g,
    update: (t, dt) => {
      const a = t * 0.9;
      const x = Rr * Math.cos(a), z = Rr * Math.sin(a);
      node.mesh.position.set(x, 0, z);
      for (let i = trailN - 1; i > 0; i--) {
        tp[i * 3] = tp[(i - 1) * 3];
        tp[i * 3 + 1] = tp[(i - 1) * 3 + 1];
        tp[i * 3 + 2] = tp[(i - 1) * 3 + 2];
      }
      tp[0] = x; tp[1] = 0; tp[2] = z;
      trail.geometry.attributes.position.needsUpdate = true;
      if (t - last > 0.55 && added < 48) {
        last = t; added++;
        const ang = Math.random() * 6.283, rr = Rr + 0.7 + Math.random() * 1.4;
        const s = sprite(sc, COL.champs, 0.34);
        s.mesh.userData = { ang, rr, sp: 0.2 + Math.random() * 0.3, yy: (Math.random() - 0.5) * 1.6 };
        skillsG.add(s.mesh);
      }
      skillsG.children.forEach((s) => {
        s.userData.ang += dt * s.userData.sp;
        s.position.set(s.userData.rr * Math.cos(s.userData.ang), s.userData.yy, s.userData.rr * Math.sin(s.userData.ang));
      });
      g.rotation.y += 0.004;
    },
  };
}

function build_profiles(SP) {
  const sc = new THREE.Scene();
  const g = new THREE.Group();
  sc.add(g);
  const ed = (geo, c, op) => new THREE.LineSegments(new THREE.EdgesGeometry(geo), lMat(c, op));
  const a = new THREE.Group(); a.position.x = -3.1;
  a.add(ed(new THREE.BoxGeometry(1.4, 1.4, 1.4), COL.gold, 0.9));
  a.add(ed(new THREE.IcosahedronGeometry(1.25, 0), COL.champ, 0.5));
  g.add(a);
  const b = new THREE.Group();
  b.add(ed(new THREE.OctahedronGeometry(1.3, 0), COL.gold, 0.9));
  const sN = 200, sa = new Float32Array(sN * 3);
  for (let i = 0; i < sN; i++) {
    const r = 1.4 + Math.random() * 0.8, th = Math.random() * 6.283, ph = Math.acos(2 * Math.random() - 1);
    sa[i * 3] = r * Math.sin(ph) * Math.cos(th);
    sa[i * 3 + 1] = r * Math.cos(ph);
    sa[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  b.add(ptsFrom(sa, SP, COL.champs, 0.07, 0.7));
  g.add(b);
  const c = new THREE.Group(); c.position.x = 3.1;
  const ico = new THREE.IcosahedronGeometry(1.5, 3);
  c.add(new THREE.Points(ico, pMat(SP, COL.champ, 0.07, 0.85)));
  for (let k = 0; k < 4; k++) {
    const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    const pts = [dir.clone().multiplyScalar(1.5), dir.clone().multiplyScalar(2.8)];
    c.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lMat(COL.champs, 0.4)));
  }
  g.add(c);
  return {
    scene: sc, cam: makeCam(9), group: g,
    update: (t) => {
      a.rotation.y += 0.006; a.children[1].rotation.y -= 0.012; a.children[1].rotation.x += 0.006;
      b.rotation.y += 0.02; b.rotation.x += 0.008;
      c.rotation.y += 0.005;
      [a, b, c].forEach((o, i) => { const f = 0.5 + 0.5 * Math.sin(t * 1.1 - i * 2.1); o.scale.setScalar(0.92 + f * 0.16); });
    },
  };
}

function build_memory(SP) {
  const sc = new THREE.Scene();
  const g = new THREE.Group();
  sc.add(g);
  g.rotation.x = 0.42; g.rotation.y = -0.3;
  const ys = [-1.5, 0, 1.5], cols = [COL.plat, COL.champ, COL.gold];
  const Ngrid = 11, span = 4.6;
  ys.forEach((yy, li) => {
    const n = Ngrid * Ngrid, arr = new Float32Array(n * 3);
    let k = 0;
    for (let i = 0; i < Ngrid; i++) for (let j = 0; j < Ngrid; j++) {
      arr[k++] = (i / (Ngrid - 1) - 0.5) * span; arr[k++] = yy; arr[k++] = (j / (Ngrid - 1) - 0.5) * span;
    }
    g.add(ptsFrom(arr, SP, cols[li], 0.085, 0.55));
  });
  const scanN = 60, sca = new Float32Array(scanN * 3);
  const scan = ptsFrom(sca, SP, COL.white, 0.14, 0.9); g.add(scan);
  const hits = [];
  for (let i = 0; i < 10; i++) { const s = sprite(sc, COL.white, 0.4); s.mesh.material.opacity = 0; g.add(s.mesh); hits.push(s.mesh); }
  return {
    scene: sc, cam: makeCam(9), group: g,
    update: (t) => {
      const sx = Math.sin(t * 0.6) * span * 0.5;
      for (let i = 0; i < scanN; i++) {
        sca[i * 3] = sx;
        sca[i * 3 + 1] = (Math.floor(i / (scanN / 3)) - 1) * 1.5;
        sca[i * 3 + 2] = ((i % (scanN / 3)) / ((scanN / 3) - 1) - 0.5) * span;
      }
      scan.geometry.attributes.position.needsUpdate = true;
      hits.forEach((h, i) => {
        const ph = t * 0.6 + i * 0.9;
        const op = Math.max(0, Math.sin(ph));
        h.material.opacity = op * 0.9;
        if (op > 0.96) h.position.set(sx + (Math.random() - 0.5) * 0.4, ys[i % 3] + (Math.random() - 0.5) * 0.2, (Math.random() - 0.5) * span);
      });
      g.rotation.y += 0.003;
    },
  };
}

function build_workflows(SP) {
  const sc = new THREE.Scene();
  const g = new THREE.Group();
  sc.add(g);
  const xs = [-4, -2, 0, 2, 4], ys = [0, 0.6, -0.3, 0.5, 0];
  const path = xs.map((x, i) => new THREE.Vector3(x, ys[i], Math.sin(i) * 0.4));
  const curve = new THREE.CatmullRomCurve3(path);
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(curve.getPoints(80)), lMat(COL.champ, 0.5)));
  const nsp = path.map((v) => { const s = sprite(sc, COL.champs, 0.6); s.mesh.position.copy(v); g.add(s.mesh); return s.mesh; });
  const pulse = sprite(sc, COL.white, 0.8); g.add(pulse.mesh);
  const loops = new THREE.Group(); loops.position.copy(path[4]); g.add(loops);
  for (let l = 0; l < 2; l++) {
    const rN = 40, ra = new Float32Array(rN * 3), rad = 0.6 + l * 0.35;
    for (let i = 0; i < rN; i++) {
      const a = (i / rN) * 6.283;
      ra[i * 3] = rad * Math.cos(a) + 0.9;
      ra[i * 3 + 1] = rad * Math.sin(a) + (l ? 0.5 : -0.5);
      ra[i * 3 + 2] = 0;
    }
    loops.add(ptsFrom(ra, SP, COL.gold, 0.08, 0.7));
  }
  return {
    scene: sc, cam: makeCam(8.5), group: g,
    update: (t) => {
      const p = (t * 0.28) % 1.2, pp = Math.min(p, 1);
      pulse.mesh.position.copy(curve.getPointAt(pp));
      pulse.mesh.material.opacity = p > 1 ? Math.max(0, 1.2 - p) * 5 : 1;
      nsp.forEach((s, i) => { const d = Math.abs(pp - i / 4); s.scale.setScalar(0.55 + Math.max(0, 0.4 - d * 1.5)); });
      loops.rotation.z += 0.02;
      loops.children.forEach((c, i) => (c.material.opacity = 0.5 + 0.3 * Math.sin(t * 2 + i)));
      g.rotation.y += 0.0015; g.rotation.x = 0.18 + Math.sin(t * 0.3) * 0.05;
    },
  };
}

function build_compliance(SP) {
  const sc = new THREE.Scene();
  const g = new THREE.Group();
  sc.add(g);
  const R = 2.7;
  const tt = (1 + Math.sqrt(5)) / 2;
  let v = [[-1, tt, 0], [1, tt, 0], [-1, -tt, 0], [1, -tt, 0], [0, -1, tt], [0, 1, tt], [0, -1, -tt], [0, 1, -tt], [tt, 0, -1], [tt, 0, 1], [-tt, 0, -1], [-tt, 0, 1]]
    .map((p) => { const l = Math.hypot(...p); return [p[0] / l, p[1] / l, p[2] / l]; });
  let f = [[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
  const m = new Map();
  const mp = (a, b) => { const k = a < b ? a + "_" + b : b + "_" + a; if (m.has(k)) return m.get(k); const va = v[a], vb = v[b]; let p = [(va[0] + vb[0]) / 2, (va[1] + vb[1]) / 2, (va[2] + vb[2]) / 2]; const l = Math.hypot(...p); p = [p[0] / l, p[1] / l, p[2] / l]; const i = v.length; v.push(p); m.set(k, i); return i; };
  for (let s = 0; s < 2; s++) { const nf = []; for (const ff of f) { const a = mp(ff[0], ff[1]), b = mp(ff[1], ff[2]), c = mp(ff[2], ff[0]); nf.push([ff[0], a, c], [ff[1], b, a], [ff[2], c, b], [a, b, c]); } f = nf; }
  const es = new Set(), lp = [];
  for (const ff of f) for (const [a, b] of [[ff[0], ff[1]], [ff[1], ff[2]], [ff[2], ff[0]]]) {
    const k = a < b ? a + "_" + b : b + "_" + a;
    if (!es.has(k)) { es.add(k); lp.push(new THREE.Vector3(...v[a]).multiplyScalar(R), new THREE.Vector3(...v[b]).multiplyScalar(R)); }
  }
  g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lp), lMat(COL.champ, 0.45)));
  const marks = [];
  for (let i = 0; i < 8; i++) { const s = sprite(sc, COL.gold, 0.55); s.mesh.position.copy(new THREE.Vector3(...v[i]).multiplyScalar(R)); g.add(s.mesh); marks.push(s.mesh); }
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(R * 1.02, 0.03, 8, 60),
    new THREE.MeshBasicMaterial({ color: COL.white, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }),
  );
  ring.rotation.x = Math.PI / 2; g.add(ring);
  return {
    scene: sc, cam: makeCam(8), group: g,
    update: (t) => {
      const sy = Math.sin(t * 0.5) * R; ring.position.y = sy;
      ring.scale.setScalar(Math.max(0.05, Math.sqrt(Math.max(0, R * R - sy * sy)) / R));
      marks.forEach((s) => { const d = Math.abs(s.position.y - sy); const b = Math.max(0, 1 - d * 1.6); s.scale.setScalar(0.45 + b * 0.7); s.material.opacity = 0.55 + b * 0.45; });
      g.rotation.y += 0.004;
    },
  };
}

function build_roadmap(SP) {
  const sc = new THREE.Scene();
  const g = new THREE.Group();
  sc.add(g);
  const path = new THREE.CatmullRomCurve3([new THREE.Vector3(-4, -1.4, 0), new THREE.Vector3(-1.5, -0.6, 1), new THREE.Vector3(1.2, 0.6, -0.6), new THREE.Vector3(4, 1.8, 0)]);
  g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(path.getPoints(90)), lMat(COL.champ, 0.4)));
  function cluster(center, rad, nn, size, col) {
    const a = new Float32Array(nn * 3);
    for (let i = 0; i < nn; i++) {
      const r = rad * Math.cbrt(Math.random()), th = Math.random() * 6.283, ph = Math.acos(2 * Math.random() - 1);
      a[i * 3] = center.x + r * Math.sin(ph) * Math.cos(th);
      a[i * 3 + 1] = center.y + r * Math.cos(ph);
      a[i * 3 + 2] = center.z + r * Math.sin(ph) * Math.sin(th);
    }
    g.add(ptsFrom(a, SP, col, size, 0.8));
  }
  cluster(path.getPointAt(0), 0.7, 300, 0.07, COL.champ);
  cluster(path.getPointAt(1), 1.5, 700, 0.09, COL.gold);
  const mk = [];
  for (let i = 0; i < 4; i++) { const s = sprite(sc, COL.champs, 0.5); s.mesh.position.copy(path.getPointAt(i / 3)); g.add(s.mesh); mk.push(s.mesh); }
  const fN = 240, fa = new Float32Array(fN * 3), fp = new Float32Array(fN);
  for (let i = 0; i < fN; i++) fp[i] = Math.random();
  const flow = ptsFrom(fa, SP, COL.white, 0.07, 0.8); g.add(flow);
  return {
    scene: sc, cam: makeCam(9), group: g,
    update: (t, dt) => {
      for (let i = 0; i < fN; i++) {
        fp[i] += dt * 0.12; if (fp[i] > 1) fp[i] -= 1;
        const p = path.getPointAt(fp[i]);
        fa[i * 3] = p.x + (Math.random() - 0.5) * 0.1;
        fa[i * 3 + 1] = p.y + (Math.random() - 0.5) * 0.1;
        fa[i * 3 + 2] = p.z + (Math.random() - 0.5) * 0.1;
      }
      flow.geometry.attributes.position.needsUpdate = true;
      mk.forEach((s, i) => { const ph = (t * 0.4) % 4; s.scale.setScalar(0.45 + Math.max(0, 0.5 - Math.abs(ph - i)) * 0.8); });
      g.rotation.y += 0.002;
    },
  };
}

function build_ignite(SP) {
  const sc = new THREE.Scene();
  const g = new THREE.Group(); sc.add(g);
  const N = 4500, R = 3.6;
  const tg = new Float32Array(N * 3), ch = new Float32Array(N * 3), pos = new Float32Array(N * 3);
  // Pre-compute per-particle hot colour from radius — white-gold core → orange limb
  const colors = new Float32Array(N * 3);
  const sizes = new Float32Array(N);
  const core = [1.0, 0.96, 0.78];
  const body = [1.0, 0.72, 0.30];
  const limb = [1.0, 0.42, 0.14];
  const m3 = (a, b, t) => [a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t];
  for (let i = 0; i < N; i++) {
    const u = Math.random() * 2 - 1, th = Math.random() * 6.283, s = Math.sqrt(1 - u * u);
    const r = R * Math.pow(Math.random(), 0.42);
    tg[i * 3] = s * Math.cos(th) * r; tg[i * 3 + 1] = u * r; tg[i * 3 + 2] = s * Math.sin(th) * r;
    const t = r / R;
    const col = t < 0.5 ? m3(core, body, t * 2) : m3(body, limb, (t - 0.5) * 2);
    colors[i * 3] = col[0]; colors[i * 3 + 1] = col[1]; colors[i * 3 + 2] = col[2];
    sizes[i] = 0.05 + Math.pow(Math.random(), 2.5) * 0.18;
    let x, y, z, q;
    do { x = Math.random() * 2 - 1; y = Math.random() * 2 - 1; z = Math.random() * 2 - 1; q = x * x + y * y + z * z; } while (q > 1);
    const sp = 7 + Math.random() * 5;
    ch[i * 3] = x * sp; ch[i * 3 + 1] = y * sp; ch[i * 3 + 2] = z * sp;
  }
  pos.set(ch);
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  pGeo.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
  const pMat2 = new THREE.PointsMaterial({
    size: 0.13,
    map: SP,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const p = new THREE.Points(pGeo, pMat2); g.add(p);
  const corona = sprite(sc, 0xff9a40, R * 3.6); corona.mesh.material.opacity = 0; g.add(corona.mesh);
  const core_s = sprite(sc, 0xffeed0, R * 1.8); core_s.mesh.material.opacity = 0; g.add(core_s.mesh);
  const innerCore = sprite(sc, 0xfff5dc, R * 0.9); innerCore.mesh.material.opacity = 0; g.add(innerCore.mesh);
  let st = performance.now();
  return {
    scene: sc, cam: makeCam(10), group: g,
    replay: () => { st = performance.now(); },
    update: (t) => {
      const f = Math.min((performance.now() - st) / 6500, 1);
      const e = f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2;
      if (f < 1) {
        const a = p.geometry.attributes.position.array;
        for (let i = 0; i < N * 3; i++) a[i] = ch[i] + (tg[i] - ch[i]) * e;
        p.geometry.attributes.position.needsUpdate = true;
      }
      // Subtle convective wobble after ignition keeps the sphere alive
      if (e > 0.8) {
        const a = p.geometry.attributes.position.array;
        const wob = 0.012 * (e - 0.8) * 5;
        for (let i = 0; i < N; i++) {
          const k = i * 3;
          a[k]     = tg[k]     + Math.sin(t * 0.9 + i * 0.13) * wob;
          a[k + 1] = tg[k + 1] + Math.sin(t * 0.8 + i * 0.17) * wob;
          a[k + 2] = tg[k + 2] + Math.sin(t * 0.7 + i * 0.11) * wob;
        }
        p.geometry.attributes.position.needsUpdate = true;
      }
      const pl = 1 + Math.sin(t * 0.5) * 0.045;
      const shimmer = 0.9 + 0.1 * Math.sin(t * 0.8);
      corona.mesh.material.opacity = e * 0.55 * shimmer;
      corona.mesh.scale.setScalar(R * 3.4 * pl);
      core_s.mesh.material.opacity = e * 0.78;
      core_s.mesh.scale.setScalar(R * 1.7 * pl);
      innerCore.mesh.material.opacity = e * 0.65 * (0.92 + 0.08 * Math.sin(t * 1.4));
      innerCore.mesh.scale.setScalar(R * 0.85 * pl);
      g.rotation.y += 0.0016;
    },
  };
}

const BUILDERS = {
  loop: build_loop,
  profiles: build_profiles,
  memory: build_memory,
  workflows: build_workflows,
  compliance: build_compliance,
  roadmap: build_roadmap,
  ignite: build_ignite,
};

const SectionVisualsHost = () => {
  useEffect(() => {
    const canvas = document.createElement("canvas");
    canvas.id = "section-visuals-canvas";
    canvas.style.cssText =
      "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:1;";
    document.body.appendChild(canvas);

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0);
    renderer.autoClear = false;
    const DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    renderer.setPixelRatio(DPR);

    const reducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // shared sprite texture
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d");
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255,255,255,1)");
    grad.addColorStop(0.3, "rgba(255,255,255,.55)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad; g.fillRect(0, 0, 64, 64);
    const SP = new THREE.CanvasTexture(c);

    const widgets = [];
    const els = document.querySelectorAll("[data-viz]");
    els.forEach((el) => {
      const builder = BUILDERS[el.dataset.viz];
      if (!builder) return;
      const w = builder(SP);
      w.el = el;
      w.vy = 0;
      w.vx = 0;
      w.visible = false;
      w.rect = null;
      widgets.push(w);
      if (el.dataset.viz === "ignite") {
        el.addEventListener("click", () => w.replay && w.replay());
      }
    });

    let W = innerWidth, H = innerHeight;
    let dragging = false, active = -1, lx = 0, ly = 0;
    const onMove = (e) => {
      if (dragging && active >= 0) {
        widgets[active].vy += (e.clientX - lx) * 0.0009;
        widgets[active].vx += (e.clientY - ly) * 0.0009;
        lx = e.clientX; ly = e.clientY;
      }
    };
    const onDown = (e) => {
      for (let i = 0; i < widgets.length; i++) {
        if (!widgets[i].visible) continue;
        const r = widgets[i].el.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
          dragging = true; active = i; lx = e.clientX; ly = e.clientY; break;
        }
      }
    };
    const onUp = () => { dragging = false; };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);

    const resize = () => {
      W = innerWidth; H = innerHeight; renderer.setSize(W, H, false);
    };
    window.addEventListener("resize", resize);
    resize();

    const clock = new THREE.Clock();
    let raf = 0;
    let running = false;
    let visibleCount = 0;

    const frame = () => {
      if (document.hidden || visibleCount === 0) {
        running = false;
        return; // resumes via IO callback or visibilitychange listener
      }
      const dt = reducedMotion ? 0 : Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      renderer.setScissorTest(true);
      renderer.setViewport(0, 0, W, H);
      renderer.setScissor(0, 0, W, H);
      renderer.clear();
      for (const w of widgets) {
        if (!w.visible) continue;
        const r = w.el.getBoundingClientRect();
        // Defensive: IO can briefly disagree with rect during fast scrolls.
        if (r.bottom <= 0 || r.top >= H || r.right <= 0 || r.left >= W) continue;
        const width = r.width, height = r.height, left = r.left, bottom = H - r.bottom;
        renderer.setViewport(left, bottom, width, height);
        renderer.setScissor(left, bottom, width, height);
        renderer.clearDepth();
        w.cam.aspect = width / height; w.cam.updateProjectionMatrix();
        w.update(t, dt);
        w.group.rotation.y += w.vy; w.vy *= 0.93;
        w.group.rotation.x = Math.max(-0.7, Math.min(0.7, w.group.rotation.x + w.vx));
        w.vx *= 0.9;
        renderer.render(w.scene, w.cam);
      }
      raf = requestAnimationFrame(frame);
    };

    const startFrame = () => {
      if (running) return;
      if (visibleCount === 0 || document.hidden) return;
      running = true;
      clock.getDelta(); // discard stale dt
      raf = requestAnimationFrame(frame);
    };

    // IntersectionObserver: track which panels are on screen.
    // Cheaper than getBoundingClientRect() per widget per frame, and lets us
    // pause the entire RAF loop when nothing is visible.
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const w = widgets.find((x) => x.el === entry.target);
          if (!w) continue;
          const next = entry.isIntersecting;
          if (next !== w.visible) {
            w.visible = next;
            visibleCount += next ? 1 : -1;
          }
        }
        startFrame();
      },
      { rootMargin: "120px 0px" },
    );
    widgets.forEach((w) => io.observe(w.el));

    const onVisibility = () => {
      if (!document.hidden) startFrame();
    };
    document.addEventListener("visibilitychange", onVisibility);
    startFrame();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("resize", resize);
      renderer.dispose();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    };
  }, []);

  return null;
};

/**
 * VizPanel — invisible anchor that tells the single fixed canvas where to
 * paint a scene. Acts as the section's living background. Place inside a
 * `relative` section. Spans the section via `absolute inset-0`.
 *
 * For the `ignite` mode we expose pointer-events so users can click to
 * replay; all other panels stay `pointer-events:none` so they don't
 * intercept clicks meant for the text content above them.
 */
export const VizPanel = ({ mode }) => (
  <div
    data-viz={mode}
    data-testid={`viz-${mode}`}
    aria-hidden="true"
    className={`absolute inset-0 ${
      mode === "ignite" ? "cursor-pointer" : "pointer-events-none"
    }`}
  />
);

export default SectionVisualsHost;
