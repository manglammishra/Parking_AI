import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function PortalCanvas() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050807, 0.065);

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 100);
    camera.position.z = 11;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // ─── Dimensional Portal Rings ──────────────────────────
    const ringGroup = new THREE.Group();
    scene.add(ringGroup);

    const ringConfigs = [
      { radius: 3.4, tube: 0.025, color: 0x00e676, opacity: 0.55, rx: 0.35, ry: 0.2 },
      { radius: 4.1, tube: 0.018, color: 0xb8c4c2, opacity: 0.28, rx: -0.45, ry: 0.3 },
      { radius: 4.8, tube: 0.02, color: 0x064e3b, opacity: 0.65, rx: 0.2, ry: -0.4 },
    ];

    const rings = ringConfigs.map((cfg) => {
      const geo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 16, 100);
      const mat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: cfg.opacity,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.rotation.x = cfg.rx;
      mesh.rotation.y = cfg.ry;
      ringGroup.add(mesh);
      return mesh;
    });

    // ─── Collapsing Multiverse Particle Vortex ─────────────
    const particleCount = 750;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const emerald = new THREE.Color(0x00e676);
    const silver = new THREE.Color(0xb8c4c2);
    const darkEmerald = new THREE.Color(0x064e3b);

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 2.0 + Math.random() * 9.5;
      const z = (Math.random() - 0.5) * 14;

      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius;
      positions[i * 3 + 2] = z;

      const pick = Math.random();
      const col = pick < 0.45 ? emerald : pick < 0.78 ? silver : darkEmerald;
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // ─── Subtle Mouse Parallax ─────────────────────────────
    let targetX = 0;
    let targetY = 0;
    const onMouseMove = (e) => {
      targetX = (e.clientX / window.innerWidth - 0.5) * 0.6;
      targetY = (e.clientY / window.innerHeight - 0.5) * 0.4;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // ─── Animation Loop ────────────────────────────────────
    let animId;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      rings[0].rotation.z = elapsed * 0.18;
      rings[1].rotation.z = -elapsed * 0.12;
      rings[2].rotation.z = elapsed * 0.09;

      ringGroup.rotation.y += (targetX - ringGroup.rotation.y) * 0.03;
      ringGroup.rotation.x += (-targetY - ringGroup.rotation.x) * 0.03;

      particles.rotation.z = elapsed * 0.04;
      particles.rotation.y = Math.sin(elapsed * 0.15) * 0.08;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      particleGeo.dispose();
      particleMat.dispose();
      rings.forEach((r) => {
        r.geometry.dispose();
        r.material.dispose();
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="absolute inset-0 z-0 pointer-events-none opacity-90"
    />
  );
}
