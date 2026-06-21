import React, { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * AmbientField — lightweight Three.js ambient backdrop with section-specific motion.
 *
 * Modes:
 *  - "orbit"   — toroidal ring of particles slowly spiralling around the camera axis.
 *                Symbolises a self-reinforcing loop. Used by SelfEvolution.
 *  - "strata"  — three horizontal sheets of particles drifting at different speeds
 *                and depths. Symbolises tiered memory. Used by MemoryLayers.
 *  - "lattice" — grid of points with crossing lines that re-form on a slow pulse.
 *                Symbolises governed structure. Used by ComplianceGrid.
 *
 * The visual is *background* — low opacity, low brightness, additive blending.
 * It must never overpower the editorial type.
 */

const VERT = /* glsl */ `
  attribute vec3 aSeed;     // per-particle randoms (rx, ry, rz)
  attribute float aPhase;
  attribute float aScale;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uMode;      // 0 orbit, 1 strata, 2 lattice
  uniform float uSize;
  uniform float uDpr;
  varying vec3 vColor;
  varying float vA;

  // simple hash
  float hash(float x){ return fract(sin(x)*43758.5453); }

  void main(){
    vec3 pos = position;
    float t = uTime;

    if (uMode < 0.5) {
      // ---- orbit / toroidal ring ----
      float rot = t * 0.06 + aPhase * 6.283;
      float r = 8.0 + sin(aSeed.x * 6.283 + t * 0.4) * 0.35;
      pos.x = cos(rot) * r;
      pos.y = (aSeed.y - 0.5) * 1.6 + sin(rot * 3.0 + aPhase * 12.0) * 0.22;
      pos.z = sin(rot) * r;
      // bob in/out subtly
      pos *= 1.0 + sin(t * 0.3 + aPhase * 6.0) * 0.012;
    } else if (uMode < 1.5) {
      // ---- strata / drifting sheets ----
      float band = floor(aSeed.x * 3.0);                // 0,1,2
      // Three bands: top (-3.4), pushed-back middle (0, far), bottom (+3.4)
      float bandY = -3.4 + band * 3.4;
      float speed = 0.18 + band * 0.12;
      pos.x = (aSeed.y * 24.0 - 12.0);
      pos.x += sin(t * speed + aSeed.z * 6.283) * 1.6;
      pos.y = bandY + sin(t * 0.4 + aSeed.x * 12.0 + aSeed.y * 6.0) * 0.18;
      // middle band sits much deeper, so it appears smaller / dimmer
      pos.z = (aSeed.z - 0.5) * 3.5 + (band == 1.0 ? -6.0 : -1.0);
      pos.x = mod(pos.x + 12.0, 24.0) - 12.0;
    } else {
      // ---- lattice / grid breathing ----
      // position attribute holds the grid base position; pulse opacity instead.
      pos = position;
      pos.z += sin(t * 0.5 + aSeed.x * 6.0 + aSeed.y * 4.0) * 0.4;
    }

    vec4 mv = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * aScale * uDpr * (260.0 / -mv.z);
    vColor = aColor;
    // opacity flicker
    float flick = 0.65 + 0.35 * sin(t * 0.9 + aPhase * 7.0);
    vA = flick;
  }
`;

const FRAG = /* glsl */ `
  varying vec3 vColor;
  varying float vA;
  void main(){
    float d = length(gl_PointCoord - 0.5);
    // sharper falloff — focused dots instead of blurry blobs
    float a = exp(-d * d * 14.0);
    gl_FragColor = vec4(vColor, a * vA * 0.55);
  }
`;

const MODE_INT = { orbit: 0, strata: 1, lattice: 2 };

const buildAttrs = (mode) => {
  const count =
    mode === "orbit" ? 1600 : mode === "strata" ? 1100 : 1300;
  const position = new Float32Array(count * 3);
  const aSeed = new Float32Array(count * 3);
  const aPhase = new Float32Array(count);
  const aScale = new Float32Array(count);
  const aColor = new Float32Array(count * 3);

  // colour palette: gold/champagne/ice
  const palette = [
    [0.85, 0.74, 0.55], // champagne
    [0.95, 0.92, 0.86], // platinum
    [1.0, 0.78, 0.32], // gold
  ];

  if (mode === "lattice") {
    // grid placement: 40 × 30 with some jitter
    const cols = 50;
    const rows = Math.ceil(count / cols);
    let i = 0;
    for (let y = 0; y < rows && i < count; y++) {
      for (let x = 0; x < cols && i < count; x++) {
        const px = (x / (cols - 1) - 0.5) * 26;
        const py = (y / (rows - 1) - 0.5) * 16;
        position[i * 3] = px + (Math.random() - 0.5) * 0.15;
        position[i * 3 + 1] = py + (Math.random() - 0.5) * 0.15;
        position[i * 3 + 2] = -2 + (Math.random() - 0.5) * 0.4;
        aSeed[i * 3] = Math.random();
        aSeed[i * 3 + 1] = Math.random();
        aSeed[i * 3 + 2] = Math.random();
        aPhase[i] = Math.random();
        aScale[i] = 0.35 + Math.random() * 0.35;
        const c = palette[Math.random() < 0.85 ? 0 : 1];
        aColor[i * 3] = c[0];
        aColor[i * 3 + 1] = c[1];
        aColor[i * 3 + 2] = c[2];
        i++;
      }
    }
  } else {
    for (let i = 0; i < count; i++) {
      // position is recomputed in shader for orbit/strata; keep zero base
      position[i * 3] = 0;
      position[i * 3 + 1] = 0;
      position[i * 3 + 2] = 0;
      aSeed[i * 3] = Math.random();
      aSeed[i * 3 + 1] = Math.random();
      aSeed[i * 3 + 2] = Math.random();
      aPhase[i] = Math.random();
      aScale[i] =
        mode === "orbit"
          ? 0.4 + Math.pow(Math.random(), 2) * 0.9
          : 0.3 + Math.random() * 0.4;
      const c =
        palette[
          Math.random() < 0.78
            ? 0
            : Math.random() < 0.6
              ? 1
              : 2
        ];
      aColor[i * 3] = c[0];
      aColor[i * 3 + 1] = c[1];
      aColor[i * 3 + 2] = c[2];
    }
  }
  return { count, position, aSeed, aPhase, aScale, aColor };
};

const AmbientField = ({
  mode = "orbit",
  className = "",
  opacity = 0.7,
  height = "100%",
}) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const canvas = document.createElement("canvas");
    canvas.style.cssText = "display:block;width:100%;height:100%";
    container.appendChild(canvas);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
    });
    renderer.setClearColor(0x000000, 0);
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(DPR);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 100);
    camera.position.set(0, 0, mode === "lattice" ? 12 : 13);

    const group = new THREE.Group();
    scene.add(group);

    const attrs = buildAttrs(mode);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      "position",
      new THREE.BufferAttribute(attrs.position, 3),
    );
    geo.setAttribute("aSeed", new THREE.BufferAttribute(attrs.aSeed, 3));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(attrs.aPhase, 1));
    geo.setAttribute("aScale", new THREE.BufferAttribute(attrs.aScale, 1));
    geo.setAttribute("aColor", new THREE.BufferAttribute(attrs.aColor, 3));

    const uniforms = {
      uTime: { value: 0 },
      uMode: { value: MODE_INT[mode] ?? 0 },
      uSize: { value: 3.4 },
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

    // Optional: lattice mode also draws faint lines between nearest grid neighbours
    let lines;
    if (mode === "lattice") {
      const cols = 50;
      const rows = Math.ceil(attrs.count / cols);
      const pos = attrs.position;
      const lpos = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = y * cols + x;
          if (i >= attrs.count) break;
          // right neighbour
          if (x < cols - 1 && i + 1 < attrs.count) {
            lpos.push(
              pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2],
              pos[(i + 1) * 3], pos[(i + 1) * 3 + 1], pos[(i + 1) * 3 + 2],
            );
          }
          // down neighbour
          if (y < rows - 1 && i + cols < attrs.count) {
            lpos.push(
              pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2],
              pos[(i + cols) * 3], pos[(i + cols) * 3 + 1], pos[(i + cols) * 3 + 2],
            );
          }
        }
      }
      const lgeo = new THREE.BufferGeometry();
      lgeo.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(lpos, 3),
      );
      const lmat = new THREE.LineBasicMaterial({
        color: 0xc9a86a,
        transparent: true,
        opacity: 0.08,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      lines = new THREE.LineSegments(lgeo, lmat);
      group.add(lines);
    }

    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      uniforms.uSize.value = w < 900 ? 2.6 : 3.4;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);
    resize();

    const clock = new THREE.Clock();
    let raf;
    const tick = () => {
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      uniforms.uTime.value = t;

      // gentle group rotation per mode
      if (mode === "orbit") {
        group.rotation.x = 0.34 + Math.sin(t * 0.07) * 0.04;
        group.rotation.z = Math.sin(t * 0.06) * 0.06;
      } else if (mode === "strata") {
        group.rotation.x = -0.18;
        group.rotation.y = Math.sin(t * 0.04) * 0.06;
      } else {
        group.rotation.y = Math.sin(t * 0.05) * 0.05;
        group.rotation.x = Math.sin(t * 0.04) * 0.04;
      }

      // pulse the lattice lines
      if (lines) {
        lines.material.opacity =
          0.05 + 0.06 * (0.5 + 0.5 * Math.sin(t * 0.6));
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(tick);
      if (reduce) {
        // throttle to ~24fps if user prefers reduced motion
        cancelAnimationFrame(raf);
        raf = setTimeout(tick, 42);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      if (typeof raf === "number") cancelAnimationFrame(raf);
      ro.disconnect();
      geo.dispose();
      mat.dispose();
      if (lines) {
        lines.geometry.dispose();
        lines.material.dispose();
      }
      renderer.dispose();
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, [mode]);

  return (
    <div
      ref={containerRef}
      data-testid={`ambient-${mode}`}
      className={"relative w-full " + className}
      style={{ opacity, height }}
      aria-hidden="true"
    />
  );
};

export default AmbientField;
