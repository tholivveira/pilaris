import { useEffect, useRef } from "react";
import * as THREE from "three";

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export default function ElementViewer({ size, dark = true, resetKey = 0 }) {
  const hostRef = useRef(null);
  const apiRef = useRef(null);

  // Cena, luzes, grade e controles de arraste.
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (error) {
      // Sem WebGL a página continua funcionando, apenas sem o modelo 3D.
      return undefined;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearAlpha(0);

    const canvas = renderer.domElement;
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.touchAction = "none";
    canvas.style.cursor = "grab";
    host.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.05, 200);
    camera.position.set(0, 0, 6);

    const group = new THREE.Group();
    scene.add(group);

    scene.add(new THREE.AmbientLight(0xffffff, 2.1));
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.6);
    keyLight.position.set(3.5, 5.5, 4.5);
    const fillLight = new THREE.DirectionalLight(0xffffff, 0.9);
    fillLight.position.set(-4, 1.5, -3.5);
    scene.add(keyLight, fillLight);

    const grid = new THREE.GridHelper(12, 24, dark ? 0x4a4a4f : 0xbfbfc4, dark ? 0x26262a : 0xe0e0e4);
    grid.material.transparent = true;
    grid.material.opacity = 0.8;
    grid.position.y = -1.4;
    scene.add(grid);

    const state = {
      yaw: 0.7,
      pitch: 0.24,
      dist: 6,
      fit: 6,
      minDist: 3,
      maxDist: 16,
      dragging: false,
      lastX: 0,
      lastY: 0,
      reduced: false,
    };
    if (window.matchMedia) state.reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    apiRef.current = { renderer, scene, camera, group, grid, state };

    const resize = () => {
      const width = host.clientWidth || 1;
      const height = host.clientHeight || 1;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    resize();

    const onDown = (event) => {
      state.dragging = true;
      state.lastX = event.clientX;
      state.lastY = event.clientY;
      canvas.style.cursor = "grabbing";
      if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
    };
    const onMove = (event) => {
      if (!state.dragging) return;
      state.yaw += (event.clientX - state.lastX) * 0.008;
      state.pitch = clamp(state.pitch + (event.clientY - state.lastY) * 0.006, -0.7, 0.7);
      state.lastX = event.clientX;
      state.lastY = event.clientY;
    };
    const onUp = () => {
      state.dragging = false;
      canvas.style.cursor = "grab";
    };
    const onWheel = (event) => {
      event.preventDefault();
      state.dist = clamp(state.dist * (1 + Math.sign(event.deltaY) * 0.09), state.minDist, state.maxDist);
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      if (!state.dragging && !state.reduced) state.yaw += 0.0032;
      group.rotation.set(state.pitch, state.yaw, 0);
      camera.position.set(0, 0, state.dist);
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onUp);
      canvas.removeEventListener("wheel", onWheel);
      canvas.remove();
      renderer.dispose();
      apiRef.current = null;
    };
  }, [dark]);

  // Geometria do elemento: reconstruída quando as dimensões mudam.
  useEffect(() => {
    const api = apiRef.current;
    if (!api || !size) return undefined;

    const { group, grid, camera, state } = api;
    const holder = new THREE.Group();

    const geometry = new THREE.BoxGeometry(size.x, size.y, size.z);
    const material = new THREE.MeshStandardMaterial({
      color: dark ? 0x3b3b40 : 0xf7f7f8,
      roughness: 0.45,
      metalness: 0.12,
    });
    const edgeGeometry = new THREE.EdgesGeometry(geometry);
    const edgeMaterial = new THREE.LineBasicMaterial({
      color: dark ? 0xffffff : 0x101014,
      transparent: true,
      opacity: 0.45,
    });

    holder.add(new THREE.Mesh(geometry, material), new THREE.LineSegments(edgeGeometry, edgeMaterial));
    group.add(holder);

    grid.position.y = -(size.y / 2) - Math.max(size.x, size.z) * 0.1 - 0.06;

    const radius = 0.5 * Math.hypot(size.x, size.y, size.z);
    const fit = (radius / Math.tan((camera.fov * Math.PI) / 360)) * 1.55;
    state.fit = fit;
    state.dist = fit;
    state.minDist = fit * 0.45;
    state.maxDist = fit * 3;

    return () => {
      group.remove(holder);
      geometry.dispose();
      material.dispose();
      edgeGeometry.dispose();
      edgeMaterial.dispose();
    };
  }, [size?.x, size?.y, size?.z, dark]);

  // Recentralizar o ponto de vista.
  useEffect(() => {
    const api = apiRef.current;
    if (!api || !resetKey) return;
    api.state.yaw = 0.7;
    api.state.pitch = 0.24;
    api.state.dist = api.state.fit;
  }, [resetKey]);

  return <div ref={hostRef} className="h-[270px] w-full sm:h-[330px]" />;
}