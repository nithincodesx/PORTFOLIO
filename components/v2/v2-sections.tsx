"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

import { Check, Copy, Plus } from "lucide-react";

import { MagneticButton } from "@/components/motion/magnetic-button";
import { TiltCard } from "@/components/motion/tilt-card";
import type { GalleryImage } from "@/components/3d/project-gallery";
import type { SocialItem } from "@/lib/cms/types";

/* ─────────────────────────────────────────────────────────────────────────────
   Portfolio v2.0 sections — StatsBar, FeaturedSpotlight, ProcessSection,
   CtaSection, RichFooter. Editorial black + amber (#F5A623) system, matching
   portfolio-3d.tsx. Motion: framer-motion whileInView reveals with a shared
   fade/slide/blur variant system; pin + scrub on the process section.
───────────────────────────────────────────────────────────────────────────── */

export const reveal = {
  hidden: { opacity: 0, y: 36, filter: "blur(6px)" },
  in: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.85, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] as const },
  }),
};

const V2_CSS = `
  .v2-section { padding: 6rem 4rem; position: relative; }
  .v2-label { font-family: 'JetBrains Mono', monospace; font-size: 0.7rem; font-weight: 500; letter-spacing: 0.2em; text-transform: uppercase; color: var(--amber); }
  .v2-big-num { font-family: 'Syne', sans-serif; font-size: clamp(3rem, 7vw, 6rem); font-weight: 800; letter-spacing: -0.04em; color: rgba(255,255,255,0.36); line-height: 1; }
  .v2-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 3rem; position: relative; z-index: 1; }
  .parallax-word { position: absolute; font-family: 'Syne', sans-serif; font-weight: 800; text-transform: uppercase; letter-spacing: -0.02em; color: transparent; -webkit-text-stroke: 1px rgba(255,255,255,0.07); pointer-events: none; user-select: none; white-space: nowrap; z-index: 0; line-height: 1; }

  /* Stats bar */
  .stats-bar { display: grid; grid-template-columns: repeat(4, 1fr); border: 1px solid var(--border); background: rgba(20,20,20,0.6); }
  .stat-cell { padding: 2rem 1.75rem; border-left: 1px solid var(--border); transition: background 0.35s ease, transform 0.35s var(--ease-expo); }
  .stat-cell:first-child { border-left: 0; }
  .stat-cell:hover { background: var(--surface); transform: translateY(-4px); }
  .stat-value { font-family: 'Syne', sans-serif; font-size: clamp(2rem, 4vw, 3.25rem); font-weight: 800; letter-spacing: -0.03em; color: var(--white); line-height: 1; }
  .stat-value .stat-suffix { color: var(--amber); }
  .stat-name { font-family: 'JetBrains Mono', monospace; font-size: 0.62rem; letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted); margin-top: 0.6rem; }

  /* Spotlight */
  .spot-grid { display: grid; grid-template-columns: 1.05fr 1fr; gap: clamp(2rem, 5vw, 5rem); align-items: center; position: relative; z-index: 1; }
  .spot-figure { border: 1px solid rgba(245,166,35,0.4); background: #0a0a0c; box-shadow: 1rem 1rem 0 rgba(245,166,35,0.07); overflow: hidden; }
  .spot-figure img { display: block; width: 100%; height: auto; }
  .spot-badge { display: inline-flex; align-items: center; gap: 0.5rem; font-family: 'JetBrains Mono', monospace; font-size: 0.62rem; letter-spacing: 0.18em; text-transform: uppercase; color: var(--amber); border: 1px solid rgba(245,166,35,0.45); padding: 0.45rem 0.8rem; margin-bottom: 1.5rem; }
  .spot-title { font-family: 'Syne', sans-serif; font-size: clamp(2.2rem, 4.5vw, 3.75rem); font-weight: 800; letter-spacing: -0.03em; line-height: 1.02; margin-bottom: 1.25rem; }
  .spot-desc { color: var(--muted); font-size: 1.02rem; line-height: 1.75; max-width: 46ch; margin-bottom: 1.75rem; }
  .spot-chips { display: flex; gap: 0.6rem; flex-wrap: wrap; margin-bottom: 2.25rem; }
  .spot-chip { font-family: 'JetBrains Mono', monospace; font-size: 0.62rem; letter-spacing: 0.12em; text-transform: uppercase; color: var(--white); border: 1px solid var(--border); padding: 0.5rem 0.75rem; }
  .spot-chip b { color: var(--amber); font-weight: 500; }
  .spot-actions { display: flex; gap: 1rem; flex-wrap: wrap; }

  /* Process (pin + scrub on desktop) */
  .process-pin { position: relative; }
  .process-sticky { position: relative; }
  .process-progress { height: 2px; background: rgba(255,255,255,0.1); margin-bottom: 2.5rem; overflow: hidden; }
  .process-progress-fill { height: 100%; background: var(--amber); transform-origin: left; }
  .process-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1rem; position: relative; z-index: 1; }
  .process-card { border: 1px solid var(--border); padding: 2rem 1.5rem; background: rgba(12,12,12,0.72); transition: border-color 0.3s ease, background 0.3s ease, transform 0.4s var(--ease-expo); height: 100%; }
  .process-card:hover { border-color: var(--amber); background: var(--surface); transform: translateY(-6px); }
  .process-step { font-family: 'JetBrains Mono', monospace; font-size: 0.65rem; letter-spacing: 0.2em; color: var(--amber); text-transform: uppercase; }
  .process-name { font-family: 'Syne', sans-serif; font-size: 1.45rem; font-weight: 700; letter-spacing: -0.02em; margin: 1rem 0 0.75rem; }
  .process-desc { color: var(--muted); font-size: 0.9rem; line-height: 1.7; }

  /* CTA */
  .cta-section { text-align: left; overflow: hidden; }
  .cta-headline { font-family: 'Syne', sans-serif; font-weight: 800; letter-spacing: -0.04em; line-height: 0.95; font-size: clamp(2.75rem, 7.5vw, 6.5rem); text-transform: uppercase; margin-bottom: 1.5rem; position: relative; z-index: 1; }
  .cta-headline em { font-style: italic; color: var(--amber); }
  .cta-sub { color: var(--muted); font-size: 1.05rem; line-height: 1.7; max-width: 52ch; margin-bottom: 2.5rem; position: relative; z-index: 1; }
  .cta-actions { display: flex; gap: 1rem; flex-wrap: wrap; position: relative; z-index: 1; }
  .cta-email { display: inline-block; font-family: 'Syne', sans-serif; font-weight: 700; font-size: clamp(1.15rem, 2.6vw, 1.9rem); letter-spacing: -0.01em; color: var(--white); text-decoration: none; border-bottom: 1px solid rgba(245,166,35,0.45); padding-bottom: 0.35rem; margin-bottom: 2.5rem; position: relative; z-index: 1; transition: color 0.3s ease, border-color 0.3s ease; }
  .cta-email:hover { color: var(--amber); border-color: var(--amber); }
  .cta-socials { display: flex; gap: 2rem; flex-wrap: wrap; border-top: 1px solid var(--border); padding-top: 2rem; margin-top: 3.5rem; position: relative; z-index: 1; }
  .cta-social-link { display: inline-flex; align-items: center; gap: 0.35rem; color: var(--muted); text-decoration: none; font-size: 0.92rem; transition: color 0.3s ease, transform 0.3s ease; }
  .cta-social-link:hover { color: var(--white); transform: translateY(-2px); }

  /* Rich footer */
  .rich-footer { border-top: 1px solid var(--border); padding: 4rem 4rem 2rem; position: relative; }
  .footer-grid { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1fr; gap: 2.5rem; margin-bottom: 3.5rem; }
  .footer-brand-logo { font-family: 'Syne', sans-serif; font-weight: 800; font-size: 2rem; letter-spacing: -0.03em; color: var(--white); text-decoration: none; }
  .footer-brand-text { color: var(--muted); font-size: 0.88rem; line-height: 1.7; max-width: 30ch; margin-top: 1rem; }
  .footer-col-title { font-family: 'JetBrains Mono', monospace; font-size: 0.65rem; letter-spacing: 0.2em; text-transform: uppercase; color: var(--amber); margin-bottom: 1.25rem; }
  .footer-col { display: flex; flex-direction: column; gap: 0.8rem; }
  .footer-link { color: var(--muted); text-decoration: none; font-size: 0.9rem; transition: color 0.3s ease, transform 0.3s ease; display: inline-block; width: fit-content; }
  .footer-link:hover { color: var(--white); transform: translateX(4px); }
  .footer-bottom { display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; border-top: 1px solid var(--border); padding-top: 1.75rem; }
  .footer-meta { font-family: 'JetBrains Mono', monospace; font-size: 0.62rem; letter-spacing: 0.1em; color: rgba(255,255,255,0.5); }
  .back-to-top { display: inline-flex; align-items: center; gap: 0.5rem; font-family: 'JetBrains Mono', monospace; font-size: 0.65rem; letter-spacing: 0.15em; text-transform: uppercase; color: var(--white); background: transparent; border: 1px solid var(--border); padding: 0.8rem 1.2rem; text-decoration: none; transition: border-color 0.3s ease, color 0.3s ease, transform 0.3s ease; }
  .back-to-top:hover { border-color: var(--amber); color: var(--amber); transform: translateY(-3px); }

  @media (min-width: 901px) {
    .process-pin { height: 260vh; }
    .process-sticky { position: sticky; top: 0; min-height: 100vh; display: flex; flex-direction: column; justify-content: center; }
  }
  @media (max-width: 900px) {
    .v2-section { padding: 4rem 1.5rem; }
    .stats-bar { grid-template-columns: 1fr 1fr; }
    .stat-cell { border-top: 1px solid var(--border); }
    .stat-cell:nth-child(-n+2) { border-top: 0; }
    .stat-cell:nth-child(odd) { border-left: 0; }
    .spot-grid { grid-template-columns: 1fr; }
    .process-grid { grid-template-columns: 1fr; }
    .footer-grid { grid-template-columns: 1fr 1fr; }
    .rich-footer { padding: 3rem 1.5rem 1.5rem; }
    .parallax-word { display: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    .stat-cell:hover, .process-card:hover, .footer-link:hover, .back-to-top:hover { transform: none; }
  }

  /* v3.0 — Highlights */
  @property --hl-angle { syntax: "<angle>"; initial-value: 0deg; inherits: false; }
  .hl-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 1.25rem; position: relative; z-index: 1; }
  .hl-card { position: relative; padding: 1.9rem 1.6rem; border-radius: 0.9rem; border: 1px solid transparent; background: linear-gradient(#141414, #141414) padding-box, conic-gradient(from var(--hl-angle), rgba(245,166,35,0.55), rgba(255,255,255,0.08) 30%, rgba(245,166,35,0.12) 55%, rgba(245,166,35,0.55)) border-box; transition: transform 0.35s var(--ease-expo), box-shadow 0.35s ease; }
  .hl-card:hover { animation: hl-spin 3.5s linear infinite; transform: translateY(-5px); box-shadow: 0 16px 44px rgba(245,166,35,0.13), 0 4px 18px rgba(0,0,0,0.5); }
  @keyframes hl-spin { to { --hl-angle: 360deg; } }
  .hl-value { font-family: 'Syne', sans-serif; font-size: clamp(1.9rem, 3.4vw, 2.7rem); font-weight: 800; letter-spacing: -0.03em; color: var(--amber); line-height: 1; margin-bottom: 0.9rem; }
  .hl-title { font-family: 'JetBrains Mono', monospace; font-size: 0.66rem; letter-spacing: 0.18em; text-transform: uppercase; color: var(--white); margin-bottom: 0.55rem; }
  .hl-desc { color: var(--muted); font-size: 0.92rem; line-height: 1.65; }

  /* v3.0 — Now card (About) */
  .now-card { margin-top: 2.75rem; border: 1px solid var(--border); background: rgba(20,20,20,0.6); padding: 1.6rem 1.9rem; position: relative; z-index: 1; }
  .now-head { display: flex; align-items: center; gap: 0.6rem; font-family: 'JetBrains Mono', monospace; font-size: 0.66rem; letter-spacing: 0.22em; text-transform: uppercase; color: var(--amber); margin-bottom: 1.1rem; }
  .now-dot { width: 8px; height: 8px; border-radius: 999px; background: var(--amber); box-shadow: 0 0 0 0 rgba(245,166,35,0.5); animation: now-pulse 2.2s ease-out infinite; }
  @keyframes now-pulse { 0% { box-shadow: 0 0 0 0 rgba(245,166,35,0.45); } 70% { box-shadow: 0 0 0 9px rgba(245,166,35,0); } 100% { box-shadow: 0 0 0 0 rgba(245,166,35,0); } }
  .now-lines { display: flex; flex-wrap: wrap; gap: 0.6rem 2.2rem; }
  .now-line { display: inline-flex; align-items: center; gap: 0.55rem; color: var(--white); font-size: 0.95rem; }
  .now-line::before { content: ""; width: 5px; height: 5px; border-radius: 999px; background: var(--amber); flex: none; }

  /* v3.0 — FAQ accordion */
  .faq-list { border-top: 1px solid var(--border); position: relative; z-index: 1; }
  .faq-item { border-bottom: 1px solid var(--border); }
  .faq-q { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; background: none; border: 0; cursor: pointer; text-align: left; padding: 1.5rem 0.25rem; color: var(--white); font-family: 'Syne', sans-serif; font-weight: 700; font-size: clamp(1.05rem, 2vw, 1.35rem); letter-spacing: -0.01em; transition: color 0.3s ease; }
  .faq-q:hover { color: var(--amber); }
  .faq-icon { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border: 1px solid var(--border); border-radius: 999px; color: var(--amber); transition: transform 0.45s var(--ease-expo), border-color 0.3s ease; }
  .faq-item[data-open="true"] .faq-icon { transform: rotate(45deg); border-color: var(--amber); }
  .faq-a-wrap { overflow: hidden; }
  .faq-a { color: var(--muted); font-size: 1rem; line-height: 1.75; max-width: 62ch; padding: 0 0.25rem 1.6rem; }

  /* v3.0 — copy email + footer watermark */
  .copy-email-btn { display: inline-flex; align-items: center; gap: 0.55rem; cursor: pointer; font-family: 'JetBrains Mono', monospace; }
  .footer-watermark { font-family: 'Syne', sans-serif; font-weight: 800; font-size: clamp(4rem, 15.5vw, 13rem); line-height: 0.82; letter-spacing: -0.02em; text-align: center; color: transparent; -webkit-text-stroke: 1px rgba(255,255,255,0.09); user-select: none; pointer-events: none; margin-top: 3.5rem; overflow: hidden; }
  @media (max-width: 900px) {
    .hl-grid { grid-template-columns: 1fr 1fr; }
  }
  @media (max-width: 560px) {
    .hl-grid { grid-template-columns: 1fr; }
  }
  @media (prefers-reduced-motion: reduce) {
    .hl-card:hover { animation: none; }
    .now-dot { animation: none; }
    .faq-icon { transition: none; }
  }
`;

