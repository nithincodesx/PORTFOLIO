"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

/**
 * ScrollProgress v2.0 — amber progress bar plus section indicator dots
 * (right edge, desktop only) with active-state highlighting driven by an
 * IntersectionObserver over the page's <section id> elements.
 */
const SECTIONS = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "spotlight", label: "Featured" },
  { id: "services", label: "Services" },
  { id: "process", label: "Process" },
  { id: "experience", label: "Journey" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
  const [active, setActive] = useState("home");
  const [present, setPresent] = useState<string[]>([]);

  useEffect(() => {
    const found = SECTIONS.filter((s) => document.getElementById(s.id));
    setPresent(found.map((s) => s.id));
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-38% 0px -55% 0px" }
    );
    found.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  return (
    <>
      <motion.div
        style={{ scaleX }}
        className="fixed inset-x-0 top-0 z-[90] h-1 origin-left bg-gradient-to-r from-accent to-accent/40"
      />
      <nav aria-label="Page sections" className="sp-dots">
        <style>{`
          .sp-dots { position: fixed; right: 1.4rem; top: 50%; transform: translateY(-50%); z-index: 80; display: flex; flex-direction: column; gap: 0.85rem; }
          .sp-dot { width: 8px; height: 8px; border-radius: 999px; border: 1px solid rgba(245,166,35,0.65); background: transparent; display: block; transition: background 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease; }
          .sp-dot:hover { transform: scale(1.35); }
          .sp-dot.is-active { background: #F5A623; transform: scale(1.45); box-shadow: 0 0 0 5px rgba(245,166,35,0.15); }
          @media (max-width: 900px) { .sp-dots { display: none; } }
          @media (prefers-reduced-motion: reduce) { .sp-dot { transition: none; } }
        `}</style>
        {SECTIONS.filter((s) => present.includes(s.id)).map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            title={s.label}
            aria-label={s.label}
            aria-current={active === s.id ? "true" : undefined}
            className={active === s.id ? "sp-dot is-active" : "sp-dot"}
          />
        ))}
      </nav>
    </>
  );
}
