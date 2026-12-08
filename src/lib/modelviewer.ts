// Product 3D viewer: loads a .glb model that was uploaded in the dashboard and lets the visitor turn it. Lazy loaded.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function mountModel(host: HTMLElement, url: string, onState?: (s: 'ready' | 'error') => void): { dispose: () => void } {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.domElement.className = 'mv-canvas'; renderer.domElement.setAttribute('aria-hidden', 'true');
  host.appendChild(renderer.domElement);
  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.9;
  scene.add(new THREE.HemisphereLight(0xffffff, 0x4a3a80, 0.5));
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(4, 8, 6); scene.add(key);
  const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 1000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.enablePan = false; controls.autoRotate = !reduce; controls.autoRotateSpeed = 1.4;
  let disposed = false, raf = 0, model: THREE.Object3D | null = null;
  const resize = () => { const w = host.clientWidth || 600, h = host.clientHeight || 420; renderer.setSize(w, h, false); renderer.domElement.style.cssText = 'width:100%;height:100%;display:block'; camera.aspect = w / h; camera.updateProjectionMatrix(); };
  const ro = new ResizeObserver(resize); ro.observe(host); resize();

  new GLTFLoader().load(url, (gltf) => {
    if (disposed) return;
    model = gltf.scene; scene.add(model);
    const box = new THREE.Box3().setFromObject(model), size = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
    model.position.sub(c);
    const r = Math.max(size.x, size.y, size.z) || 1, dist = (r * 0.5) / Math.tan((camera.fov * Math.PI) / 360) * 1.9;
    camera.position.set(dist * 0.8, dist * 0.55, dist); camera.near = r / 100; camera.far = r * 100; camera.updateProjectionMatrix();
    controls.minDistance = dist * 0.5; controls.maxDistance = dist * 2.2; controls.update();
    onState?.('ready');
  }, undefined, () => onState?.('error'));

  const loop = () => { if (disposed) return; controls.update(); renderer.render(scene, camera); raf = requestAnimationFrame(loop); };
  loop();
  return {
    dispose() {
      disposed = true; cancelAnimationFrame(raf); ro.disconnect(); controls.dispose();
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose?.(); const mat = m.material as THREE.Material | THREE.Material[] | undefined; (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => x.dispose()); });
      pmrem.dispose(); renderer.dispose(); renderer.domElement.remove();
    },
  };
}
