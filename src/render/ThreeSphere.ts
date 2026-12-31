// Draws vectors it is given. It never computes quantum physics.
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

type Vec3 = readonly [number, number, number];

// Physics axes (z up) to Three.js axes (y up). |+> (x) faces the viewer.
const scene3 = ([x, y, z]: Vec3) => new THREE.Vector3(y, z, x);

const ACCENT = 0x59e0ff;
const LINE = 0x7f8cc9;
const DURATION = 800;
const TRAIL_POINTS = 64;

function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  draw(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function label(text: string, at: THREE.Vector3) {
  const map = canvasTexture(256, 128, (g) => {
    g.font = "600 56px system-ui, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillStyle = "#e8ecff";
    g.shadowColor = "#05060f";
    g.shadowBlur = 12;
    g.fillText(text, 128, 64);
  });
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map, depthTest: false }));
  sprite.position.copy(at);
  sprite.scale.set(0.52, 0.26, 1);
  return sprite;
}

function circle(radius: number, y: number, opacity: number) {
  const points = Array.from({ length: 129 }, (_, i) => {
    const a = (i / 128) * Math.PI * 2;
    return new THREE.Vector3(Math.cos(a) * radius, y, Math.sin(a) * radius);
  });
  return new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: LINE, transparent: true, opacity }),
  );
}

// Glass look: nearly clear in the middle, bright at the rim.
const glass = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { color: { value: new THREE.Color(0x5566ff) } },
    vertexShader: `
      varying vec3 n; varying vec3 v;
      void main() {
        vec4 p = modelViewMatrix * vec4(position, 1.0);
        n = normalize(normalMatrix * normal);
        v = normalize(-p.xyz);
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      uniform vec3 color; varying vec3 n; varying vec3 v;
      void main() {
        float rim = pow(1.0 - abs(dot(n, v)), 2.5);
        gl_FragColor = vec4(color + rim * 0.5, 0.04 + rim * 0.55);
      }`,
  });

export class ThreeSphere {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(36, 1, 0.1, 50);
  private world = new THREE.Group();
  private controls: OrbitControls;
  private arrow = new THREE.Group();
  private shaft: THREE.Mesh;
  private head: THREE.Mesh;
  private tip: THREE.Sprite;
  private trail: THREE.Line;
  private sparks: THREE.Points;
  private labels: THREE.Sprite[] = [];
  private queue: THREE.Vector3[][] = [];
  private hidden = false;
  private ghost: THREE.ArrowHelper;
  private rod: THREE.Mesh;
  private pressed: { id: number; x: number; y: number } | null = null;
  private frame = 0;
  private animation: { points: THREE.Vector3[]; start: number; duration: number } | null = null;
  private tilt = new THREE.Vector2();
  private observer: ResizeObserver;
  private motion = window.matchMedia("(prefers-reduced-motion: reduce)");

  private get calm() {
    return this.motion.matches;
  }

