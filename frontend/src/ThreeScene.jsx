import { useEffect, useRef } from 'react';
import {
  ACESFilmicToneMapping,
  AmbientLight,
  BufferGeometry,
  CylinderGeometry,
  DirectionalLight,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PointLight,
  Scene,
  SRGBColorSpace,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  WebGLRenderer,
} from 'three';

function createCoin(scene, resources, { color, x, y, scale, phase }) {
  const coin = new Group();
  coin.position.set(x, y, 0);
  coin.scale.setScalar(scale);
  coin.userData.phase = phase;

  const bodyGeometry = new CylinderGeometry(0.52, 0.52, 0.12, 48);
  const bodyMaterial = new MeshStandardMaterial({ color, metalness: 0.72, roughness: 0.24 });
  const body = new Mesh(bodyGeometry, bodyMaterial);
  body.rotation.x = Math.PI / 2;
  coin.add(body);
  resources.geometries.push(bodyGeometry);
  resources.materials.push(bodyMaterial);

  const ringGeometry = new TorusGeometry(0.37, 0.025, 8, 48);
  const ringMaterial = new MeshStandardMaterial({ color: 0xf6e6bd, metalness: 0.52, roughness: 0.3 });
  const ring = new Mesh(ringGeometry, ringMaterial);
  ring.position.z = 0.066;
  coin.add(ring);
  resources.geometries.push(ringGeometry);
  resources.materials.push(ringMaterial);

  const markGeometry = new BufferGeometry().setFromPoints([
    new Vector3(-0.15, 0.17, 0.078), new Vector3(0.15, 0.17, 0.078),
    new Vector3(-0.15, 0.06, 0.078), new Vector3(0.15, 0.06, 0.078),
    new Vector3(-0.11, 0.17, 0.078), new Vector3(-0.11, 0.06, 0.078),
    new Vector3(-0.11, 0.06, 0.078), new Vector3(-0.03, -0.02, 0.078),
    new Vector3(-0.03, -0.02, 0.078), new Vector3(0.08, -0.02, 0.078),
    new Vector3(0.08, -0.02, 0.078), new Vector3(0.15, -0.09, 0.078),
    new Vector3(0.15, -0.09, 0.078), new Vector3(0.08, -0.16, 0.078),
    new Vector3(0.08, -0.16, 0.078), new Vector3(-0.09, -0.16, 0.078),
    new Vector3(-0.1, -0.04, 0.078), new Vector3(0.17, -0.28, 0.078),
  ]);
  const markMaterial = new LineBasicMaterial({ color: 0xfff8e9, toneMapped: false });
  const mark = new LineSegments(markGeometry, markMaterial);
  coin.add(mark);
  resources.geometries.push(markGeometry);
  resources.materials.push(markMaterial);

  scene.add(coin);
  return coin;
}

