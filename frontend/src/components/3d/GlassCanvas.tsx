import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

function createSoftStarTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.25, 'rgba(255, 160, 40, 0.8)');
    gradient.addColorStop(0.6, 'rgba(255, 70, 0, 0.25)');
    gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  return new THREE.CanvasTexture(canvas);
}

export const GlassCanvas: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.z = 30;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    // Soft Glowing Particle System - Cyber Embers & Stars
    const particleCount = 140;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const colorFlame = new THREE.Color(0xff5500); // Warm Orange
    const colorAmber = new THREE.Color(0xffaa00); // Amber Glow
    const colorCyan = new THREE.Color(0x00f3ff);  // Tech Cyan

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 80;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 80;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 40;

      const mix = Math.random();
      let chosenColor = colorFlame;
      if (mix > 0.6) chosenColor = colorAmber;
      if (mix > 0.88) chosenColor = colorCyan;

      colors[i * 3] = chosenColor.r;
      colors[i * 3 + 1] = chosenColor.g;
      colors[i * 3 + 2] = chosenColor.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const starTexture = createSoftStarTexture();

    const material = new THREE.PointsMaterial({
      size: 0.45,
      map: starTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    // 3D Glass Wireframe Radar Disc
    const radarGeo = new THREE.RingGeometry(12, 12.2, 64);
    const radarMat = new THREE.MeshBasicMaterial({
      color: 0xff3b30,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.15,
    });
    const radarMesh = new THREE.Mesh(radarGeo, radarMat);
    radarMesh.position.set(0, 0, -10);
    scene.add(radarMesh);

    // Grid Floor
    const gridHelper = new THREE.GridHelper(100, 40, 0xff3b30, 0x1e293b);
    gridHelper.position.y = -20;
    gridHelper.rotation.x = 0.2;
    scene.add(gridHelper);

    // Animation Loop (Throttled to 24 FPS to prevent GPU/CPU 100% load)
    let animationFrameId: number;
    let clock = new THREE.Clock();
    let lastRenderTime = 0;
    const targetFps = 24;
    const interval = 1000 / targetFps;

    const animate = (now: number) => {
      animationFrameId = requestAnimationFrame(animate);

      if (now - lastRenderTime < interval) return;
      lastRenderTime = now;

      const elapsedTime = clock.getElapsedTime();

      // Rotate particle cloud gently
      particles.rotation.y = elapsedTime * 0.04;

      // Animate floating particles up (embers rising effect)
      const posArr = geometry.attributes.position.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        posArr[i * 3 + 1] += 0.04;
        if (posArr[i * 3 + 1] > 40) {
          posArr[i * 3 + 1] = -40;
        }
      }
      geometry.attributes.position.needsUpdate = true;

      renderer.render(scene, camera);
    };

    requestAnimationFrame(animate);

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
      geometry.dispose();
      material.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-80"
    />
  );
};
