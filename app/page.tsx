import type { Metadata } from "next";

import { EditorialPortfolio } from "@/components/3d/portfolio-3d";
import { SmoothScroll } from "@/components/3d/smooth-scroll";
import type { GalleryImage } from "@/components/3d/project-gallery";

/**
 * v2.0 — explicit, ordered gallery manifest.
 *
 * The gallery used to be filesystem-sorted, which silently scrambled the
 * order whenever files were renamed. The order below is deliberate and MUST
 * stay in lockstep with the project list in lib/cms/defaults.ts (the Work
 * section pairs each project row with the gallery image at the same index):
 *
 *   01 AgentStack · 02 Coraxis · 03 Theia · 04 Verified Hybrid RAG ·
 *   05 CloudPulse-AI · 06 Cozy Coffee · 07 ContextKit ·
 *   08 RetroVibe (LAST)
 *
 * Note: agentstack.svg / contextkit.svg / theia.svg are SVG wrappers embedding the real JPEG
 * screenshots as base64 (the GitHub connector used for deploys can only push
 * UTF-8 text). Browsers render them identically to the JPEGs; the original
 * .jpg files live in ~/workspace/portfolio-v2/ if a native git push ever
 * replaces them.
 */
const GALLERY_MANIFEST: GalleryImage[] = [
  { src: "/project-gallery/agentstack.svg", alt: "01 AgentStack", title: "AgentStack", url: "https://github.com/nithincodesx/AgentStack" },
  { src: "/project-gallery/01-coraxis.jpg", alt: "02 Coraxis", title: "Coraxis", url: "https://github.com/nithincodesx/Coraxis" },
  { src: "/project-gallery/theia.svg", alt: "03 Theia", title: "Theia", url: "https://github.com/nithincodesx/Theia" },
  { src: "/project-gallery/03-verified-hybrid-rag.jpg", alt: "04 Verified Hybrid RAG", title: "Verified Hybrid RAG", url: "https://github.com/nithincodesx/Verified-Hybrid-Multi-Agent-RAG-System-v1" },
  { src: "/project-gallery/02-cloudpulse-ai.jpg", alt: "05 CloudPulse-AI", title: "CloudPulse-AI", url: "https://github.com/nithincodesx/CloudPulse-AI" },
  { src: "/project-gallery/05-cozy-coffee.jpg", alt: "06 Cozy Coffee", title: "Cozy Coffee", url: "https://github.com/nithincodesx/Cozy-Coffee-v1" },
  { src: "/project-gallery/contextkit.svg", alt: "07 ContextKit", title: "ContextKit", url: "https://contextkit-psi.vercel.app/" },
  { src: "/project-gallery/04-retrovibe-agile-retrospective.jpg", alt: "08 RetroVibe — AI Agile Retrospective Facilitator", title: "RetroVibe", url: "https://github.com/nithincodesx/AI-Agile-Retrospective-Facilitator" },
];

export const metadata: Metadata = {
  title: "Nithinkrishna TD (Nithinkrishna T D) — AI Engineer | Portfolio",
  description:
    "Portfolio of Nithinkrishna T D (Nithinkrishna TD) — AI engineer from Kerala, India building LLM apps, RAG pipelines, multi-agent systems and voice AI. Creator of AgentStack, Coraxis and Theia.",
};

export const revalidate = 60;

export default function Home() {
  return (
    <SmoothScroll>
      <EditorialPortfolio galleryImages={GALLERY_MANIFEST} />
    </SmoothScroll>
  );
}