export default function ThreeScene({ className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
    if (!context) {
      console.warn('Three.js animation is unavailable because this browser does not support WebGL 2.');
      return undefined;
    }

    const scene = new Scene();
    const camera = new PerspectiveCamera(36, 1, 0.1, 30);
    camera.position.set(0, 0, 5.7);

    const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    scene.add(new AmbientLight(0xffffff, 1.4));
    const keyLight = new DirectionalLight(0xfff0cc, 3.2);
    keyLight.position.set(-2.5, 3.5, 5);
    scene.add(keyLight);
    const rimLight = new PointLight(0x7dd5a2, 14, 12);
    rimLight.position.set(3, -1.5, 3);
    scene.add(rimLight);

    const resources = { geometries: [], materials: [] };
    const coins = [
      createCoin(scene, resources, { color: 0xd8ae69, x: 0.62, y: 0.04, scale: 1.08, phase: 0 }),
      createCoin(scene, resources, { color: 0x79b995, x: -0.74, y: 0.43, scale: 0.66, phase: 2.1 }),
      createCoin(scene, resources, { color: 0xe7d2a4, x: -0.3, y: -0.72, scale: 0.78, phase: 4.2 }),
    ];

    const orbitRings = [
      { radius: 1.34, color: 0xf2e5c4, opacity: 0.34, rotation: [0.85, 0.2, -0.3], speed: 0.06, phase: 0 },
      { radius: 1.58, color: 0x9ed8b2, opacity: 0.22, rotation: [1.12, -0.35, 0.22], speed: -0.04, phase: 2.4 },
    ].map(({ radius, color, opacity, rotation, speed, phase }) => {
      const geometry = new TorusGeometry(radius, 0.008, 6, 96);
      const material = new MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
      const mesh = new Mesh(geometry, material);
      mesh.position.z = -0.5;
      mesh.rotation.set(...rotation);
      scene.add(mesh);
      resources.geometries.push(geometry);
      resources.materials.push(material);
      return { mesh, rotation, speed, phase };
    });

    const particleGeometry = new SphereGeometry(0.045, 16, 12);
    const particleMaterial = new MeshStandardMaterial({
      color: 0xc9efd5,
      emissive: 0x346847,
      emissiveIntensity: 0.3,
      metalness: 0.18,
      roughness: 0.24,
    });
    const particles = [
      { x: -1.42, y: 0.92, phase: 0.4 },
      { x: 1.42, y: 0.82, phase: 1.6 },
      { x: -1.48, y: -0.72, phase: 2.8 },
      { x: 1.38, y: -0.88, phase: 4.1 },
      { x: 0.12, y: 1.34, phase: 5.3 },
    ].map(({ x, y, phase }) => {
      const mesh = new Mesh(particleGeometry, particleMaterial);
      mesh.position.set(x, y, 0.12);
      scene.add(mesh);
      return { mesh, x, y, phase };
    });
    resources.geometries.push(particleGeometry);
    resources.materials.push(particleMaterial);

    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frameId = null;
    let inView = true;

    const renderFrame = (time = 0) => {
      frameId = null;
      if (!motionPreference.matches && !document.hidden && inView) {
        const seconds = time * 0.001;
        coins.forEach((coin) => {
          const phase = coin.userData.phase;
          coin.position.y = coin.userData.baseY + Math.sin(seconds * 0.75 + phase) * 0.09;
          coin.rotation.y = Math.sin(seconds * 0.65 + phase) * 0.35;
          coin.rotation.z = Math.sin(seconds * 0.4 + phase) * 0.1;
        });
        orbitRings.forEach(({ mesh, rotation, speed, phase }) => {
          mesh.rotation.x = rotation[0] + Math.sin(seconds * 0.2 + phase) * 0.05;
          mesh.rotation.y = rotation[1] + Math.cos(seconds * 0.18 + phase) * 0.06;
          mesh.rotation.z = rotation[2] + seconds * speed;
        });
        particles.forEach(({ mesh, x, y, phase }) => {
          mesh.position.x = x + Math.sin(seconds * 0.55 + phase) * 0.08;
          mesh.position.y = y + Math.cos(seconds * 0.7 + phase) * 0.1;
          mesh.scale.setScalar(0.76 + (Math.sin(seconds * 1.2 + phase) + 1) * 0.18);
        });
        frameId = window.requestAnimationFrame(renderFrame);
      }
      renderer.render(scene, camera);
    };

    coins.forEach((coin) => { coin.userData.baseY = coin.position.y; });

    const syncAnimation = () => {
      if (motionPreference.matches || document.hidden || !inView) {
        if (frameId !== null) window.cancelAnimationFrame(frameId);
        frameId = null;
        renderer.render(scene, camera);
        return;
      }
      if (frameId === null) frameId = window.requestAnimationFrame(renderFrame);
    };

    const resizeObserver = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width === 0 || height === 0) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
    });
    resizeObserver.observe(canvas);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncAnimation();
    });
    visibilityObserver.observe(canvas);
    document.addEventListener('visibilitychange', syncAnimation);
    motionPreference.addEventListener('change', syncAnimation);
    renderer.render(scene, camera);
    syncAnimation();

    return () => {
      if (frameId !== null) window.cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      document.removeEventListener('visibilitychange', syncAnimation);
      motionPreference.removeEventListener('change', syncAnimation);
      resources.geometries.forEach((geometry) => geometry.dispose());
      resources.materials.forEach((material) => material.dispose());
      renderer.dispose();
    };
  }, []);

  return <div className={`three-scene ${className}`} aria-hidden="true"><canvas ref={canvasRef} /></div>;
}
