"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";

import type { SkillItem } from "@/lib/cms/types";

/**
 * SkillsHStrip — pinned horizontal-scroll strip for the skills area.
 * Desktop only (≥ 901px, fine pointer, motion allowed): the section pins
 * and the skill groups translate X as you scroll vertically. Everywhere
 * else it renders nothing and the normal skills grid (in portfolio-3d)
 * takes over via the .skills-hstrip / .skills-grid-fallback CSS switch.
 */
export function SkillsHStrip({ items }: { items: SkillItem[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 901px)");
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(mq.matches && !rm.matches);
    update();
    mq.addEventListener("change", update);
    rm.addEventListener("change", update);
    return () => {
      mq.removeEventListener("change", update);
      rm.removeEventListener("change", update);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const measure = () => {
      if (!trackRef.current) return;
      setDistance(Math.max(0, trackRef.current.scrollWidth - window.innerWidth + 128));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [enabled, items]);

  const { scrollYProgress } = useScroll({ target: wrapRef, offset: ["start start", "end end"] });
  const rawX = useTransform(scrollYProgress, [0, 1], [0, -distance]);
  const x = useSpring(rawX, { stiffness: 90, damping: 26, mass: 0.4 });

  if (!enabled) return null;

  const groups = new Map<string, SkillItem[]>();
  for (const item of items) {
    const group = item.group ?? "Skills";
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group)!.push(item);
  }

  return (
    <div ref={wrapRef} className="skills-hstrip" style={{ height: "240vh", position: "relative" }}>
      <style>{`
        .skills-hstrip-sticky { position: sticky; top: 0; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; overflow: hidden; }
        .skills-htrack { display: flex; gap: 1rem; width: max-content; padding-right: 4rem; will-change: transform; }
        .skills-hgroup { border: 1px solid var(--border); background: rgba(12,12,12,0.72); padding: 2.25rem; min-width: min(30rem, 80vw); }
        .skills-hgroup-title { font-family: 'JetBrains Mono', monospace; font-size: 0.65rem; letter-spacing: 0.2em; text-transform: uppercase; color: var(--amber); margin-bottom: 1.5rem; }
        .skills-hchips { display: flex; flex-wrap: wrap; gap: 0.6rem; }
        @media (max-width: 900px) { .skills-hstrip { display: none; } }
      `}</style>
      <div className="skills-hstrip-sticky">
        <p className="section-label" style={{ marginBottom: "2rem" }}>— Skills · scroll</p>
        <motion.div ref={trackRef} className="skills-htrack" style={{ x }}>
          {[...groups.entries()].map(([group, groupItems]) => (
            <div key={group} className="skills-hgroup">
              <p className="skills-hgroup-title">{group}</p>
              <div className="skills-hchips">
                {groupItems.map((skill) => (
                  <span key={skill.name} className="skill-chip" style={{ minWidth: 0 }}>
                    <span className="skill-name">{skill.name}</span>
                    <span className="skill-level">{skill.level}</span>
                  </span>
                ))}
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
