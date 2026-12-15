import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Bobina metálica de película 35mm em 3D para a secção de Serviços.
 * Responde ao movimento do ponteiro e roda continuamente quando visível.
 */
export function createReel(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 40);
  camera.position.set(0, 0, 7.6);

  const key = new THREE.DirectionalLight(0xffffff, 2.6);
  key.position.set(-4, 5, 6);
  const rim = new THREE.DirectionalLight(0xffffff, 2.2);
  rim.position.set(5, -3, -4);
  const accent = new THREE.PointLight(0xe5352b, 2.2, 14);
  accent.position.set(-2.4, 1.6, 2.6);
  scene.add(key, rim, accent);

  const group = new THREE.Group();
  group.rotation.set(0.32, -0.45, 0.12);
  scene.add(group);

  const spinner = new THREE.Group();
  group.add(spinner);

  // Flange perfurado com 5 recortes circulares
  const flangeShape = new THREE.Shape();
  flangeShape.absarc(0, 0, 1.56, 0, Math.PI * 2, false);
  const centerHole = new THREE.Path();
  centerHole.absarc(0, 0, 0.24, 0, Math.PI * 2, true);
  flangeShape.holes.push(centerHole);

  const SPOKES = 5;
  for (let i = 0; i < SPOKES; i++) {
    const a = (i / SPOKES) * Math.PI * 2;
    const cutout = new THREE.Path();
    cutout.absarc(Math.cos(a) * 0.92, Math.sin(a) * 0.92, 0.34, 0, Math.PI * 2, true);
    flangeShape.holes.push(cutout);
  }

  const flangeGeo = new THREE.ExtrudeGeometry(flangeShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.015,
    bevelSegments: 2,
    curveSegments: 48,
  });
  flangeGeo.center();

  const metalMat = new THREE.MeshStandardMaterial({
    color: 0x201d1e,
    metalness: 0.88,
    roughness: 0.26,
  });

  const flangeFront = new THREE.Mesh(flangeGeo, metalMat);
  flangeFront.position.z = 0.28;
  const flangeBack = new THREE.Mesh(flangeGeo, metalMat);
  flangeBack.position.z = -0.28;
  spinner.add(flangeFront, flangeBack);

  // Rolo de película 35mm enrolado no interior
  const filmMat = new THREE.MeshStandardMaterial({
    color: 0x0c0a0b,
    metalness: 0.38,
    roughness: 0.22,
  });
  const filmGeo = new THREE.CylinderGeometry(1.18, 1.18, 0.46, 64);
  filmGeo.rotateX(Math.PI / 2);
  const filmRoll = new THREE.Mesh(filmGeo, filmMat);
  spinner.add(filmRoll);

  // Cubo central metálico + anel vermelho 2L
  const hubGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.64, 48);
  hubGeo.rotateX(Math.PI / 2);
  const hubMat = new THREE.MeshStandardMaterial({ color: 0x3b3638, metalness: 0.92, roughness: 0.2 });
  const hub = new THREE.Mesh(hubGeo, hubMat);
  spinner.add(hub);

  const ringGeo = new THREE.TorusGeometry(0.46, 0.022, 12, 72);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xe5352b,
    roughness: 0.35,
    metalness: 0.25,
    emissive: 0x3a0805,
  });
  const ringFront = new THREE.Mesh(ringGeo, ringMat);
  ringFront.position.z = 0.33;
  const ringBack = new THREE.Mesh(ringGeo, ringMat);
  ringBack.position.z = -0.33;
  spinner.add(ringFront, ringBack);

  const pointer = { x: 0, y: 0, cx: 0, cy: 0 };
  let visible = true;
  let raf = 0;

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  const io = new IntersectionObserver(([e]) => {
    const was = visible;
    visible = e.isIntersecting;
    if (visible && !was) raf = requestAnimationFrame(tick);
  });
  io.observe(canvas);

  const t0 = performance.now();
  function tick() {
    if (!visible) return;
    raf = requestAnimationFrame(tick);
    const t = (performance.now() - t0) / 1000;

    pointer.cx += (pointer.x - pointer.cx) * 0.06;
    pointer.cy += (pointer.y - pointer.cy) * 0.06;

    spinner.rotation.z = -t * 0.42;
    group.rotation.y = -0.45 + pointer.cx * 0.38 + Math.sin(t * 0.5) * 0.08;
    group.rotation.x = 0.32 + pointer.cy * 0.28 + Math.cos(t * 0.4) * 0.05;
    group.position.y = Math.sin(t * 0.8) * 0.07;

    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(tick);

  return {
    setPointer(x: number, y: number) {
      pointer.x = x;
      pointer.y = y;
    },
    dispose() {
      cancelAnimationFrame(raf);
      visible = false;
      ro.disconnect();
      io.disconnect();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((item) => item.dispose?.());
        else mat?.dispose?.();
      });
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
