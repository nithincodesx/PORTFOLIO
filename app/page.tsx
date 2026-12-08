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
  { src: "/project-gallery/agentstack.svg", alt: "01 AgentStack" },
  { src: "/project-gallery/01-coraxis.jpg", alt: "02 Coraxis" },
  { src: "/project-gallery/theia.svg", alt: "03 Theia" },
  { src: "/project-gallery/03-verified-hybrid-rag.jpg", alt: "04 Verified Hybrid RAG" },
  { src: "/project-gallery/02-cloudpulse-ai.jpg", alt: "05 CloudPulse-AI" },
  { src: "/project-gallery/05-cozy-coffee.jpg", alt: "06 Cozy Coffee" },
  { src: "/project-gallery/contextkit.svg", alt: "07 ContextKit" },
  { src: "/project-gallery/04-retrovibe-agile-retrospective.jpg", alt: "08 RetroVibe — AI Agile Retrospective Facilitator" },
];

export const metadata: Metadata = {
  title: "Nithin Krishna | AI Engineer",
  description: "AI Engineer building voice AI, autonomous agents, and reliable RAG systems.",
};

export const revalidate = 60;

export default function Home() {
  return (
    <SmoothScroll>
      <EditorialPortfolio galleryImages={GALLERY_MANIFEST} />
    </SmoothScroll>
  );
}
