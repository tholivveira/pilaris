import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const FOV = 32;

export function disposeModel(root) {
  root.traverse((node) => {
    node.geometry?.dispose();
    [node.material].flat().forEach((material) => {
      material?.map?.dispose();
      material?.dispose();
    });
    if (node.isInstancedMesh) node.dispose();
  });
}

/**
 * Palco 3D compartilhado: luz de estúdio, sombra, órbita com inércia e zoom.
 * Retorna null quando o aparelho não oferece WebGL.
 */
export function createStage(host, options) {
  const { dark, yaw, pitch, motion = "spin", grid: withGrid = false, wheel = false, touchAction = "pan-y", label } = options;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    return null;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearAlpha(0);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;

  const canvas = renderer.domElement;
  Object.assign(canvas.style, { width: "100%", height: "100%", display: "block", cursor: "grab", touchAction });
  canvas.tabIndex = 0;
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", label);
  host.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 200);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = dark ? 0.5 : 0.7;
  room.dispose();
  pmrem.dispose();

  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 6;
  key.shadow.normalBias = 0.02;
  const rim = new THREE.DirectionalLight(0xffffff, 1.3);
  scene.add(key, key.target, rim);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.ShadowMaterial({ opacity: dark ? 0.55 : 0.2 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  let grid = null;
  if (withGrid) {
    grid = new THREE.GridHelper(1, 24, dark ? 0x5a5a60 : 0xa8a8ae, dark ? 0x2c2c31 : 0xd2d2d7);
    grid.material.transparent = true;
    grid.material.opacity = 0.7;
    scene.add(grid);
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const state = { yaw, pitch, velocity: 0, zoom: 1, zoomNow: 1, radius: 1, radiusNow: null, goal: null, time: 0 };
  const pointers = new Map();
  let pinch = 0;
  let onFrame = null;

  const resize = () => {
    const width = host.clientWidth || 1;
    const height = host.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  resize();

  const setZoom = (value) => {
    state.zoom = clamp(value, 0.45, 2.4);
  };
  const pinchDistance = () => {
    const [a, b] = [...pointers.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  const turn = (dx, dy) => {
    state.goal = null;
    state.yaw += dx;
    state.pitch = clamp(state.pitch + dy, -0.15, 1.3);
  };

  const onDown = (event) => {
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = "grabbing";
    state.velocity = 0;
    if (pointers.size === 2) pinch = pinchDistance();
  };
  const onMove = (event) => {
    const last = pointers.get(event.pointerId);
    if (!last) return;
    const dx = event.clientX - last.x;
    const dy = event.clientY - last.y;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.size === 2) {
      const distance = pinchDistance();
      if (distance > 0 && pinch > 0) setZoom(state.zoom * (pinch / distance));
      pinch = distance;
      return;
    }
    turn(dx * 0.008, dy * 0.006);
    state.velocity = dx * 0.008;
  };
  const onUp = (event) => {
    pointers.delete(event.pointerId);
    if (!pointers.size) canvas.style.cursor = "grab";
  };
  const onWheel = (event) => {
    event.preventDefault();
    setZoom(state.zoom * (1 + Math.sign(event.deltaY) * 0.09));
  };
  const onKey = (event) => {
    const step = { ArrowLeft: [-0.15, 0], ArrowRight: [0.15, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[event.key];
    if (!step) return;
    event.preventDefault();
    turn(...step);
  };

  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  canvas.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointercancel", onUp);
  canvas.addEventListener("keydown", onKey);
  if (wheel) canvas.addEventListener("wheel", onWheel, { passive: false });

  let frame = 0;
  let previous = 0;
  const render = (now) => {
    frame = requestAnimationFrame(render);
    const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 0.016;
    previous = now;
    const ease = 1 - Math.exp(-dt * 6);

    if (state.goal) {
      state.yaw += (state.goal.yaw - state.yaw) * ease;
      state.pitch += (state.goal.pitch - state.pitch) * ease;
      if (Math.abs(state.goal.yaw - state.yaw) < 0.004) state.goal = null;
    } else if (!pointers.size) {
      state.yaw += state.velocity;
      state.velocity *= Math.exp(-dt * 4);
      if (motion === "spin" && !reduced) state.yaw += dt * 0.18;
    }
    if (!reduced && !pointers.size) state.time += dt;
    const sway = motion === "sway" ? Math.sin(state.time * 0.7) * 0.12 : 0;

    state.zoomNow += (state.zoom - state.zoomNow) * ease;
    state.radiusNow = state.radiusNow === null ? state.radius : state.radiusNow + (state.radius - state.radiusNow) * ease;

    const fit = (state.radiusNow / Math.sin((FOV * Math.PI) / 360) / Math.min(1, camera.aspect)) * 1.08;
    const distance = fit * state.zoomNow;
    const angle = -(state.yaw + sway);
    camera.position.set(
      Math.sin(angle) * Math.cos(state.pitch) * distance,
      Math.sin(state.pitch) * distance,
      Math.cos(angle) * Math.cos(state.pitch) * distance,
    );
    camera.near = distance / 100;
    camera.far = distance * 12;
    camera.updateProjectionMatrix();
    camera.lookAt(0, 0, 0);

    onFrame?.(dt);
    renderer.render(scene, camera);
  };

  // Só desenha enquanto o palco está visível na tela.
  const visibility = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame);
    previous = 0;
    if (entry.isIntersecting) frame = requestAnimationFrame(render);
  });
  visibility.observe(host);

  return {
    scene,
    reduced,
    maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
    setOnFrame(callback) {
      onFrame = callback;
    },
    frame(radius) {
      state.radius = radius;
    },
    setFloor(y, radius) {
      floor.position.y = y;
      floor.scale.setScalar(radius * 8);
      if (grid) {
        grid.position.y = y - radius * 0.002;
        grid.scale.setScalar(radius * 6);
      }
      key.position.set(radius * 1.6, radius * 3.2, radius * 2.4);
      rim.position.set(-radius * 3, radius * 1.4, -radius * 2.4);
      const box = key.shadow.camera;
      box.left = box.bottom = -radius * 1.7;
      box.right = box.top = radius * 1.7;
      box.near = radius * 0.1;
      box.far = radius * 9;
      box.updateProjectionMatrix();
    },
    view(nextYaw, nextPitch) {
      // Gira pelo caminho mais curto, sem desfazer voltas completas.
      const turns = Math.round((state.yaw - nextYaw) / (Math.PI * 2)) * Math.PI * 2;
      state.goal = { yaw: nextYaw + turns, pitch: nextPitch };
      state.velocity = 0;
      state.zoom = 1;
    },
    dispose() {
      cancelAnimationFrame(frame);
      visibility.disconnect();
      resizeObserver.disconnect();
      floor.geometry.dispose();
      floor.material.dispose();
      grid?.geometry.dispose();
      grid?.material.dispose();
      environment.dispose();
      canvas.remove();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}