"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

export type GalleryImage = {
  src: string;
  alt: string;
  /** Clean display name for the wheel (e.g. "AgentStack"). */
  title?: string;
  /** Project link (repo or live site) — the front card links here. */
  url?: string;
};

/* ─────────────────────────────────────────────────────────────────────────────
   Project Gallery v3.1 — "Works Wheel".

   Concept adapted from crafterui's Works Wheel (shadcn registry, open
   source): a portfolio index that opens into a vertical 3D drum — the front
   card sits flat and full-size while its neighbours bow away along an arc
   into hard perspective. Implemented here with this codebase's own
   framer-motion patterns: a tall pinned track, page scroll scrubbing the
   drum's rotation through a spring, plus pointer drag as a secondary driver.

   Fallback (nothing is ever hidden behind the effect): the section
   server-renders — and keeps, on mobile (<768px) and under
   prefers-reduced-motion — a plain vertical list of all images with their
   project names and links. The drum only mounts on desktop after hydration.
───────────────────────────────────────────────────────────────────────────── */

const STEP_DEG = 16; /* angular spacing between cards on the drum */
const RADIUS = 720; /* drum radius, px */
const SCROLL_VH_PER_CARD = 72; /* page scroll allotted to each turn */

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const pad = (n: number) => String(n).padStart(2, "0");

/* ── One drum card ─────────────────────────────────────────────────────────── */
function WheelCard({
  image,
  index,
  total,
  rotation,
  isFront,
}: {
  image: GalleryImage;
  index: number;
  total: number;
  rotation: MotionValue<number>;
  isFront: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = (v: number) => {
      const rel = index - v;
      const angle = -rel * STEP_DEG;
      const scale = 1 - Math.min(Math.abs(rel), 2.5) * 0.045;
      el.style.transform = `rotateX(${angle}deg) translateZ(${RADIUS}px) scale(${scale})`;
      const a = Math.abs(rel);
      el.style.opacity = a > 3.6 ? "0" : String(1 - Math.min(a, 3) * 0.18);
      el.style.zIndex = String(total * 10 - Math.round(a * 10));
      el.style.pointerEvents = a < 0.5 ? "auto" : "none";
    };
    apply(rotation.get());
    return rotation.on("change", apply);
  }, [rotation, index, total]);

  const name = image.title ?? image.alt;

  return (
    <div className="ww-card" ref={ref}>
      <div className="ww-imgwrap">
        <img
          src={image.src}
          alt={image.alt}
          loading={index === 0 ? "eager" : "lazy"}
          draggable={false}
        />
      </div>
      <span className="ww-chip ww-chip-name">{name}</span>
      <span className="ww-chip ww-chip-count">
        {pad(index + 1)} / {pad(total)}
      </span>
      {isFront && image.url && (
        <a
          className="ww-frontlink"
          href={image.url}
          target="_blank"
          rel="noreferrer"
          aria-label={`View project — ${name}`}
        />
      )}
    </div>
  );
}