function V2Styles() {
  return <style>{V2_CSS}</style>;
}

/* ── Parallax background word (scroll-speed depth layer) ─────────────────── */
export function ParallaxWord({ text, top, speed = 120, fontSize = "11rem" }: { text: string; top: string; speed?: number; fontSize?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rawX = useTransform(scrollYProgress, [0, 1], [speed, -speed]);
  const x = useSpring(rawX, { stiffness: 60, damping: 20 });
  return (
    <motion.span ref={ref} className="parallax-word" style={{ x, top, fontSize }} aria-hidden="true">
      {text}
    </motion.span>
  );
}

/* ── Animated count-up number ────────────────────────────────────────────── */
function CountUp({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  useEffect(() => {
    if (!inView || !ref.current) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      ref.current.textContent = String(value);
      return;
    }
    const controls = animate(0, value, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = String(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [inView, value]);
  return (
    <span>
      <span ref={ref}>0</span>
      {suffix && <span className="stat-suffix">{suffix}</span>}
    </span>
  );
}

const STATS: { value: number; suffix?: string; label: string }[] = [
  { value: 9, label: "Projects shipped" },
  { value: 423, label: "Tools indexed — AgentStack" },
  { value: 102, label: "Tests passing — Verified RAG" },
  { value: 7, label: "AI agents built across projects" },
];

export function StatsBar() {
  return (
    <>
      <V2Styles />
      <div className="stats-bar" role="list" aria-label="Portfolio highlights">
        {STATS.map((stat, i) => (
          <motion.div
            key={stat.label}
            className="stat-cell"
            role="listitem"
            variants={reveal}
            custom={i}
            initial="hidden"
            whileInView="in"
            viewport={{ once: true, margin: "-40px" }}
          >
            <p className="stat-value">
              <CountUp value={stat.value} suffix={stat.suffix} />
            </p>
            <p className="stat-name">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    </>
  );
}

/* ── Featured project spotlight — AgentStack ─────────────────────────────── */
export function FeaturedSpotlight({ image }: { image?: GalleryImage }) {
  return (
    <section id="spotlight" className="v2-section ed-container" style={{ overflow: "hidden" }}>
      <V2Styles />
      <ParallaxWord text="Featured" top="1.5rem" speed={90} />
      <div className="v2-head">
        <motion.div variants={reveal} initial="hidden" whileInView="in" viewport={{ once: true, margin: "-60px" }}>
          <p className="v2-label">— Featured Project</p>
          <p className="v2-big-num">03</p>
        </motion.div>
      </div>
      <div className="spot-grid">
        <motion.div variants={reveal} custom={1} initial="hidden" whileInView="in" viewport={{ once: true, margin: "-60px" }}>
          <span className="spot-badge">Flagship · Live · v3.0.1</span>
          <h3 className="spot-title">AgentStack</h3>
          <p className="spot-desc">
            The trusted index for agent tooling: every MCP server and Agent Skill in one directory —
            tested, scored, and installable in one click. Includes a Stack Builder, a Skill Converter,
            and a Security Checker that scores skills with transparent static checks.
          </p>
          <div className="spot-chips">
            <span className="spot-chip"><b>423</b> tools indexed</span>
            <span className="spot-chip"><b>22</b> verified listings</span>
            <span className="spot-chip"><b>57/100</b> avg trust score</span>
          </div>
          <div className="spot-actions">
            <MagneticButton href="https://agent-stack-orpin.vercel.app" target="_blank" rel="noreferrer" className="btn-solid">
              Visit Live Site →
            </MagneticButton>
            <MagneticButton href="https://github.com/nithincodesx/AgentStack" target="_blank" rel="noreferrer" className="btn-ghost">
              GitHub
            </MagneticButton>
          </div>
        </motion.div>
        {image && (
          <motion.div variants={reveal} custom={2} initial="hidden" whileInView="in" viewport={{ once: true, margin: "-60px" }}>
            <TiltCard className="spot-figure" maxTilt={5}>
              <img src={image.src} alt={image.alt} loading="lazy" />
            </TiltCard>
          </motion.div>
        )}
      </div>
    </section>
  );
}

/* ── How I Build — pinned, scroll-scrubbed process ───────────────────────── */
const STEPS = [
  { name: "Discover", desc: "Start from the real problem: who hurts, what workflow breaks, and what a working answer has to do. No building before the problem is sharp." },
  { name: "Prototype", desc: "Smallest end-to-end slice first — real data, real model calls, ugly UI allowed. Prove the idea works before polishing anything." },
  { name: "Verify", desc: "Tests, evals, and claim-checking. The RAG system verifies every answer against its sources; AgentStack scores every listing with static checks." },
  { name: "Ship", desc: "Deploy it live, watch it behave, iterate in public. If it isn't running somewhere real, it isn't finished." },
];

function ProcessCard({ step, index, progress }: { step: (typeof STEPS)[number]; index: number; progress: MotionValue<number> }) {
  const start = index / STEPS.length;
  const end = start + 1 / STEPS.length;
  const opacity = useTransform(progress, [start, end], [0.22, 1]);
  const y = useTransform(progress, [start, end], [26, 0]);
  return (
    <motion.div style={{ opacity, y }}>
      <TiltCard className="process-card" maxTilt={5}>
        <p className="process-step">Step {String(index + 1).padStart(2, "0")}</p>
        <h3 className="process-name">{step.name}</h3>
        <p className="process-desc">{step.desc}</p>
      </TiltCard>
    </motion.div>
  );
}

export function ProcessSection() {
  const pinRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: pinRef, offset: ["start start", "end end"] });
  const progressScale = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });
  return (
    <section id="process" className="ed-container" style={{ position: "relative" }}>
      <V2Styles />
      <div className="process-pin" ref={pinRef}>
        <div className="process-sticky v2-section" style={{ paddingLeft: 0, paddingRight: 0 }}>
          <ParallaxWord text="Process" top="4rem" speed={70} fontSize="9rem" />
          <div className="v2-head" style={{ marginBottom: "2rem" }}>
            <div>
              <p className="v2-label">— How I Build</p>
              <p className="v2-big-num">05</p>
            </div>
          </div>
          <div className="process-progress" aria-hidden="true">
            <motion.div className="process-progress-fill" style={{ scaleX: progressScale }} />
          </div>
          <div className="process-grid">
            {STEPS.map((step, i) => (
              <ProcessCard key={step.name} step={step} index={i} progress={scrollYProgress} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Highlights (v3.0) — factual cards, animated gradient borders ────────── */
export function HighlightsSection({
  label,
  number,
  items,
}: {
  label: string;
  number: string;
  items: { value: string; title: string; desc: string }[];
}) {
  return (
    <section id="highlights" className="v2-section ed-container" style={{ overflow: "hidden" }}>
      <V2Styles />
      <ParallaxWord text="Proof" top="1.5rem" speed={80} />
      <div className="v2-head">
        <motion.div variants={reveal} initial="hidden" whileInView="in" viewport={{ once: true, margin: "-60px" }}>
          <p className="v2-label">{label}</p>
          <p className="v2-big-num">{number}</p>
        </motion.div>
      </div>
      <div className="hl-grid">
        {items.map((item, i) => (
          <motion.div
            key={item.title}
            className="hl-card"
            variants={reveal}
            custom={i}
            initial="hidden"
            whileInView="in"
            viewport={{ once: true, margin: "-40px" }}
          >
            <p className="hl-value">{item.value}</p>
            <p className="hl-title">{item.title}</p>
            <p className="hl-desc">{item.desc}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ── Now card (v3.0) — rendered under About ──────────────────────────────── */
export function NowCard({ title, lines }: { title: string; lines: string[] }) {
  return (
    <motion.div
      className="now-card"
      variants={reveal}
      initial="hidden"
      whileInView="in"
      viewport={{ once: true, margin: "-40px" }}
    >
      <V2Styles />
      <p className="now-head">
        <span className="now-dot" aria-hidden="true" />
        {title}
      </p>
      <div className="now-lines">
        {lines.map((line) => (
          <span key={line} className="now-line">{line}</span>
        ))}
      </div>
    </motion.div>
  );
}

/* ── FAQ (v3.0) — animated accordion ─────────────────────────────────────── */
export function FaqSection({
  label,
  number,
  items,
}: {
  label: string;
  number: string;
  items: { q: string; a: string }[];
}) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section id="faq" className="v2-section ed-container" style={{ overflow: "hidden" }}>
      <V2Styles />
      <ParallaxWord text="FAQ" top="1.5rem" speed={70} />
      <div className="v2-head">
        <motion.div variants={reveal} initial="hidden" whileInView="in" viewport={{ once: true, margin: "-60px" }}>
          <p className="v2-label">{label}</p>
          <p className="v2-big-num">{number}</p>
        </motion.div>
      </div>
      <div className="faq-list">
        {items.map((item, i) => {
          const isOpen = open === i;
          return (
            <div key={item.q} className="faq-item" data-open={isOpen}>
              <button
                type="button"
                className="faq-q"
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <span>{item.q}</span>
                <span className="faq-icon" aria-hidden="true">
                  <Plus size={16} />
                </span>
              </button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={`faq-panel-${i}`}
                    className="faq-a-wrap"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <p className="faq-a">{item.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ── Copy email button (v3.0) — Uiverse-style, 2s "Copied" state ─────────── */
export function CopyEmailButton({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = email;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopied(true);
  };
  return (
    <button type="button" onClick={copy} className="btn-ghost copy-email-btn" aria-live="polite">
      {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
      {copied ? "Copied" : "Copy Email"}
    </button>
  );
}

/* ── CTA / Contact (v2.0 — replaces the old contact section) ─────────────── */
export function CtaSection({
  email,
  resumeUrl,
  socials = [],
  label = "— Let's Talk",
  messageLabel = "Send a Message →",
  cvLabel = "Download CV ↓",
}: {
  email: string;
  resumeUrl: string;
  socials?: SocialItem[];
  label?: string;
  messageLabel?: string;
  cvLabel?: string;
}) {
  return (
    <section id="contact" className="v2-section ed-container cta-section">
      <V2Styles />
      <ParallaxWord text="Build" top="2rem" speed={110} />
      <motion.p className="v2-label" variants={reveal} initial="hidden" whileInView="in" viewport={{ once: true, margin: "-60px" }} style={{ marginBottom: "1.5rem" }}>
        {label}
      </motion.p>
      <motion.h2 className="cta-headline" variants={reveal} custom={1} initial="hidden" whileInView="in" viewport={{ once: true, margin: "-60px" }}>
        Have an idea?<br />Let&apos;s build it <em>intelligent.</em>
      </motion.h2>
      <motion.p className="cta-sub" variants={reveal} custom={2} initial="hidden" whileInView="in" viewport={{ once: true, margin: "-60px" }}>
        I&apos;m a final-year engineering student building production AI products — agents, RAG systems,
        and voice interfaces. Grab my CV, or just say hello.
      </motion.p>
      <motion.a href={`mailto:${email}`} className="cta-email" variants={reveal} custom={3} initial="hidden" whileInView="in" viewport={{ once: true, margin: "-60px" }}>
        {email}
      </motion.a>
      <motion.div className="cta-actions" variants={reveal} custom={4} initial="hidden" whileInView="in" viewport={{ once: true, margin: "-60px" }}>
        <MagneticButton href={`mailto:${email}`} className="btn-solid">
          {messageLabel}
        </MagneticButton>
        <MagneticButton href={resumeUrl} target="_blank" rel="noreferrer" className="btn-ghost">
          {cvLabel}
        </MagneticButton>
        <CopyEmailButton email={email} />
      </motion.div>
      {socials.length > 0 && (
        <motion.div className="cta-socials" variants={reveal} custom={5} initial="hidden" whileInView="in" viewport={{ once: true, margin: "-60px" }}>
          {socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="cta-social-link">
              {s.label}
              <span className="material-symbols-outlined" style={{ fontSize: "0.9rem" }}>arrow_outward</span>
            </a>
          ))}
        </motion.div>
      )}
    </section>
  );
}

/* ── Rich footer ─────────────────────────────────────────────────────────── */
export function RichFooter({
  logo,
  copyright,
  credit,
  socials,
  email,
  resumeUrl,
  nav,
}: {
  logo: string;
  copyright: string;
  credit: string;
  socials: SocialItem[];
  email: string;
  resumeUrl: string;
  nav: { id: string; label: string }[];
}) {
  return (
    <footer className="rich-footer">
      <V2Styles />
      <div className="footer-grid">
        <div>
          <a href="#home" className="footer-brand-logo">{logo}</a>
          <p className="footer-brand-text">
            AI engineer building voice AI, autonomous agents, and reliable RAG systems.
          </p>
        </div>
        <div className="footer-col">
          <p className="footer-col-title">Sitemap</p>
          {nav.map((link) => (
            <a key={link.id} href={`#${link.id}`} className="footer-link">{link.label}</a>
          ))}
        </div>
        <div className="footer-col">
          <p className="footer-col-title">Socials</p>
          {socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="footer-link">{s.label}</a>
          ))}
        </div>
        <div className="footer-col">
          <p className="footer-col-title">Contact</p>
          <a href={`mailto:${email}`} className="footer-link">{email}</a>
          <span className="footer-link">Kerala, India · Washington DC, US</span>
          <a href={resumeUrl} target="_blank" rel="noreferrer" className="footer-link">Download CV ↓</a>
          <a href="#home" className="back-to-top" style={{ marginTop: "0.75rem" }}>Back to top ↑</a>
        </div>
      </div>
      <div className="footer-bottom">
        <p className="footer-meta">{copyright}</p>
        <p className="footer-meta">Built with Next.js · Portfolio v3.0</p>
        <p className="footer-meta">{credit}</p>
      </div>
      <div className="footer-watermark" aria-hidden="true">NITHIN</div>
    </footer>
  );
}
