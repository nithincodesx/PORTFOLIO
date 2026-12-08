"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLenis } from "lenis/react";
import {
  ArrowRight,
  Bot,
  Check,
  Command,
  Copy,
  ExternalLink,
  FileDown,
  Github,
  Mail,
  Package,
  Search,
} from "lucide-react";

/* ─────────────────────────────────────────────────────────────────────────────
   Command Palette (v3.0) — Cmd+K / Ctrl+K overlay in the Un-common/shadcn
   registry style, skinned to the site's black + amber editorial system.
   Actions: jump to any section, download the CV, copy the email, or open
   GitHub / AgentStack / ContextKit. Fully client-side, no extra deps.
───────────────────────────────────────────────────────────────────────────── */

export type PaletteSection = { id: string; label: string };

type Action = {
  id: string;
  label: string;
  hint: string;
  icon: React.ReactNode;
  run: () => void;
};

const PALETTE_CSS = `
  .cmdk-trigger { display: inline-flex; align-items: center; gap: 0.45rem; background: rgba(255,255,255,0.04); border: 1px solid var(--border); color: var(--muted); font-family: 'JetBrains Mono', monospace; font-size: 0.68rem; letter-spacing: 0.08em; padding: 0.5rem 0.8rem; border-radius: 999px; cursor: pointer; transition: color 0.3s ease, border-color 0.3s ease, background 0.3s ease; }
  .cmdk-trigger:hover { color: var(--white); border-color: var(--amber); background: rgba(245,166,35,0.08); }
  .cmdk-backdrop { position: fixed; inset: 0; z-index: 200; background: rgba(5,5,5,0.72); backdrop-filter: blur(6px); display: flex; align-items: flex-start; justify-content: center; padding: 12vh 1.25rem 1.25rem; }
  .cmdk-panel { width: min(620px, 100%); background: #101010; border: 1px solid rgba(245,166,35,0.35); border-radius: 1rem; box-shadow: 0 30px 80px rgba(0,0,0,0.65), 0 0 0 1px rgba(0,0,0,0.6); overflow: hidden; }
  .cmdk-inputrow { display: flex; align-items: center; gap: 0.8rem; padding: 1.05rem 1.25rem; border-bottom: 1px solid var(--border); color: var(--muted); }
  .cmdk-input { flex: 1; background: none; border: 0; outline: none; color: var(--white); font-family: 'Inter', sans-serif; font-size: 1.02rem; }
  .cmdk-input::placeholder { color: rgba(255,255,255,0.35); }
  .cmdk-esc { font-family: 'JetBrains Mono', monospace; font-size: 0.6rem; letter-spacing: 0.1em; color: var(--muted); border: 1px solid var(--border); border-radius: 0.35rem; padding: 0.2rem 0.45rem; }
  .cmdk-list { max-height: min(46vh, 420px); overflow-y: auto; padding: 0.5rem; }
  .cmdk-item { display: flex; align-items: center; gap: 0.85rem; width: 100%; text-align: left; background: none; border: 0; border-radius: 0.6rem; padding: 0.8rem 0.9rem; cursor: pointer; color: var(--white); font-family: 'Inter', sans-serif; font-size: 0.95rem; }
  .cmdk-item[data-active="true"] { background: rgba(245,166,35,0.13); }
  .cmdk-item-icon { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; flex: none; border: 1px solid var(--border); border-radius: 0.5rem; color: var(--amber); }
  .cmdk-item[data-active="true"] .cmdk-item-icon { border-color: rgba(245,166,35,0.5); }
  .cmdk-item-label { flex: 1; }
  .cmdk-item-hint { font-family: 'JetBrains Mono', monospace; font-size: 0.6rem; letter-spacing: 0.12em; text-transform: uppercase; color: var(--muted); }
  .cmdk-empty { padding: 2rem 1rem; text-align: center; color: var(--muted); font-size: 0.92rem; }
  .cmdk-foot { display: flex; gap: 1.25rem; padding: 0.7rem 1.25rem; border-top: 1px solid var(--border); font-family: 'JetBrains Mono', monospace; font-size: 0.6rem; letter-spacing: 0.1em; color: var(--muted); text-transform: uppercase; }
  @media (max-width: 640px) { .cmdk-trigger .cmdk-trigger-text { display: none; } .cmdk-backdrop { padding-top: 8vh; } }
`;

