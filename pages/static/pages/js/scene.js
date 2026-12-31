import * as THREE from 'three';

const canvas = document.querySelector('#three-canvas');
const status = document.querySelector('#renderer-status');

if (!canvas) {
  throw new Error('Three.js canvas not found');
}

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xffffff);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(0, 1.2, 5.5);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

const cube = new THREE.Mesh(
  new THREE.BoxGeometry(1.6, 1.6, 1.6),
  new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    roughness: 0.3,
    metalness: 0.5,
  }),
);
scene.add(cube);

const edges = new THREE.LineSegments(
  new THREE.EdgesGeometry(cube.geometry),
  new THREE.LineBasicMaterial({ color: 0xbfdbfe, transparent: true, opacity: 0.65 }),
);
cube.add(edges);

scene.add(new THREE.AmbientLight(0xffffff, 0.55));

const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
keyLight.position.set(4, 6, 5);
scene.add(keyLight);

const fillLight = new THREE.PointLight(0x60a5fa, 18, 20);
fillLight.position.set(-4, 2, 3);
scene.add(fillLight);

const grid = new THREE.GridHelper(12, 24, 0x334155, 0x1e293b);
grid.position.y = -1.4;
scene.add(grid);

const pointer = new THREE.Vector2();
const pointerTarget = new THREE.Vector2();

function updatePointer(event) {
  const rect = canvas.getBoundingClientRect();
  pointerTarget.set(
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -((event.clientY - rect.top) / rect.height) * 2 + 1,
  );
}

canvas.addEventListener('pointermove', updatePointer);
canvas.addEventListener('pointerleave', () => pointerTarget.set(0, 0));

function resize() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const pixelRatio = renderer.getPixelRatio();

  if (canvas.width !== Math.round(width * pixelRatio) || canvas.height !== Math.round(height * pixelRatio)) {
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
}

const clock = new THREE.Clock();

function animate() {
  const elapsed = clock.getElapsedTime();
  resize();

  pointer.lerp(pointerTarget, 0.045);
  cube.rotation.y = elapsed * 0.35 + pointer.x * 0.35;
  cube.rotation.x = -0.15 + pointer.y * 0.25;
  cube.position.y = Math.sin(elapsed * 1.2) * 0.08;

  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

if (status) {
  status.textContent = `WebGL ${renderer.capabilities.isWebGL2 ? '2.0' : '1.0'} · 运行中`;
}

animate();
