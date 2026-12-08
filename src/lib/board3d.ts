// A real 3D circuit board you can drag to turn (Three.js). Built entirely in code: no model files.
// Loaded lazily (dynamic import) only when the visitor can use it, so it never slows the first screen.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

type XY = [number, number];
const TRACES: XY[][] = [
  [[5, 3.4], [5, 1.5], [6.6, 1.5]], [[6.6, 5], [8.3, 5], [8.3, 4.4]], [[5, 6.6], [5, 8.5]], [[3.4, 5], [2.2, 5], [2.2, 4.9]],
  [[6.6, 4.2], [7.9, 4.2], [7.9, 3.3]], [[3.4, 4.2], [2.9, 4.2], [2.9, 2.8]], [[6, 6.6], [6, 7.7], [7.2, 7.7]],
  [[4.2, 3.4], [4.2, 2.2], [3.6, 2.2]], [[4.2, 6.6], [4.2, 7.4], [1.9, 7.4]], [[6.6, 5.6], [7.5, 5.6], [7.5, 6.9]], [[3.4, 5.8], [1.2, 5.8], [1.2, 6.6]],
  [[8.7, 1.1], [9.4, 1.1], [9.4, 3.9]], [[2, 9.2], [5, 9.2]], [[0.9, 2], [0.9, 7]],
];
const S = 0.98; // grid unit -> world units
const wx = (gx: number) => (gx - 5) * S, wz = (gy: number) => (gy - 5) * S;

