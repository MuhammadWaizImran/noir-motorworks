import * as THREE from 'three';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/** one camera shot: where the camera sits and where it looks (car centred at the origin, length along X) */
interface Shot {
  pos: [number, number, number];
  look: [number, number, number];
  fov: number;
}
export const SHOTS: Shot[] = [
  { pos: [5.4, 1.05, 4.4], look: [0, 0.45, 0], fov: 32 },
  { pos: [0.2, 0.85, 7.4], look: [0, 0.5, 0], fov: 30 },
  { pos: [-5.6, 1.5, -4.2], look: [0, 0.45, 0], fov: 32 },
  { pos: [3.6, 5.2, 4.6], look: [0, 0.1, 0], fov: 34 },
  { pos: [2.9, 0.62, 2.7], look: [1.45, 0.38, 0.9], fov: 34 },
];
const CONFIG: Shot = { pos: [5.2, 1.6, 5.4], look: [0, 0.4, 0], fov: 34 };

const ease = (t: number) => t * t * (3 - 2 * t);
const lerp3 = (a: number[], b: number[], t: number) => a.map((x, i) => x + (b[i] - x) * t) as [number, number, number];

/** a warm hanging lamp: shade, glowing bulb and the spotlight it casts */
function lamp(x: number, z: number) {
  const g = new THREE.Group();
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.34, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x15161a, metalness: 0.8, roughness: 0.35, side: THREE.DoubleSide }));
  shade.position.y = 0.17;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }));
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 3, 6), new THREE.MeshBasicMaterial({ color: 0x0b0b0c }));
  cord.position.y = 1.8;
  const spot = new THREE.SpotLight(0xffc98a, 38, 9, 0.62, 0.55, 1.6);
  spot.position.set(0, -0.05, 0);
  spot.target.position.set(0, -4, 0);
  g.add(shade, bulb, cord, spot, spot.target);
  g.position.set(x, 3.25, z);
  return g;
}

/** a soft dark blob under the car so it sits on the floor */
function contactShadow() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const gr = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,0.85)');
  gr.addColorStop(0.6, 'rgba(0,0,0,0.45)');
  gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr;
  g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 3.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.y = 0.012;
  return m;
}

/** the wet concrete: a mirror underneath, a mottled semi-transparent concrete on top (puddles = thinner spots) */
function wetFloor(renderer: THREE.WebGLRenderer) {
  const group = new THREE.Group();
  const mirror = new Reflector(new THREE.PlaneGeometry(60, 60), { textureWidth: Math.min(1024, innerWidth), textureHeight: Math.min(1024, innerHeight), color: 0x8a8d94, clipBias: 0.003 });
  mirror.rotation.x = -Math.PI / 2;
  group.add(mirror);
  const c = document.createElement('canvas');
  c.width = c.height = 1024;
  const g = c.getContext('2d')!;
  g.fillStyle = 'rgb(200,200,200)';
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 46; i++) {
    const x = Math.random() * 1024;
    const y = Math.random() * 1024;
    const r = 40 + Math.random() * 150;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(60,60,60,0.9)');
    gr.addColorStop(1, 'rgba(60,60,60,0)');
    g.fillStyle = gr;
    g.beginPath();
    g.ellipse(x, y, r, r * (0.5 + Math.random() * 0.5), Math.random() * 3, 0, Math.PI * 2);
    g.fill();
  }
  const alpha = new THREE.CanvasTexture(c);
  alpha.wrapS = alpha.wrapT = THREE.RepeatWrapping;
  alpha.repeat.set(3, 3);
  alpha.anisotropy = renderer.capabilities.getMaxAnisotropy();
  const top = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 60),
    new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: 0.92, metalness: 0, transparent: true, alphaMap: alpha, opacity: 0.94 }),
  );
  top.rotation.x = -Math.PI / 2;
  top.position.y = 0.004;
  group.add(top);
  return group;
}

export class Garage {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(32, 1, 0.05, 120);
  controls: OrbitControls;
  body: THREE.MeshStandardMaterial | null = null;
  lights: THREE.MeshStandardMaterial | null = null;
  loaded = false;
  onLoad?: () => void;
  onProgress?: (p: number) => void;
  /** 0 → 1 across the scroll tour */
  tour = 0;
  mode: 'tour' | 'config' = 'tour';
  private paint = new THREE.Color('#f2f3f5');
  private paintTarget = new THREE.Color('#f2f3f5');
  private glow = 0;
  private glowTarget = 1;
  private mouse = new THREE.Vector2();
  private look = new THREE.Vector3(0, 0.45, 0);
  private active = true;
  private raf = 0;

  constructor(private canvas: HTMLCanvasElement) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    r.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer = r;
    const pm = new THREE.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.55;
    this.scene.background = new THREE.Color(0x050506);
    this.scene.fog = new THREE.Fog(0x050506, 9, 26);

