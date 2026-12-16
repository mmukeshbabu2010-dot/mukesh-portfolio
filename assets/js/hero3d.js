import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const canvas = document.getElementById('hero3d');
if (!canvas) { /* no canvas */ }
else {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.set(0, 0, 6);

  const group = new THREE.Group();
  scene.add(group);

  // main gold knot
  const geo = new THREE.TorusKnotGeometry(1.05, 0.34, 180, 24);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xd8bd83,
    metalness: 0.85,
    roughness: 0.22,
    emissive: 0x3a2a14,
    emissiveIntensity: 0.25
  });
  const knot = new THREE.Mesh(geo, mat);
  group.add(knot);

  // wireframe overlay
  const wire = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.TorusKnotGeometry(1.06, 0.35, 80, 12)),
    new THREE.LineBasicMaterial({ color: 0xf5e6c3, transparent: true, opacity: 0.12 })
  );
  group.add(wire);

  // inner sphere
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 32, 32),
    new THREE.MeshStandardMaterial({ color: 0xb99860, metalness: 1, roughness: 0.15, emissive: 0x2a1d0a, emissiveIntensity: 0.4 })
  );
  group.add(core);

  // floating dots
  const dotGeo = new THREE.BufferGeometry();
  const count = 120;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const r = 2.2 + Math.random() * 1.6;
    const t = Math.random() * Math.PI * 2;
    const p = Math.acos(2 * Math.random() - 1);
    pos[i*3] = r * Math.sin(p) * Math.cos(t);
    pos[i*3+1] = r * Math.sin(p) * Math.sin(t);
    pos[i*3+2] = r * Math.cos(p);
  }
  dotGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dots = new THREE.Points(dotGeo, new THREE.PointsMaterial({ color: 0xead9b3, size: 0.03, transparent: true, opacity: 0.8 }));
  group.add(dots);

  // lights
  scene.add(new THREE.AmbientLight(0xfff3d6, 0.6));
  const key = new THREE.DirectionalLight(0xffe6b0, 1.8);
  key.position.set(3, 4, 5);
  scene.add(key);
  const fill = new THREE.PointLight(0xcfa86a, 1.2, 20);
  fill.position.set(-4, -2, 4);
  scene.add(fill);
  const rim = new THREE.PointLight(0xffffff, 0.8, 20);
  rim.position.set(2, -3, -3);
  scene.add(rim);

  let targetX = 0, targetY = 0, mouseX = 0, mouseY = 0;
  const onMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = ( (e.clientX - rect.left) / rect.width ) * 2 - 1;
    const y = ( (e.clientY - rect.top) / rect.height ) * 2 - 1;
    targetY = x * 0.5;
    targetX = y * 0.35;
  };
  window.addEventListener('pointermove', onMove);

  function resize() {
    const parent = canvas.parentElement;
    const w = parent.clientWidth;
    const h = Math.max(320, Math.min(520, w * 1.0));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    if (!reduce) {
      knot.rotation.x = t * 0.25;
      knot.rotation.y = t * 0.35;
      wire.rotation.x = t * 0.25;
      wire.rotation.y = t * 0.35;
      core.rotation.y = t * 0.2;
      dots.rotation.y = t * 0.05;
      dots.rotation.x = t * 0.02;
      mouseX += (targetX - mouseX) * 0.03;
      mouseY += (targetY - mouseY) * 0.03;
      group.rotation.x = mouseX;
      group.rotation.y = mouseY;
    }
    renderer.render(scene, camera);
  }

  resize();
  window.addEventListener('resize', resize);
  animate();
}