function boardTextures() {
  const N = 1024, k = N / 10;
  const base = document.createElement('canvas'); base.width = base.height = N;
  const glow = document.createElement('canvas'); glow.width = glow.height = N;
  const a = base.getContext('2d')!, g = glow.getContext('2d')!;
  const bg = a.createLinearGradient(0, 0, N, N); bg.addColorStop(0, '#3a1c82'); bg.addColorStop(0.55, '#271055'); bg.addColorStop(1, '#1b0b40');
  a.fillStyle = bg; a.fillRect(0, 0, N, N);
  g.fillStyle = '#000'; g.fillRect(0, 0, N, N);
  a.strokeStyle = 'rgba(126,232,129,.07)'; a.lineWidth = 1;
  for (let i = 0; i <= 20; i++) { a.beginPath(); a.moveTo(i * N / 20, 0); a.lineTo(i * N / 20, N); a.moveTo(0, i * N / 20); a.lineTo(N, i * N / 20); a.stroke(); }
  a.strokeStyle = 'rgba(126,232,129,.22)'; a.lineWidth = 3; a.strokeRect(0.35 * k, 0.35 * k, 9.3 * k, 9.3 * k);
  for (const [ctx, col, w] of [[a, '#c79a35', 9], [g, '#0ac30d', 9]] as const) {
    ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    TRACES.forEach((t) => { ctx.beginPath(); t.forEach(([x, y], i) => (i ? ctx.lineTo(x * k, y * k) : ctx.moveTo(x * k, y * k))); ctx.stroke(); });
  }
  TRACES.forEach((t) => { const [x, y] = t[t.length - 1]; for (const [ctx, c1, c2] of [[a, '#e8c25a', '#3a1c82'], [g, '#7ee881', '#000']] as const) { ctx.fillStyle = c1; ctx.beginPath(); ctx.arc(x * k, y * k, 14, 0, 7); ctx.fill(); ctx.fillStyle = c2; ctx.beginPath(); ctx.arc(x * k, y * k, 5, 0, 7); ctx.fill(); } });
  // gold edge pads
  a.fillStyle = '#e0b21d';
  for (let i = 0; i < 9; i++) a.fillRect((4.6 + i * 0.5) * k, 9.45 * k, 0.3 * k, 0.45 * k);
  for (let i = 0; i < 8; i++) a.fillRect(9.45 * k, (4.2 + i * 0.55) * k, 0.45 * k, 0.3 * k);
  // silkscreen
  a.fillStyle = 'rgba(255,255,255,.55)'; a.font = `${0.32 * k}px monospace`; a.fillText('NANOFAB · REV A', 0.9 * k, 3.4 * k);
  a.fillStyle = 'rgba(255,255,255,.4)'; a.font = `${0.26 * k}px monospace`; a.fillText('U1', 3.1 * k, 3.25 * k); a.fillText('U2', 6.9 * k, 1.0 * k); a.fillText('U3', 6.9 * k, 2.6 * k);
  [[0.6, 0.6], [9.4, 0.6], [0.6, 9.4], [9.4, 9.4]].forEach(([x, y]) => { a.fillStyle = '#0b0322'; a.beginPath(); a.arc(x * k, y * k, 0.3 * k, 0, 7); a.fill(); a.strokeStyle = '#8a6be0'; a.lineWidth = 4; a.stroke(); });
  const mk = (c: HTMLCanvasElement, srgb: boolean) => { const t = new THREE.CanvasTexture(c); t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  return { map: mk(base, true), emissive: mk(glow, true) };
}

export function mountBoard(host: HTMLElement): { dispose: () => void } {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'b3d-canvas'; renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.32;
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 120);
  camera.position.set(15, 13.2, 17.5);
  scene.add(new THREE.HemisphereLight(0xcfc4ff, 0x20104a, 0.4));
  const key = new THREE.DirectionalLight(0xffffff, 1.7); key.position.set(6, 12, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9a7cff, 1.0); rim.position.set(-8, 4, -6); scene.add(rim);

  const root = new THREE.Group(); scene.add(root);
  const std = (color: number, o: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.15, ...o });

  // board body + textured top
  const body = new THREE.Mesh(new THREE.BoxGeometry(10, 0.36, 10), std(0x1a0a40, { roughness: 0.6 })); root.add(body);
  const tex = boardTextures();
  const top = new THREE.Mesh(new THREE.PlaneGeometry(9.98, 9.98), new THREE.MeshStandardMaterial({ map: tex.map, emissiveMap: tex.emissive, emissive: 0x0ac30d, emissiveIntensity: 0.9, roughness: 0.42, metalness: 0.25 }));
  top.rotation.x = -Math.PI / 2; top.position.y = 0.182; root.add(top);
  const topY = 0.2;

  // components
  const chip = (gx: number, gy: number, w: number, d: number, h: number, color: number, pins = true, die = false) => {
    const g = new THREE.Group(); g.position.set(wx(gx + w / 2), topY + h / 2, wz(gy + d / 2));
    g.add(new THREE.Mesh(new THREE.BoxGeometry(w * S, h, d * S), std(color, { roughness: 0.38, metalness: 0.35 })));
    if (die) { const m = new THREE.Mesh(new THREE.BoxGeometry(w * S * 0.56, 0.02, d * S * 0.56), std(0x2c2660, { roughness: 0.25, metalness: 0.6, emissive: 0x0ac30d, emissiveIntensity: 0.08 })); m.position.y = h / 2 + 0.011; g.add(m); }
    if (pins) {
      const pg = new THREE.BoxGeometry(0.07, 0.06, 0.26), n = 7, mat = std(0xc3c8d8, { metalness: 0.9, roughness: 0.25 });
      const inst = new THREE.InstancedMesh(pg, mat, n * 4), m4 = new THREE.Matrix4(); let k = 0;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n - 0.5;
        for (const [px, pz, rot] of [[t * w * S, d * S / 2 + 0.1, 0], [t * w * S, -d * S / 2 - 0.1, 0], [w * S / 2 + 0.1, t * d * S, Math.PI / 2], [-w * S / 2 - 0.1, t * d * S, Math.PI / 2]] as const) {
          m4.compose(new THREE.Vector3(px, -h / 2 + 0.09, pz), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rot, 0)), new THREE.Vector3(1, 1, 1)); inst.setMatrixAt(k++, m4);
        }
      }
      g.add(inst);
    }
    root.add(g); return g;
  };
  const cpu = chip(3.4, 3.4, 3.2, 3.2, 0.5, 0x15122e, true, true);
  chip(7, 1.1, 1.7, 1, 0.3, 0x2d2a4a); chip(7, 2.7, 1.7, 1, 0.3, 0x2d2a4a);
  chip(1.1, 6.7, 1.6, 1.6, 0.45, 0x7c5cff, false);
  chip(1.4, 1.1, 0.8, 1.7, 0.3, 0x3b82f6, false); chip(2.6, 1.1, 0.8, 1.7, 0.3, 0x3b82f6, false);
  chip(4.5, 8.5, 2.7, 1, 0.75, 0x1a1a24, false);
  // heat sink
  chip(7.2, 6.9, 1.8, 1.5, 0.16, 0xc9ced9, false);
  for (let i = 0; i < 5; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(1.64 * S, 0.5, 0.09), std(0xe6e9f1, { metalness: 0.85, roughness: 0.3 })); f.position.set(wx(8.1), topY + 0.4, wz(6.98 + i * 0.29 + 0.05)); root.add(f); }
  // resistors
  [[3, 8.2], [3.7, 8.2], [8.4, 4.9], [8.4, 5.4]].forEach(([x, y]) => chip(x, y, 0.3, 0.8, 0.16, 0xe6d3a3, false));
  // capacitors
  const cap = (gx: number, gy: number, r: number, h: number, color: number) => {
    const g = new THREE.Group(); g.position.set(wx(gx), topY + h / 2, wz(gy));
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(r * S, r * S, h, 40), std(color, { roughness: 0.35, metalness: 0.3 })));
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(r * S * 0.78, r * S * 0.78, 0.02, 40), std(0x000000, { roughness: 0.6, transparent: true, opacity: 0.25 })); ring.position.y = h / 2 + 0.012; g.add(ring);
    root.add(g); return g;
  };
  const caps = [cap(2.2, 4.7, 0.9, 1.7, 0xf7c21a), cap(5.6, 1.5, 0.8, 1.9, 0x8f66ff), cap(8.3, 4.2, 0.55, 1.1, 0xf7c21a), cap(1.2, 8.9, 0.6, 1.2, 0xdfe3ee)];
  // status LED
  const ledMat = new THREE.MeshStandardMaterial({ color: 0x1f8f24, emissive: 0x7ee881, emissiveIntensity: 2 });
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 0.4), ledMat); led.position.set(wx(9.1), topY + 0.11, wz(4.1)); root.add(led);
  // antenna with signal rings
  const ant = new THREE.Group(); ant.position.set(wx(9.35), topY, wz(0.65)); root.add(ant);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.4, 12), std(0xc3c8d8, { metalness: 0.9, roughness: 0.25 })); mast.position.y = 1.2; ant.add(mast);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.12, 20, 20), new THREE.MeshStandardMaterial({ color: 0x7ee881, emissive: 0x7ee881, emissiveIntensity: 2.4 })); tip.position.y = 2.45; ant.add(tip);
  const rings = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.012, 8, 64), new THREE.MeshBasicMaterial({ color: 0x7ee881, transparent: true, opacity: 0 })); m.position.y = 2.45; m.rotation.x = Math.PI / 2; ant.add(m); return m; });

  // glowing data pulses travelling along the traces
  const pulseMat = new THREE.MeshBasicMaterial({ color: 0xcaffd0 });
  const pulses = TRACES.slice(0, 8).map((t, i) => {
    const pts = t.map(([x, y]) => new THREE.Vector3(wx(x), topY + 0.04, wz(y)));
    const lens = pts.slice(1).map((p, j) => p.distanceTo(pts[j])), total = lens.reduce((a, b) => a + b, 0);
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), pulseMat); root.add(m);
    return { m, pts, lens, total, off: i * 0.37, speed: 0.22 + (i % 3) * 0.05 };
  });
  const at = (p: (typeof pulses)[number], t: number) => { let d = (t % 1) * p.total; for (let i = 0; i < p.lens.length; i++) { if (d <= p.lens[i]) return new THREE.Vector3().lerpVectors(p.pts[i], p.pts[i + 1], d / p.lens[i]); d -= p.lens[i]; } return p.pts[p.pts.length - 1]; };

  // soft ground shadow
  const sc = document.createElement('canvas'); sc.width = sc.height = 256; const sx = sc.getContext('2d')!;
  const sg = sx.createRadialGradient(128, 128, 10, 128, 128, 128); sg.addColorStop(0, 'rgba(8,2,26,.42)'); sg.addColorStop(1, 'rgba(8,2,26,0)'); sx.fillStyle = sg; sx.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(15, 15), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.9; scene.add(shadow);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false; controls.enablePan = false; controls.enableDamping = true; controls.dampingFactor = 0.07;
  controls.minPolarAngle = 0.55; controls.maxPolarAngle = 1.42; controls.rotateSpeed = 0.8;
  controls.autoRotate = !reduce; controls.autoRotateSpeed = 1.1;
  let resumeTimer = 0;
  controls.addEventListener('start', () => { controls.autoRotate = false; clearTimeout(resumeTimer); host.classList.add('is-grabbing'); });
  controls.addEventListener('end', () => { host.classList.remove('is-grabbing'); resumeTimer = window.setTimeout(() => { controls.autoRotate = !reduce; }, 2200); });

  const resize = () => {
    const w = host.clientWidth || 600, h = host.clientHeight || 520;
    renderer.setSize(w, h, false); renderer.domElement.style.width = '100%'; renderer.domElement.style.height = '100%';
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize); ro.observe(host); resize();

  let visible = true, raf = 0, last = performance.now();
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) loop(); }, { threshold: 0.05 });
  io.observe(host);
  const loop = () => {
    raf = 0; if (!visible || document.hidden) return;
    const now = performance.now(), t = now / 1000; last = now;
    if (!reduce) {
      root.position.y = Math.sin(t * 0.9) * 0.12;
      caps.forEach((c, i) => { c.position.y += Math.sin(t * 1.3 + i) * 0.0009; });
      pulses.forEach((p) => p.m.position.copy(at(p, t * p.speed + p.off)));
      (top.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.75 + Math.sin(t * 2) * 0.18;
      (cpu.children[1] as THREE.Mesh | undefined) && (((cpu.children[1] as THREE.Mesh).material as THREE.MeshStandardMaterial).emissiveIntensity = 0.1 + (Math.sin(t * 2.4) + 1) * 0.12);
      ledMat.emissiveIntensity = Math.floor(t * 1.4) % 2 ? 2 : 0.25;
      rings.forEach((r, i) => { const k = ((t * 0.5 + i * 0.5) % 1); r.scale.setScalar(0.4 + k * 2.4); (r.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.8; });
    }
    controls.update(); renderer.render(scene, camera);
    raf = requestAnimationFrame(loop);
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) loop(); });
  loop();

  return {
    dispose() {
      cancelAnimationFrame(raf); raf = 0; visible = false; io.disconnect(); ro.disconnect(); controls.dispose(); clearTimeout(resumeTimer);
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); const mat = m.material as THREE.Material | THREE.Material[] | undefined; (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose()); });
      pmrem.dispose(); renderer.dispose(); renderer.domElement.remove();
    },
  };
}