    this.scene.add(wetFloor(r), contactShadow());
    [[-1.7, 0.2], [0.2, -0.3], [2.0, 0.25]].forEach(([x, z]) => this.scene.add(lamp(x, z)));
    const rim = new THREE.DirectionalLight(0x5b7cff, 2.2);
    rim.position.set(-6, 3, -7);
    const fill = new THREE.DirectionalLight(0xffffff, 0.35);
    fill.position.set(6, 4, 6);
    this.scene.add(rim, fill, new THREE.HemisphereLight(0x1d2230, 0x050505, 0.35));
    // a back wall of light strips, barely visible
    for (let i = 0; i < 7; i++) {
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 2.6), new THREE.MeshBasicMaterial({ color: 0xff6a2a, transparent: true, opacity: 0.55 }));
      strip.position.set(-6 + i * 2, 1.6, -7.5);
      this.scene.add(strip);
    }

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enabled = false;
    this.controls.enableDamping = true;
    this.controls.enablePan = false;
    this.controls.enableZoom = false;
    this.controls.minDistance = 4;
    this.controls.maxDistance = 11;
    this.controls.maxPolarAngle = Math.PI / 2.08;
    this.controls.target.set(0, 0.4, 0);
    this.controls.autoRotateSpeed = 0.6;

    const draco = new DRACOLoader().setDecoderPath('/draco/');
    new GLTFLoader().setDRACOLoader(draco).load('/models/hypercar.glb', (gltf) => {
      const car = gltf.scene;
      const box = new THREE.Box3().setFromObject(car);
      const size = box.getSize(new THREE.Vector3());
      const s = 4.5 / Math.max(size.x, size.z);
      car.scale.setScalar(s);
      box.setFromObject(car);
      const c = box.getCenter(new THREE.Vector3());
      car.position.set(-c.x, -box.min.y, -c.z);
      car.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        const mat = m.material as THREE.MeshStandardMaterial;
        if (mat.name?.includes('Body')) {
          this.body = mat;
          mat.envMapIntensity = 1.6;
          mat.roughness = Math.min(mat.roughness, 0.25);
        }
        if (mat.name?.includes('Emissive')) {
          this.lights = mat;
          mat.emissive = new THREE.Color(0xffffff);
          mat.emissiveIntensity = 0;
        }
      });
      draco.dispose();
      this.scene.add(car);
      this.loaded = true;
      this.flashLights();
      this.onLoad?.();
    }, (e) => {
      if (e.total) this.onProgress?.(e.loaded / e.total);
    });

    addEventListener('pointermove', this.move, { passive: true });
    addEventListener('resize', this.resize);
    this.resize();
    this.loop();
  }

  private move = (e: PointerEvent) => {
    this.mouse.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
  };
  resize = () => {
    const w = this.canvas.clientWidth || innerWidth;
    const h = this.canvas.clientHeight || innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  };
  setActive(a: boolean) {
    this.active = a;
  }
  setPaint(hex: string) {
    this.paintTarget.set(hex);
  }
  flashLights() {
    this.glow = 6;
    this.glowTarget = 1.2;
  }
  setMode(m: 'tour' | 'config') {
    if (m === this.mode) return;
    this.mode = m;
    this.controls.enabled = m === 'config';
    this.controls.autoRotate = m === 'config';
    if (m === 'config') {
      this.camera.position.set(...CONFIG.pos);
      this.controls.target.set(...CONFIG.look);
      this.camera.fov = CONFIG.fov;
      this.camera.updateProjectionMatrix();
    }
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    if (!this.active) return;
    // paint and headlights ease toward their targets
    if (this.body) {
      this.paint.lerp(this.paintTarget, 0.06);
      this.body.color.copy(this.paint);
    }
    if (this.lights) {
      this.glow += (this.glowTarget - this.glow) * 0.05;
      this.lights.emissiveIntensity = this.glow;
    }
    if (this.mode === 'config') {
      this.controls.update();
    } else {
      // where along the five shots are we?
      const f = Math.min(0.9999, Math.max(0, this.tour)) * (SHOTS.length - 1);
      const i = Math.floor(f);
      const t = ease(f - i);
      const a = SHOTS[i];
      const b = SHOTS[Math.min(i + 1, SHOTS.length - 1)];
      const pos = lerp3(a.pos, b.pos, t);
      const look = lerp3(a.look, b.look, t);
      pos[0] += this.mouse.x * 0.25;
      pos[1] += -this.mouse.y * 0.12;
      this.camera.position.lerp(new THREE.Vector3(...pos), 0.12);
      this.look.lerp(new THREE.Vector3(...look), 0.12);
      this.camera.lookAt(this.look);
      const fov = a.fov + (b.fov - a.fov) * t;
      if (Math.abs(this.camera.fov - fov) > 0.01) {
        this.camera.fov = fov;
        this.camera.updateProjectionMatrix();
      }
    }
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    cancelAnimationFrame(this.raf);
    removeEventListener('pointermove', this.move);
    removeEventListener('resize', this.resize);
    this.controls.dispose();
    this.renderer.dispose();
  }
}