export function CommandPalette({
  email,
  resumeUrl,
  sections,
}: {
  email: string;
  resumeUrl: string;
  sections: PaletteSection[];
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  /* The palette lives inside the ReactLenis root tree. Lenis hijacks wheel
     events page-wide (smoothWheel), which starved this list — so while the
     palette is open we stop Lenis entirely, and the markup also carries
     data-lenis-prevent so wheel events inside the palette are never
     captured by Lenis in the first place (belt and braces). */
  const lenis = useLenis();

  const close = () => setOpen(false);

  const jumpTo = (id: string) => {
    close();
    requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const actions: Action[] = useMemo(() => {
    const list: Action[] = sections.map((s) => ({
      id: `section-${s.id}`,
      label: `Go to ${s.label}`,
      hint: "Section",
      icon: <ArrowRight size={15} />,
      run: () => jumpTo(s.id),
    }));
    list.push(
      {
        id: "download-cv",
        label: "Download CV",
        hint: "PDF",
        icon: <FileDown size={15} />,
        run: () => {
          close();
          window.open(resumeUrl, "_blank", "noreferrer");
        },
      },
      {
        id: "copy-email",
        label: copied ? "Email copied" : "Copy email address",
        hint: email,
        icon: copied ? <Check size={15} /> : <Copy size={15} />,
        run: async () => {
          try {
            await navigator.clipboard.writeText(email);
          } catch {
            /* clipboard unavailable — still close gracefully */
          }
          setCopied(true);
          setTimeout(close, 350);
        },
      },
      {
        id: "email",
        label: "Send an email",
        hint: "Mail",
        icon: <Mail size={15} />,
        run: () => {
          close();
          window.location.href = `mailto:${email}`;
        },
      },
      {
        id: "github",
        label: "Open GitHub — @nithincodesx",
        hint: "External",
        icon: <Github size={15} />,
        run: () => {
          close();
          window.open("https://github.com/nithincodesx", "_blank", "noreferrer");
        },
      },
      {
        id: "agentstack",
        label: "Open AgentStack — live site",
        hint: "External",
        icon: <Bot size={15} />,
        run: () => {
          close();
          window.open("https://agent-stack-orpin.vercel.app", "_blank", "noreferrer");
        },
      },
      {
        id: "contextkit",
        label: "Open ContextKit — live site",
        hint: "External",
        icon: <Package size={15} />,
        run: () => {
          close();
          window.open("https://contextkit-psi.vercel.app/", "_blank", "noreferrer");
        },
      }
    );
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sections, email, resumeUrl, copied]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter((a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q));
  }, [actions, query]);

  /* Global Cmd+K / Ctrl+K toggle */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* Reset + focus when opened; lock body scroll while open and stop Lenis
     so the mouse wheel scrolls the results list, not the page behind. */
  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    setCopied(false);
    const t = setTimeout(() => inputRef.current?.focus(), 40);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();
    return () => {
      clearTimeout(t);
      document.body.style.overflow = prev;
      lenis?.start();
    };
  }, [open, lenis]);

  useEffect(() => setActive(0), [query]);

  /* Keep the active row visible */
  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const onListKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(filtered.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[active]?.run();
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  return (
    <>
      <style>{PALETTE_CSS}</style>
      <button
        type="button"
        className="cmdk-trigger"
        onClick={() => setOpen(true)}
        aria-label="Open command palette"
      >
        <Command size={13} aria-hidden="true" />
        <span className="cmdk-trigger-text">K</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="cmdk-backdrop"
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={close}
          >
            <motion.div
              className="cmdk-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Command palette"
              initial={{ opacity: 0, y: -14, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.99 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              onKeyDown={onListKey}
            >
              <div className="cmdk-inputrow">
                <Search size={17} aria-hidden="true" />
                <input
                  ref={inputRef}
                  className="cmdk-input"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Jump to a section, download the CV, copy email…"
                  aria-label="Search commands"
                />
                <span className="cmdk-esc">ESC</span>
              </div>
              <div className="cmdk-list" ref={listRef} role="listbox" data-lenis-prevent>
                {filtered.length === 0 && <p className="cmdk-empty">No matches — try “work”, “CV”, or “email”.</p>}
                {filtered.map((action, i) => (
                  <button
                    key={action.id}
                    type="button"
                    role="option"
                    aria-selected={i === active}
                    data-index={i}
                    data-active={i === active}
                    className="cmdk-item"
                    onMouseEnter={() => setActive(i)}
                    onClick={action.run}
                  >
                    <span className="cmdk-item-icon">{action.icon}</span>
                    <span className="cmdk-item-label">{action.label}</span>
                    <span className="cmdk-item-hint">{action.hint}</span>
                    {action.hint === "External" && <ExternalLink size={13} aria-hidden="true" />}
                  </button>
                ))}
              </div>
              <div className="cmdk-foot">
                <span>↑↓ Navigate</span>
                <span>↵ Select</span>
                <span>Esc Close</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
