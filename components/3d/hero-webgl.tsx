"use client";

import { useEffect, useRef } from "react";

/**
 * HeroWebGL — lightweight hand-rolled three.js scene behind the hero.
 *
 * Amber particle field + a slowly rotating wireframe icosahedron with a
 * nodes-and-lines network. Loaded lazily via next/dynamic (ssr: false) from
 * portfolio-3d.tsx, so it never blocks LCP or ships to the initial bundle.
 *
 * Performance guardrails:
 *  - DPR capped at 1.5
 *  - rendering pauses when the hero is off-screen (IntersectionObserver)
 *  - fully disabled for prefers-reduced-motion, small screens (< 768px),
 *    touch-only devices without a fine pointer at small widths, and when
 *    WebGL is unavailable — the hero's CSS grid/orbit art remains as fallback
 *  - mouse influence is eased (lerp), scroll fades the scene out
 */
export function HeroWebGL() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion || window.innerWidth < 768) return;

    let disposed = false;
    let cleanup: (() => void) | undefined;

    (async () => {
      const THREE = await import("three");
      if (disposed || !mountRef.current) return;

      let renderer: InstanceType<typeof THREE.WebGLRenderer>;
      try {
        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      } catch {
        return; /* WebGL unavailable → CSS fallback stays */
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(mount.clientWidth, mount.clientHeight);
      renderer.setClearColor(0x000000, 0);
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x0c0c0c, 0.055);
      const camera = new THREE.PerspectiveCamera(55, mount.clientWidth / mount.clientHeight, 0.1, 100);
      camera.position.set(0, 0, 9);

      const AMBER = 0xf5a623;

      /* ── Particle field ─────────────────────────────────────────── */
      const COUNT = 900;
      const positions = new Float32Array(COUNT * 3);
      for (let i = 0; i < COUNT; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 26;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 15;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 10 - 1;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
      const particles = new THREE.Points(
        pGeo,
        new THREE.PointsMaterial({ color: AMBER, size: 0.045, transparent: true, opacity: 0.55, depthWrite: false })
      );
      scene.add(particles);

      /* ── Wireframe core ─────────────────────────────────────────── */
      const core = new THREE.Group();
      const wire = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2.1, 1),
        new THREE.MeshBasicMaterial({ color: AMBER, wireframe: true, transparent: true, opacity: 0.28 })
      );
      core.add(wire);
      const inner = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.15, 0),
        new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.14 })
      );
      core.add(inner);
      core.position.set(3.4, 0.4, 0);
      scene.add(core);

      /* ── Nodes + lines network on the core's vertices ───────────── */
      const verts = (wire.geometry as InstanceType<typeof THREE.IcosahedronGeometry>).getAttribute("position");
      const nodeGeo = new THREE.BufferGeometry();
      const nodePos: number[] = [];
      const seen = new Set<string>();
      for (let i = 0; i < verts.count; i++) {
        const key = `${verts.getX(i).toFixed(2)},${verts.getY(i).toFixed(2)},${verts.getZ(i).toFixed(2)}`;
        if (seen.has(key)) continue;
        seen.add(key);
        nodePos.push(verts.getX(i), verts.getY(i), verts.getZ(i));
      }
      nodeGeo.setAttribute("position", new THREE.Float32BufferAttribute(nodePos, 3));
      const nodes = new THREE.Points(
        nodeGeo,
        new THREE.PointsMaterial({ color: 0xffd27a, size: 0.12, transparent: true, opacity: 0.9, depthWrite: false })
      );
      core.add(nodes);

      /* ── Interaction state ──────────────────────────────────────── */
      let mx = 0, my = 0, tx = 0, ty = 0;
      let visible = true;
      let scrollFade = 1;
      const onMouse = (e: MouseEvent) => {
        tx = (e.clientX / window.innerWidth - 0.5) * 2;
        ty = (e.clientY / window.innerHeight - 0.5) * 2;
      };
      const onScroll = () => {
        scrollFade = Math.max(0, 1 - window.scrollY / (window.innerHeight * 0.9));
      };
      window.addEventListener("mousemove", onMouse, { passive: true });
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();

      const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.02 });
      io.observe(mount);

      const onResize = () => {
        if (!mountRef.current) return;
        camera.aspect = mount.clientWidth / Math.max(1, mount.clientHeight);
        camera.updateProjectionMatrix();
        renderer.setSize(mount.clientWidth, mount.clientHeight);
      };
      window.addEventListener("resize", onResize);

      const clock = new THREE.Clock();
      renderer.setAnimationLoop(() => {
        if (!visible) return;
        const t = clock.getElapsedTime();
        mx += (tx - mx) * 0.04;
        my += (ty - my) * 0.04;
        core.rotation.y = t * 0.12 + mx * 0.35;
        core.rotation.x = Math.sin(t * 0.18) * 0.12 + my * 0.22;
        inner.rotation.y = -t * 0.2;
        particles.rotation.y = t * 0.014 + mx * 0.05;
        particles.position.y = Math.sin(t * 0.3) * 0.15;
        camera.position.x = mx * 0.5;
        camera.position.y = -my * 0.35;
        camera.lookAt(1.2, 0, 0);
        const fade = Math.max(0, Math.min(1, scrollFade));
        (particles.material as InstanceType<typeof THREE.PointsMaterial>).opacity = 0.55 * fade;
        (wire.material as InstanceType<typeof THREE.MeshBasicMaterial>).opacity = 0.28 * fade;
        mount.style.opacity = String(fade);
        renderer.render(scene, camera);
      });

      cleanup = () => {
        renderer.setAnimationLoop(null);
        io.disconnect();
        window.removeEventListener("mousemove", onMouse);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onResize);
        pGeo.dispose();
        nodeGeo.dispose();
        scene.traverse((obj) => {
          const mesh = obj as InstanceType<typeof THREE.Mesh>;
          if (mesh.geometry) mesh.geometry.dispose();
          const mat = (mesh as { material?: { dispose?: () => void } }).material;
          if (mat?.dispose) mat.dispose();
        });
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return <div ref={mountRef} className="hero-webgl" aria-hidden="true" />;
}