  constructor(
    private host: HTMLElement,
    private onLost: (lost: boolean) => void,
    private onPick: (v: Vec3) => void,
  ) {
    // Fail quietly before Three.js logs its own errors.
    if (!document.createElement("canvas").getContext("webgl2")) throw new Error("WebGL 2 unavailable");
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    const canvas = this.renderer.domElement;
    canvas.tabIndex = 0;
    canvas.setAttribute("role", "application");
    host.appendChild(canvas);

    this.scene.add(this.world);
    this.world.add(new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), glass()));
    for (const lat of [-60, -30, 0, 30, 60]) {
      const a = (lat * Math.PI) / 180;
      this.world.add(circle(Math.cos(a), Math.sin(a), lat === 0 ? 0.75 : 0.18));
    }
    for (let i = 0; i < 6; i++) {
      const meridian = circle(1, 0, i === 0 || i === 3 ? 0.4 : 0.14);
      meridian.rotation.set(Math.PI / 2, 0, (i * Math.PI) / 6);
      this.world.add(meridian);
    }
    for (const axis of [[1, 0, 0], [0, 1, 0], [0, 0, 1]] as Vec3[]) {
      const end = scene3(axis).multiplyScalar(1.12);
      this.world.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([end.clone().negate(), end]),
        new THREE.LineBasicMaterial({ color: LINE, transparent: true, opacity: 0.35 }),
      ));
    }
    const names: [string, Vec3][] = [
      ["|0⟩", [0, 0, 1]], ["|1⟩", [0, 0, -1]], ["|+⟩", [1, 0, 0]],
      ["|−⟩", [-1, 0, 0]], ["|+i⟩", [0, 1, 0]], ["|−i⟩", [0, -1, 0]],
    ];
    for (const [text, at] of names) this.labels.push(label(text, scene3(at).multiplyScalar(1.3)));
    this.world.add(...this.labels);

    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(2, 3, 2);
    this.scene.add(new THREE.AmbientLight(0x8899ff, 0.6), key);
    const paint = new THREE.MeshStandardMaterial({
      color: ACCENT, emissive: ACCENT, emissiveIntensity: 0.25, roughness: 0.35, metalness: 0.2,
    });
    this.shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.84, 16), paint);
    this.shaft.position.y = 0.42;
    this.head = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.18, 24), paint);
    this.head.position.y = 0.91;
    const glow = canvasTexture(128, 128, (g) => {
      const fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      fade.addColorStop(0, "rgba(160,240,255,0.95)");
      fade.addColorStop(1, "rgba(89,224,255,0)");
      g.fillStyle = fade;
      g.fillRect(0, 0, 128, 128);
    });
    this.tip = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false }));
    this.tip.position.y = 1;
    this.tip.scale.setScalar(0.34);
    this.arrow.add(this.shaft, this.head, this.tip);
    this.world.add(this.arrow);
    this.world.add(new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), paint));

    const trail = new THREE.BufferGeometry();
    trail.setAttribute("position", new THREE.BufferAttribute(new Float32Array(TRAIL_POINTS * 3), 3));
    trail.setDrawRange(0, 0);
    this.trail = new THREE.Line(trail, new THREE.LineBasicMaterial({ color: ACCENT, transparent: true, opacity: 0.8 }));
    this.trail.frustumCulled = false;
    this.world.add(this.trail);
    // Lines are one pixel wide everywhere, so glowing dots carry the trail.
    this.sparks = new THREE.Points(trail, new THREE.PointsMaterial({
      map: glow, size: 0.11, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    this.sparks.frustumCulled = false;
    this.world.add(this.sparks);

    this.ghost = new THREE.ArrowHelper(new THREE.Vector3(0, 1, 0), new THREE.Vector3(), 1, 0xffc14d, 0.18, 0.12);
    this.ghost.visible = false;
    this.rod = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 2.5, 12),
      new THREE.MeshBasicMaterial({ color: 0xff7ad9, transparent: true, opacity: 0.85 }),
    );
    this.rod.visible = false;
    this.world.add(this.ghost, this.rod);

    this.controls = new OrbitControls(this.camera, canvas);
    this.controls.enablePan = false;
    this.controls.enableZoom = false;
    this.controls.enableDamping = !this.calm;
    this.controls.rotateSpeed = 0.8;
    this.controls.addEventListener("change", this.invalidate);
    this.resetView();

    canvas.addEventListener("webglcontextlost", () => this.onLost(true));
    canvas.addEventListener("keydown", this.onKey);
    canvas.addEventListener("pointermove", this.onPointer);
    canvas.addEventListener("pointerleave", this.onLeave);
    canvas.addEventListener("pointerdown", (e) => {
      // Only a first finger or the left button; a second finger cancels the tap.
      this.pressed = e.isPrimary && e.button === 0 ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null;
    });
    // Dragging away and back is not a tap.
    canvas.addEventListener("pointermove", (e) => {
      const from = this.pressed;
      if (from && Math.hypot(e.clientX - from.x, e.clientY - from.y) > 6) this.pressed = null;
    });
    canvas.addEventListener("pointerup", this.onTap);
    canvas.addEventListener("webglcontextrestored", () => {
      this.onLost(false);
      this.invalidate();
    });

    this.observer = new ResizeObserver(() => this.resize());
    this.observer.observe(host);
    this.resize();
  }

  setDescription(text: string) {
    this.renderer.domElement.setAttribute("aria-label", text);
  }

  resetView() {
    const azimuth = 0.55, elevation = 0.32;
    this.controls.enableDamping = false;
    this.controls.update(); // flush any leftover spin
    this.camera.position.setFromSphericalCoords(this.distance(), Math.PI / 2 - elevation, azimuth);
    this.controls.update();
    this.controls.enableDamping = !this.calm;
    this.invalidate();
  }

  /** Blind mode, the player's guess and the gate's rotation axis. */
  setMarks({ hidden = false, ghost = null, axis = null }: { hidden?: boolean; ghost?: Vec3 | null; axis?: Vec3 | null }) {
    this.hidden = hidden;
    if (hidden) {
      this.animation = null;
      this.queue = [];
      this.trail.geometry.setDrawRange(0, 0);
    }
    this.arrow.visible = !hidden;
    this.ghost.visible = !!ghost;
    if (ghost) {
      const to = scene3(ghost);
      this.ghost.setDirection(to.clone().normalize());
      this.ghost.setLength(to.length(), 0.18, 0.12);
    }
    this.rod.visible = !!axis;
    if (axis) this.rod.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), scene3(axis).normalize());
    this.invalidate();
  }

  // A tap (not a drag) picks a point on the near side of the sphere.
  private onTap = (event: PointerEvent) => {
    const from = this.pressed;
    this.pressed = null;
    if (!from || from.id !== event.pointerId) return;
    const box = this.renderer.domElement.getBoundingClientRect();
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    ), this.camera);
    const hit = ray.ray.intersectSphere(new THREE.Sphere(new THREE.Vector3(), 1), new THREE.Vector3());
    if (!hit) return;
    const p = this.world.worldToLocal(hit).normalize();
    this.onPick([p.z, p.x, p.y]);
  };

  /** Moves the arrow along `path` (physics coordinates); the last point is where it stays. */
  show(path: readonly Vec3[], { trail = true } = {}) {
    const points = path.map(scene3);
    const last = points[points.length - 1]!;
    if (!trail) this.trail.geometry.setDrawRange(0, 0);
    if (this.calm || points.length === 1) {
      this.animation = null;
      this.queue = [];
      this.pointAt(last);
      if (trail) this.drawTrail(points);
    } else if (this.animation) {
      // Finish the current turn first. Only a long pile of clicks is skipped.
      this.queue = this.queue.length < 8 ? [...this.queue, points] : [points];
    } else {
      this.animation = { points, start: performance.now(), duration: DURATION };
    }
    this.invalidate();
  }

  dispose() {
    cancelAnimationFrame(this.frame);
    this.observer.disconnect();
    this.controls.dispose();
    this.scene.traverse((object) => {
      const mesh = object as THREE.Mesh;
      mesh.geometry?.dispose();
      for (const material of [mesh.material].flat()) {
        (material as THREE.SpriteMaterial | undefined)?.map?.dispose();
        material?.dispose();
      }
    });
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private distance() {
    // Keep the whole sphere and its labels visible on narrow screens.
    const half = Math.tan((this.camera.fov * Math.PI) / 360);
    return 1.5 / (half * Math.min(1, this.camera.aspect));
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.host;
    if (!w || !h) return;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.camera.position.setLength(this.distance());
    // Draw at once: resizing clears the canvas.
    this.renderer.render(this.scene, this.camera);
    this.invalidate();
  }

  // Labels behind the sphere are dimmer, which shows depth.
  private fadeFarLabels() {
    const eye = this.camera.position.clone().normalize();
    const at = new THREE.Vector3();
    this.world.updateMatrixWorld();
    for (const sprite of this.labels) {
      const near = sprite.getWorldPosition(at).normalize().dot(eye);
      sprite.material.opacity = THREE.MathUtils.clamp(0.7 + near * 0.7, 0.3, 1);
    }
  }

  private pointAt(to: THREE.Vector3) {
    const length = to.length();
    this.arrow.visible = !this.hidden && length > 1e-6;
    if (length <= 1e-6) return;
    this.arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), to.clone().normalize());
    this.arrow.scale.setScalar(length);
  }

  private drawTrail(points: THREE.Vector3[]) {
    const position = this.trail.geometry.getAttribute("position") as THREE.BufferAttribute;
    const count = Math.min(points.length, TRAIL_POINTS);
    for (let i = 0; i < count; i++) position.setXYZ(i, points[i]!.x, points[i]!.y, points[i]!.z);
    position.needsUpdate = true;
    this.trail.geometry.setDrawRange(0, count);
  }

  private onKey = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const step = 0.12;
    const turn: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step],
    };
    const move = turn[event.key];
    if (!move) return;
    event.preventDefault();
    const s = new THREE.Spherical().setFromVector3(this.camera.position);
    s.theta += move[0];
    s.phi = THREE.MathUtils.clamp(s.phi + move[1], 0.05, Math.PI - 0.05);
    this.camera.position.setFromSpherical(s);
    this.controls.update();
    this.invalidate();
  };

  // The sphere leans a little towards the pointer, which gives a sense of depth.
  private onPointer = (event: PointerEvent) => {
    if (this.calm || event.buttons) return;
    const box = this.renderer.domElement.getBoundingClientRect();
    this.tilt.set((event.clientX - box.left) / box.width - 0.5, (event.clientY - box.top) / box.height - 0.5);
    this.invalidate();
  };

  private onLeave = () => {
    this.tilt.set(0, 0);
    this.invalidate();
  };

  private invalidate = () => {
    if (!this.frame) this.frame = requestAnimationFrame(this.render);
  };

  // Draws only while something is changing, to spare weak laptops.
  private render = (now: number) => {
    this.frame = 0;
    this.controls.enableDamping = !this.calm;
    let busy = this.controls.enableDamping && this.controls.update();

    const goal = { x: this.tilt.y * 0.16, y: this.tilt.x * 0.22 };
    const dx = goal.x - this.world.rotation.x, dy = goal.y - this.world.rotation.y;
    if (Math.abs(dx) + Math.abs(dy) > 0.001) {
      this.world.rotation.x += dx * 0.12;
      this.world.rotation.y += dy * 0.12;
      busy = true;
    }

    if (this.animation) {
      const { points, start, duration } = this.animation;
      const t = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = t * t * (3 - 2 * t);
      const at = eased * (points.length - 1);
      const i = Math.floor(at);
      const here = points[i]!.clone().lerp(points[Math.min(i + 1, points.length - 1)]!, at - i);
      this.pointAt(here);
      this.drawTrail([...points.slice(0, i + 1), here]);
      if (t === 1) {
        const next = this.queue.shift();
        // Waiting turns play faster; a turn never changes speed halfway.
        this.animation = next ? { points: next, start: now, duration: DURATION / (1 + this.queue.length) } : null;
      }
      if (this.animation) busy = true;
    }

    this.fadeFarLabels();
    this.renderer.render(this.scene, this.camera);
    if (busy) this.invalidate();
  };
}
