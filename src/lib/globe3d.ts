// A real 3D globe (Three.js): dotted continents lit like a planet, glowing atmosphere, a pulsing hub in India, arcs with
// travelling pulses, a satellite ring and stars. Drag to spin (with momentum). Land outline: Natural Earth 110m, public domain.
// Loaded lazily and only when WebGL is available; the flat canvas globe remains the fallback.
import * as THREE from 'three';
import dots from '@/data/land-dots-hd.json';
import maskUrl from '@/assets/textures/land-mask.png?url';

const rad = Math.PI / 180;
// Nanofab's two locations; `pin` matches the HTML label that follows the marker
const HUBS: { lon: number; lat: number; pin: string }[] = [{ lon: 78, lat: 21, pin: 'in' }, { lon: 19.1, lat: 52, pin: 'pl' }];
const HUB: [number, number] = [HUBS[0].lon, HUBS[0].lat];
const FACE = 53; // longitude that faces the camera, so both locations are in view
// decorative arcs from India to world regions (not claims about specific places)
const ENDS: [number, number][] = [[-74, 40.7], [103.8, 1.35], [151.2, -33.9], [28, -26]];
const ll = (lon: number, lat: number, r = 1) => new THREE.Vector3(r * Math.cos(lat * rad) * Math.sin(lon * rad), r * Math.sin(lat * rad), r * Math.cos(lat * rad) * Math.cos(lon * rad));