/* ── The drum (desktop, motion-safe only) ──────────────────────────────────── */
function WorksWheel({ images }: { images: GalleryImage[] }) {
  const total = images.length;
  const trackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.6 });
  const progressCards = useTransform(smooth, [0, 1], [0, total - 1]);

  /* Drag offset, in card units, combined with scroll progress. */
  const drag = useMotionValue(0);
  const rotation = useMotionValue(0);
  useEffect(() => {
    const update = () => rotation.set(clamp(progressCards.get() + drag.get(), 0, total - 1));
    update();
    const off1 = progressCards.on("change", update);
    const off2 = drag.on("change", update);
    return () => {
      off1();
      off2();
    };
  }, [progressCards, drag, rotation, total]);

  const [active, setActive] = useState(0);
  useEffect(() => {
    const update = (v: number) => setActive(clamp(Math.round(v), 0, total - 1));
    update(rotation.get());
    return rotation.on("change", update);
  }, [rotation, total]);

  /* Pointer drag — vertical drag turns the drum; snaps to the nearest card. */
  const dragState = useRef<{ startY: number; startDrag: number } | null>(null);
  const dragDist = useRef(0);
  const [dragging, setDragging] = useState(false);

  const turnTo = (i: number) => {
    animate(drag, clamp(i, 0, total - 1) - progressCards.get(), {
      type: "spring",
      stiffness: 110,
      damping: 22,
    });
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return; /* touch keeps native page scroll */
    (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
    dragState.current = { startY: e.clientY, startDrag: drag.get() };
    dragDist.current = 0;
    setDragging(true);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = dragState.current;
    if (!s) return;
    dragDist.current = Math.max(dragDist.current, Math.abs(e.clientY - s.startY));
    const raw = s.startDrag + (s.startY - e.clientY) / 240;
    drag.set(clamp(raw, -progressCards.get(), total - 1 - progressCards.get()));
  };
  /* A drag that ends on the front card's link must not count as a click. */
  const onClickCapture = (e: React.MouseEvent) => {
    if (dragDist.current > 6) {
      e.preventDefault();
      e.stopPropagation();
    }
    dragDist.current = 0;
  };
  const endDrag = () => {
    if (!dragState.current) return;
    dragState.current = null;
    setDragging(false);
    turnTo(Math.round(rotation.get()));
  };

  const front = images[active];
  const frontName = front?.title ?? front?.alt ?? "";

  return (
    <div
      className="ww-track"
      ref={trackRef}
      style={{ height: `${100 + (total - 1) * SCROLL_VH_PER_CARD}vh` }}
    >
      <div
        className={dragging ? "ww-stage is-dragging" : "ww-stage"}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
      >
        <div className="ww-glow" aria-hidden="true" />
        {images.map((image, i) => (
          <WheelCard
            key={image.src}
            image={image}
            index={i}
            total={total}
            rotation={rotation}
            isFront={i === active}
          />
        ))}

        {/* Index rail — every project, click to turn the drum to it. */}
        <nav className="ww-rail" aria-label="Gallery index">
          {images.map((image, i) => (
            <button
              key={image.src}
              type="button"
              className={i === active ? "ww-rail-item is-active" : "ww-rail-item"}
              onClick={() => turnTo(i)}
              aria-label={`Show ${image.title ?? image.alt}`}
              aria-current={i === active}
            >
              <span className="ww-rail-num">{pad(i + 1)}</span>
              <span className="ww-rail-name">{image.title ?? image.alt}</span>
            </button>
          ))}
        </nav>

        {/* Front project caption */}
        <div className="ww-caption">
          <motion.p
            key={active}
            className="ww-caption-title"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            {frontName}
          </motion.p>
          <p className="ww-caption-meta">
            {pad(active + 1)} — {pad(total)}
            {front?.url && (
              <>
                <span className="ww-caption-dot" aria-hidden="true">·</span>
                <a href={front.url} target="_blank" rel="noreferrer" className="ww-caption-link">
                  View project ↗
                </a>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ── Fallback list (SSR, mobile, reduced motion) ───────────────────────────── */
function GalleryList({ images }: { images: GalleryImage[] }) {
  const total = images.length;
  return (
    <div className="ww-list">
      {images.map((image, i) => (
        <figure className="ww-list-item" key={image.src}>
          <div className="ww-list-imgwrap">
            <img
              src={image.src}
              alt={image.alt}
              loading={i === 0 ? "eager" : "lazy"}
              draggable={false}
            />
          </div>
          <figcaption className="ww-list-bar">
            <span className="ww-chip ww-chip-count-static">
              {pad(i + 1)} / {pad(total)}
            </span>
            <span className="ww-list-title">{image.title ?? image.alt}</span>
            {image.url && (
              <a href={image.url} target="_blank" rel="noreferrer" className="ww-list-link">
                View project ↗
              </a>
            )}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

/* ── Section ───────────────────────────────────────────────────────────────── */
export function ProjectGallery({
  images,
  label = "— Project Gallery",
  title = "Project Gallery",
  hint = "Scroll to stack ↓",
}: {
  images: GalleryImage[];
  label?: string;
  title?: string;
  hint?: string;
}) {
  /* "list" is the server-rendered default; the drum replaces it after
     hydration only on desktop viewports without reduced-motion. */
  const [wheel, setWheel] = useState(false);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const motionSafe = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const update = () => setWheel(desktop.matches && motionSafe.matches);
    update();
    desktop.addEventListener("change", update);
    motionSafe.addEventListener("change", update);
    return () => {
      desktop.removeEventListener("change", update);
      motionSafe.removeEventListener("change", update);
    };
  }, []);

  if (images.length === 0) return null;
  return (
    <section id="gallery" className="pg-section">
      <style>{`
        .pg-section { position: relative; padding: 4rem 0 2rem; }
        .pg-head { text-align: center; margin-bottom: 1rem; }
        .pg-label { font-family: 'JetBrains Mono', monospace; font-size: 0.65rem; letter-spacing: 0.25em; text-transform: uppercase; color: var(--muted); }
        .pg-hint { display: flex; justify-content: center; align-items: center; gap: 0.6rem; font-family: 'JetBrains Mono', monospace; font-size: 0.6rem; letter-spacing: 0.25em; text-transform: uppercase; color: var(--muted); margin: 0.75rem 0 0; }

        /* Works Wheel — drum */
        .ww-track { position: relative; }
        .ww-stage { position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden; perspective: 1400px; display: flex; align-items: center; justify-content: center; cursor: grab; touch-action: pan-y; }
        .ww-stage.is-dragging { cursor: grabbing; }
        .ww-glow { position: absolute; left: 50%; top: 50%; width: min(900px, 90vw); height: min(900px, 90vw); transform: translate(-50%, -50%); background: radial-gradient(circle, rgba(245,166,35,0.10) 0%, rgba(245,166,35,0.03) 42%, transparent 68%); pointer-events: none; }
        .ww-card { position: absolute; left: 50%; top: 50%; translate: -50% -50%; width: min(1020px, calc(100vw - 3rem), 96vh); aspect-ratio: 16 / 10; border-radius: 1.5rem; background: #101013; padding: 10px; border: 1px solid rgba(255,255,255,0.10); box-shadow: inset 0 1px 0 rgba(255,255,255,0.14), inset 0 -1px 0 rgba(0,0,0,0.65), 0 18px 50px rgba(0,0,0,0.45); will-change: transform, opacity; user-select: none; }
        .ww-card::before { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; padding: 1px; background: linear-gradient(135deg, rgba(255,255,255,0.28), rgba(255,255,255,0.05) 28%, rgba(0,0,0,0.5) 55%, rgba(255,255,255,0.10) 78%, rgba(255,255,255,0.22)); -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0); -webkit-mask-composite: xor; mask-composite: exclude; opacity: 0.85; }
        .ww-imgwrap { position: absolute; inset: 10px; border-radius: calc(1.5rem - 10px); overflow: hidden; background: #0a0a0c; }
        .ww-imgwrap img { width: 100%; height: 100%; object-fit: contain; display: block; user-select: none; pointer-events: none; }
        .ww-chip { position: absolute; font-family: 'JetBrains Mono', monospace; font-size: 0.62rem; letter-spacing: 0.15em; color: var(--white); background: rgba(12,12,12,0.92); border: 1px solid rgba(255,255,255,0.22); padding: 0.35rem 0.7rem; border-radius: 999px; z-index: 2; }
        .ww-chip-name { left: 1.25rem; top: 1.25rem; text-transform: uppercase; }
        .ww-chip-count { left: 1.25rem; bottom: 1.25rem; }
        .ww-frontlink { position: absolute; inset: 0; z-index: 3; border-radius: inherit; }
        .ww-rail { position: absolute; right: 2rem; top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; gap: 0.35rem; z-index: 5; }
        .ww-rail-item { display: flex; align-items: baseline; gap: 0.6rem; background: none; border: 0; padding: 0.3rem 0.2rem; cursor: pointer; text-align: left; color: var(--muted); font-family: 'JetBrains Mono', monospace; transition: color 0.3s ease, transform 0.3s ease; }
        .ww-rail-item:hover { color: var(--white); transform: translateX(-3px); }
        .ww-rail-item.is-active { color: var(--amber); }
        .ww-rail-num { font-size: 0.6rem; letter-spacing: 0.12em; }
        .ww-rail-name { font-size: 0.68rem; letter-spacing: 0.14em; text-transform: uppercase; }
        @media (max-width: 1240px) { .ww-rail-name { display: none; } }
        @media (max-width: 900px) { .ww-rail { display: none; } }
        .ww-caption { position: absolute; left: 50%; bottom: 3.5vh; transform: translateX(-50%); text-align: center; z-index: 5; pointer-events: none; }
        .ww-caption-title { font-family: 'Syne', sans-serif; font-weight: 800; font-size: clamp(1.35rem, 2.6vw, 2.1rem); letter-spacing: -0.02em; color: var(--white); line-height: 1.1; }
        .ww-caption-meta { font-family: 'JetBrains Mono', monospace; font-size: 0.62rem; letter-spacing: 0.18em; color: var(--muted); margin-top: 0.45rem; text-transform: uppercase; }
        .ww-caption-dot { margin: 0 0.6rem; color: rgba(255,255,255,0.35); }
        .ww-caption-link { color: var(--amber); text-decoration: none; pointer-events: auto; }
        .ww-caption-link:hover { text-decoration: underline; }

        /* Fallback list */
        .ww-list { display: flex; flex-direction: column; align-items: center; gap: 3.5rem; padding: 2rem 1.25rem 3rem; }
        .ww-list-item { width: min(1020px, 100%); margin: 0; border-radius: 1.5rem; background: #101013; padding: 10px; border: 1px solid rgba(255,255,255,0.10); box-shadow: inset 0 1px 0 rgba(255,255,255,0.14), 0 18px 50px rgba(0,0,0,0.45); }
        .ww-list-imgwrap { border-radius: calc(1.5rem - 10px); overflow: hidden; background: #0a0a0c; }
        .ww-list-imgwrap img { width: 100%; height: auto; display: block; user-select: none; }
        .ww-list-bar { display: flex; align-items: center; gap: 1rem; flex-wrap: wrap; padding: 0.9rem 0.35rem 0.3rem; }
        .ww-chip-count-static { position: static; }
        .ww-list-title { font-family: 'Syne', sans-serif; font-weight: 700; font-size: 1.05rem; color: var(--white); flex: 1; }
        .ww-list-link { font-family: 'JetBrains Mono', monospace; font-size: 0.65rem; letter-spacing: 0.14em; text-transform: uppercase; color: var(--amber); text-decoration: none; }
        .ww-list-link:hover { text-decoration: underline; }
        @media (max-width: 640px) { .ww-list { gap: 2.25rem; padding-top: 1rem; } .ww-list-item { border-radius: 1.1rem; padding: 8px; } }
      `}</style>
      <div className="pg-head scroll-fade">
        <p className="section-label" style={{ textAlign: "center" }}>{label}</p>
        <p className="pg-label">{title}</p>
        <p className="pg-hint">{hint}</p>
      </div>
      {wheel ? <WorksWheel images={images} /> : <GalleryList images={images} />}
    </section>
  );
}
