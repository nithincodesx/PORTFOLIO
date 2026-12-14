import type { Metadata } from "next";
import type { ReactNode } from "react";
import { MusicPlayer } from "@/components/music-player";
import { ScrollProgress } from "@/components/scroll-progress";
import { SiteConfigProvider } from "@/components/cms/site-config-provider";
import { DEFAULT_SITE_CONFIG } from "@/lib/cms/defaults";
import { getSiteConfigServer, mergeSiteConfig } from "@/lib/cms/load";
import "./globals.css";

const SITE_URL = "https://nithinkrishna.vercel.app";
const SEO_TITLE = "Nithinkrishna TD (Nithinkrishna T D) — AI Engineer | Portfolio";
const SEO_DESCRIPTION =
  "Portfolio of Nithinkrishna T D (Nithinkrishna TD) — AI engineer from Kerala, India building LLM apps, RAG pipelines, multi-agent systems and voice AI. Creator of AgentStack, Coraxis and Theia.";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? SITE_URL),
  title: SEO_TITLE,
  description: SEO_DESCRIPTION,
  keywords: [
    "Nithinkrishna",
    "Nithinkrishna TD",
    "Nithinkrishna T D",
    "Nithin Krishna",
    "Nithin",
    "nithincodesx",
    "AI Engineer Kerala",
    "AI Engineer",
    "LLM",
    "RAG",
    "AI agents",
    "voice AI",
    "Machine Learning",
    "Next.js",
  ],
  authors: [{ name: "Nithinkrishna T D", url: SITE_URL }],
  creator: "Nithinkrishna T D",
  publisher: "Nithinkrishna T D",
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "TjjaEvprJEHo8fPchPp_G1qwP60j152NOE5pn619MeA",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: "Nithinkrishna T D — AI Engineer",
    description: SEO_DESCRIPTION,
    type: "profile",
    url: "/",
    siteName: "Nithinkrishna T D",
    locale: "en_IN",
    images: [
      {
        url: "/opengraph-image.svg",
        width: 1200,
        height: 630,
        alt: "Nithinkrishna T D — AI Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nithinkrishna T D — AI Engineer",
    description: SEO_DESCRIPTION,
    images: ["/opengraph-image.svg"],
  },
};

/* ── Structured data (schema.org JSON-LD) ───────────────────────────────────
   Tells Google/Bing exactly who this site is about, under every name variant
   people search: Nithinkrishna, Nithinkrishna TD, Nithinkrishna T D, Nithin.
   sameAs links tie the portfolio to his GitHub/LinkedIn/Instagram profiles
   so search engines resolve them all to the same person. */
const personSchema = {
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: "Nithinkrishna T D",
  alternateName: [
    "Nithinkrishna TD",
    "Nithinkrishna",
    "Nithin Krishna",
    "Nithin",
    "nithincodesx",
  ],
  url: SITE_URL,
  jobTitle: "AI Engineer",
  description:
    "Nithinkrishna T D is an AI engineer from Kerala, India building LLM applications, RAG pipelines, multi-agent systems and voice AI. Creator of AgentStack, Coraxis and Theia.",
  email: "codesnithin@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressRegion: "Kerala",
    addressCountry: "IN",
  },
  sameAs: [
    "https://github.com/nithincodesx",
    "https://linkedin.com/in/nithincodes",
    "https://instagram.com/nithincodez",
    "https://www.sideprojectors.com/user/profile/296813",
  ],
  knowsAbout: [
    "LLM applications",
    "RAG",
    "AI agents",
    "voice AI",
    "multi-agent systems",
  ],
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    personSchema,
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Nithinkrishna T D",
      alternateName: "Nithinkrishna TD Portfolio",
      url: SITE_URL,
      inLanguage: "en",
      author: { "@id": `${SITE_URL}/#person` },
      publisher: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/#profilepage`,
      url: SITE_URL,
      name: SEO_TITLE,
      description: SEO_DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: { "@id": `${SITE_URL}/#person` },
    },
    {
      "@type": "FAQPage",
      "@id": `${SITE_URL}/#faq`,
      mainEntity: DEFAULT_SITE_CONFIG.faq.items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  ],
};

export default async function RootLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  /* Server-side CMS read (ISR, cached 60s): the rendered HTML already
     contains the Firestore content, so the public site is genuinely driven
     by the control panel even if the browser-side fetch fails. Falls back to
     the shipped defaults whenever Firebase/Firestore is unavailable. */
  const stored = await getSiteConfigServer();
  const initialConfig = mergeSiteConfig(DEFAULT_SITE_CONFIG, stored);

  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=Inter:wght@300;400;500&family=JetBrains+Mono:wght@400;500&family=Noto+Sans+Malayalam:wght@400;600;700&family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="noise font-sans antialiased">
        <SiteConfigProvider
          initialConfig={initialConfig}
          initialSource={stored ? "firestore" : "defaults"}
        >
          <ScrollProgress />
          {children}
          <MusicPlayer />
        </SiteConfigProvider>
      </body>
    </html>
  );
}