export function mountGlobe(host: HTMLElement): { dispose: () => void } {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  const dpr = Math.min(devicePixelRatio || 1, 2);
  renderer.setPixelRatio(dpr); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'g3d-canvas'; renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100); camera.position.set(0, 0.1, 5.35);
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(-3, 2.5, 4); scene.add(key);
  scene.add(new THREE.AmbientLight(0x6a4cc0, 0.9));
  const rim = new THREE.DirectionalLight(0x7ee881, 1.4); rim.position.set(4, -1, -3); scene.add(rim);

  const world = new THREE.Group(); scene.add(world);              // rotates (spin)
  const tiltG = new THREE.Group(); tiltG.rotation.set(0.55, 0, -0.1); tiltG.add(world); scene.add(tiltG);

  // planet: filled continents with glowing coastlines, a soft key light, ocean shine and a violet rim
  const mask = new THREE.TextureLoader().load(maskUrl);
  mask.anisotropy = 8;
  const planetMat = new THREE.ShaderMaterial({
    uniforms: { uMask: { value: mask } },
    vertexShader: `varying vec3 vP; varying vec3 vN; varying vec3 vW;
      void main(){ vP = normalize(position); vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform sampler2D uMask; varying vec3 vP; varying vec3 vN; varying vec3 vW;
      const float PI = 3.14159265;
      float land(vec2 uv){ return texture2D(uMask, uv).r; }
      void main(){
        vec2 uv = vec2(atan(vP.x, vP.z) / (2.0 * PI) + 0.5, asin(clamp(vP.y, -1.0, 1.0)) / PI + 0.5);
        vec3 n = normalize(vN), V = normalize(cameraPosition - vW), L = normalize(vec3(-0.55, 0.55, 0.65));
        float diff = clamp(dot(n, L) * 0.65 + 0.4, 0.0, 1.0);
        float l = land(uv);
        float e = 0.0011;
        float coast = clamp(length(vec2(land(uv + vec2(e, 0.0)) - land(uv - vec2(e, 0.0)), land(uv + vec2(0.0, e * 2.0)) - land(uv - vec2(0.0, e * 2.0)))), 0.0, 1.0);
        vec3 ocean = mix(vec3(0.045, 0.012, 0.14), vec3(0.23, 0.10, 0.55), diff * diff);
        vec3 ground = mix(vec3(0.02, 0.16, 0.17), vec3(0.07, 0.46, 0.34), diff);
        vec3 col = mix(ocean, ground, l);
        col += vec3(0.50, 1.0, 0.68) * coast * (0.25 + 0.75 * diff);
        col += vec3(0.75, 0.68, 1.0) * pow(max(dot(reflect(-L, n), V), 0.0), 22.0) * 0.38 * (1.0 - l * 0.7);
        col += vec3(0.48, 0.38, 1.0) * pow(1.0 - max(dot(n, V), 0.0), 3.2) * 0.85;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  world.add(new THREE.Mesh(new THREE.SphereGeometry(1, 128, 128), planetMat));
  const grat: number[] = [];
  for (let lat = -60; lat <= 60; lat += 30) for (let i = 0; i < 128; i++) { const a = ll(i / 128 * 360 - 180, lat, 1.001), b = ll((i + 1) / 128 * 360 - 180, lat, 1.001); grat.push(a.x, a.y, a.z, b.x, b.y, b.z); }
  for (let lon = -180; lon < 180; lon += 30) for (let i = 0; i < 64; i++) { const a = ll(lon, i / 64 * 180 - 90, 1.001), b = ll(lon, (i + 1) / 64 * 180 - 90, 1.001); grat.push(a.x, a.y, a.z, b.x, b.y, b.z); }
  const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(grat, 3));
  world.add(new THREE.LineSegments(gg, new THREE.LineBasicMaterial({ color: 0x9a7cff, transparent: true, opacity: 0.12 })));

  // land as glowing dots; dots on the far side fade out, dots near the edge shrink
  const pos = new Float32Array((dots as [number, number][]).length * 3);
  (dots as [number, number][]).forEach(([lon, lat], i) => { const v = ll(lon, lat, 1.004); pos.set([v.x, v.y, v.z], i * 3); });
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dotMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uSize: { value: 1.7 * dpr }, uColor: { value: new THREE.Color(0xa6ffc0) }, uLight: { value: new THREE.Vector3(-0.5, 0.4, 0.75).normalize() } },
    vertexShader: `uniform float uSize; uniform vec3 uLight; varying float vA;
      void main(){ vec4 wp = modelMatrix * vec4(position, 1.0); vec3 n = normalize(wp.xyz);
        float f = dot(n, normalize(cameraPosition - wp.xyz)); float lit = clamp(dot(n, uLight) * 0.5 + 0.55, 0.15, 1.0);
        vA = smoothstep(0.05, 0.45, f) * lit * 0.8; vec4 mv = viewMatrix * wp;
        gl_PointSize = uSize * (0.5 + f) * (6.0 / -mv.z); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uColor; varying float vA;
      void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.15, d) * vA; if (a < 0.01) discard; gl_FragColor = vec4(uColor, a); }`,
  });
  world.add(new THREE.Points(pg, dotMat));

  // atmosphere (fresnel glow, drawn from behind)
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.16, 64, 64), new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float i = pow(clamp(-dot(vN, vV) * 2.0, 0.0, 1.0), 2.2); gl_FragColor = vec4(mix(vec3(0.49,0.36,1.0), vec3(0.3,0.9,0.4), 0.3), 1.0) * i * 0.85; }`,
  })));
  // soft inner rim light
  const rimMesh = new THREE.Mesh(new THREE.SphereGeometry(1.012, 64, 64), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix * normal); vec4 mv = modelViewMatrix * vec4(position,1.0); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying vec3 vN; varying vec3 vV; void main(){ float i = pow(1.0 - max(dot(vN, vV), 0.0), 3.0); gl_FragColor = vec4(0.45, 0.95, 0.55, 1.0) * i * 0.55; }`,
  })); scene.add(rimMesh);

  // the two Nanofab markers with pulse rings, plus arcs with travelling pulses
  const hubs = HUBS.map((h) => {
    const p = ll(h.lon, h.lat, 1.012);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 20, 20), new THREE.MeshBasicMaterial({ color: 0xffffff })); dot.position.copy(p); world.add(dot);
    const rings = [0, 1].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.034, 0.043, 48), new THREE.MeshBasicMaterial({ color: 0x7ee881, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); r.position.copy(p); r.lookAt(p.clone().multiplyScalar(2)); world.add(r); return r; });
    // a beam of light rising from the location; the name label sits on top of it
    const up = p.clone().normalize(), H = h.pin === 'pl' ? 0.34 : 0.28;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.022, H, 20, 1, true), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      uniforms: { uH: { value: H } },
      vertexShader: `uniform float uH; varying float vT; void main(){ vT = position.y / uH + 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: `varying float vT; void main(){ gl_FragColor = vec4(0.62, 1.0, 0.72, (1.0 - vT) * 0.85 + 0.12); }`,
    }));
    beam.position.copy(up.clone().multiplyScalar(1.0 + H / 2)); beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), up); world.add(beam);
    const tipPos = up.clone().multiplyScalar(1.0 + H);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })); cap.position.copy(tipPos); world.add(cap);
    return { p, tipPos, dot, rings, label: host.parentElement?.querySelector<HTMLElement>(`[data-pin="${h.pin}"]`) ?? null };
  });
  // the main link between India and Poland: thicker and brighter than the rest
  const mainArc = (() => {
    const a = ll(HUBS[0].lon, HUBS[0].lat), b = ll(HUBS[1].lon, HUBS[1].lat), pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 80; k++) { const t = k / 80; pts.push(a.clone().lerp(b, t).normalize().multiplyScalar(1.01 + Math.sin(Math.PI * t) * 0.2)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    world.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.0075, 8, false), new THREE.MeshBasicMaterial({ color: 0x7ee881, transparent: true, opacity: 0.95 })));
    world.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.02, 8, false), new THREE.MeshBasicMaterial({ color: 0x7ee881, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false })));
    const pulses = [0, 0.5].map((off) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffffff })); world.add(m); return { m, off }; });
    return { curve, pulses };
  })();
  const arcs = ENDS.map((e, i) => {
    const a = ll(HUB[0], HUB[1]), b = ll(e[0], e[1]), ang = a.angleTo(b), pts: THREE.Vector3[] = [];
    for (let k = 0; k <= 64; k++) { const t = k / 64; const p = a.clone().lerp(b, t).normalize().multiplyScalar(1.004 + Math.sin(Math.PI * t) * 0.07 * Math.min(1.6, ang / 1.2 + 0.4)); pts.push(p); }
    const curve = new THREE.CatmullRomCurve3(pts);
    world.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.0024, 6, false), new THREE.MeshBasicMaterial({ color: 0x7ee881, transparent: true, opacity: 0.16, depthWrite: false })));
    const end = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 12), new THREE.MeshBasicMaterial({ color: 0x9af5a0 })); end.position.copy(pts[pts.length - 1]); world.add(end);
    const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 12), new THREE.MeshBasicMaterial({ color: 0xe6ffe8 })); world.add(pulse);
    return { curve, pulse, off: i * 0.19, speed: 0.16 + (i % 4) * 0.03 };
  });

  // satellite ring with a few glowing satellites
  const orbit = new THREE.Group(); orbit.rotation.set(1.1, 0.2, 0.5); scene.add(orbit);
  orbit.add(new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.0035, 8, 200), new THREE.MeshBasicMaterial({ color: 0x9a7cff, transparent: true, opacity: 0.22 })));
  const sats = [0].map((ph) => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 16), new THREE.MeshBasicMaterial({ color: 0xe6ffe8 })); orbit.add(s); return { s, ph }; });

  // stars
  const sp = new Float32Array(160 * 3); for (let i = 0; i < 160; i++) { const r = 7 + Math.random() * 6, a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1); sp.set([r * Math.sin(b) * Math.cos(a), r * Math.cos(b), r * Math.sin(b) * Math.sin(a)], i * 3); }
  const sgeo = new THREE.BufferGeometry(); sgeo.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  scene.add(new THREE.Points(sgeo, new THREE.PointsMaterial({ color: 0xcfc9ff, size: 0.035, transparent: true, opacity: 0.6, depthWrite: false })));

  // start with both locations in view; it sways gently around that view and returns there after being dragged
  const home = -FACE * rad;
  let spin = home, vel = 0, drag = false, lastX = 0, released = -10;
  world.rotation.y = spin;
  const el = renderer.domElement;
  el.style.touchAction = 'pan-y'; el.style.cursor = 'grab';
  el.addEventListener('pointerdown', (e) => { drag = true; lastX = e.clientX; vel = 0; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; });
  el.addEventListener('pointermove', (e) => { if (!drag) return; const dx = e.clientX - lastX; lastX = e.clientX; spin += dx * 0.0065; vel = dx * 0.0065; });
  const up = () => { drag = false; el.style.cursor = 'grab'; };
  el.addEventListener('pointerup', () => { released = clock.getElapsedTime(); }); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);

  const resize = () => { const w = host.clientWidth || 560, h = host.clientHeight || 560; renderer.setSize(w, h, false); el.style.width = '100%'; el.style.height = '100%'; camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(resize); ro.observe(host); resize();

  let visible = true, raf = 0; const clock = new THREE.Clock();
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) loop(); }, { threshold: 0.05 }); io.observe(host);
  const loop = () => {
    raf = 0; if (!visible || document.hidden) return;
    const t = clock.getElapsedTime();
    if (!drag) {
      spin += vel; vel *= 0.95;
      if (!reduce && t - released > 2.5) { const target = home + Math.sin(t * 0.22) * 0.2; const diff = Math.atan2(Math.sin(target - spin), Math.cos(target - spin)); spin += diff * 0.02; }
    }
    world.rotation.y = spin;
    arcs.forEach((a) => a.pulse.position.copy(a.curve.getPointAt(((t * a.speed + a.off) % 1))));
    hubs.forEach((h, n) => {
      h.rings.forEach((r, i) => { const k = (t * 0.7 + i * 0.5 + n * 0.25) % 1; r.scale.setScalar(1 + k * 4); (r.material as THREE.MeshBasicMaterial).opacity = (1 - k) * 0.9; });
      h.dot.scale.setScalar(1 + Math.sin(t * 4 + n) * 0.15);
    });
    mainArc.pulses.forEach((p) => p.m.position.copy(mainArc.curve.getPointAt((t * 0.22 + p.off) % 1)));
    sats.forEach(({ s, ph }) => s.position.set(Math.cos(t * 0.35 + ph) * 1.42, Math.sin(t * 0.35 + ph) * 1.42, 0));
    renderer.render(scene, camera);
    // keep the two name labels pinned above their markers (hidden while a marker is on the far side)
    hubs.forEach((h) => {
      if (!h.label) return;
      const v = h.p.clone().applyMatrix4(world.matrixWorld);
      const front = v.clone().normalize().dot(camera.position.clone().sub(v).normalize());
      const q = h.tipPos.clone().applyMatrix4(world.matrixWorld).project(camera);
      h.label.style.transform = `translate(${((q.x + 1) / 2) * host.clientWidth}px, ${((1 - q.y) / 2) * host.clientHeight}px) translate(-50%, -115%)`;
      h.label.style.opacity = front > 0.12 ? '1' : '0';
    }); raf = requestAnimationFrame(loop);
  };
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !raf) loop(); });
  loop();
  return {
    dispose() {
      cancelAnimationFrame(raf); raf = 0; visible = false; io.disconnect(); ro.disconnect();
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); const mat = m.material as THREE.Material | THREE.Material[] | undefined; (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose()); });
      renderer.dispose(); el.remove();
    },
  };
}
