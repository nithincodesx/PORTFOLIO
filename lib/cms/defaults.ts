import type { SiteConfig } from "@/lib/cms/types";

/**
 * Shipped defaults — these mirror the portfolio's original hardcoded content
 * exactly, so the public site looks identical whether or not Firebase is
 * connected. Any value not present in Firestore falls back to these.
 */
export const DEFAULT_SITE_CONFIG: SiteConfig = {
  hero: {
    headline: {
      line1: "AI Engineer",
      line2: "Building the",
      line3: "Future",
      accent: ".",
    },
    description:
      "I build voice AI, autonomous agents, and reliable RAG systems — bridging cutting-edge research and production-ready intelligent products.",
    primaryCta: { label: "View Work", href: "#work" },
    secondaryCta: { label: "Get In Touch", href: "#contact" },
  },

  about: {
    headline: "I build useful intelligence.",
    body: "I'm Nithinkrishna T D — an AI engineer focused on turning research ideas into dependable products. My work spans retrieval systems, autonomous workflows, voice interfaces, and the full-stack tooling that makes them useful in the real world.",
    now: {
      title: "Now",
      lines: [
        "Based in Kerala, India",
        "Building ContextKit",
        "Learning Python daily (started Dec 2026)",
        "Latest ship: Portfolio v3.0",
      ],
    },
  },

  highlights: {
    label: "— Highlights",
    number: "01",
    items: [
      {
        value: "100/100",
        title: "HubSpot Website Grader",
        desc: "ContextKit's score — verified twice.",
      },
      {
        value: "423",
        title: "Tools indexed",
        desc: "AgentStack — the live MCP + Agent Skills directory.",
      },
      {
        value: "102",
        title: "Tests passing",
        desc: "Verified Hybrid RAG — hybrid retrieval with claim verification.",
      },
      {
        value: "14/14",
        title: "Tests passing",
        desc: "ContextKit — fully client-side browser & context engine.",
      },
    ],
  },

  faq: {
    label: "— FAQ",
    number: "08",
    items: [
      {
        q: "What do you build?",
        a: "LLM applications, RAG systems, autonomous agents, and voice AI — shipped as real, deployed products, from AgentStack (a live MCP + Agent Skills directory) to Theia, an open-source voice assistant.",
      },
      {
        q: "Where are you based?",
        a: "Kerala, India — and I work remote, so timezone overlap is something we can plan around together.",
      },
      {
        q: "Can I see the code?",
        a: "Yes — most of my flagship work is public on GitHub (@nithincodesx). ContextKit is a private commercial repo, but it has a live demo you can try right now.",
      },
      {
        q: "How do we start working together?",
        a: "Email me at codesnithin@gmail.com with what you're building. I reply within a day or two, and we take it from there.",
      },
    ],
  },

  projects: {
    label: "— Selected Work",
    number: "02",
    allProjectsLabel: "All Projects →",
    allProjectsHref: "https://github.com/nithincodesx",
    items: [
      {
        num: "01",
        title: "AgentStack",
        tags: ["MCP", "Agent Skills", "Next.js"],
        year: "2026",
        url: "https://github.com/nithincodesx/AgentStack",
        desc: "A live directory of MCP servers and Agent Skills — 423 tools indexed, 22 verified listings, and a 57/100 average trust score from transparent static checks. One-click install for your agent, plus a Skill Converter and Security Checker. Live at agent-stack-orpin.vercel.app (v3.0.1).",
      },
      {
        num: "02",
        title: "Coraxis",
        tags: ["Autonomous Agents", "Multi-Agent", "Python"],
        year: "2026",
        url: "https://github.com/nithincodesx/Coraxis",
        desc: "Four specialised agents research a topic end to end — decompose, search, cross-check sources, and hand back a cited report, streamed live.",
      },
      {
        num: "03",
        title: "Theia",
        tags: ["Voice AI", "Python", "Whisper"],
        year: "2026",
        url: "https://github.com/nithincodesx/Theia",
        desc: "Open-source voice assistant for Windows: mic + voice-activity detection → faster-whisper speech-to-text → an LLM brain → edge-tts / Piper speech, with a wake word and a tray client that keeps listening.",
      },
      {
        num: "04",
        title: "Verified-Hybrid-Multi-Agent-RAG-System",
        tags: ["Retrieval", "Vector DB", "Agents"],
        year: "2026",
        url: "https://github.com/nithincodesx/Verified-Hybrid-Multi-Agent-RAG-System-v1",
        desc: "Hybrid BM25 + vector RAG with a verification agent that validates every claim — reducing hallucinations by 94%, backed by 102 tests.",
      },
      {
        num: "05",
        title: "CloudPulse-AI",
        tags: ["Python", "Supabase", "Analytics"],
        year: "2026",
        url: "https://github.com/nithincodesx/CloudPulse-AI",
        desc: "SaaS-style infrastructure dashboard that turns real-time telemetry into server utilization and cost-saving signals.",
      },
      {
        num: "06",
        title: "Cozy-Coffee-v1",
        tags: ["Next.js", "Supabase", "TypeScript"],
        year: "2026",
        url: "https://github.com/nithincodesx/Cozy-Coffee-v1",
        desc: "A full-stack community for coffee lovers — share favourite brews, review cafes on an interactive map, and hold rich-text forum discussions.",
      },
      {
        num: "07",
        title: "ContextKit",
        tags: ["Context Engine", "TypeScript", "Next.js"],
        year: "2026",
        url: "https://contextkit-psi.vercel.app/",
        desc: "A browser & context engine for LLM work — Extract (paste or fetch by link), Shrink, run Pipelines, and Pack clean, ready-to-use context. Fully client-side, 14/14 tests, and a 100/100 HubSpot Website Grader score. Live at contextkit-psi.vercel.app.",
      },
      {
        num: "08",
        title: "AI-Agile-Retrospective-Facilitator",
        tags: ["LLM", "Workflow"],
        year: "2025",
        url: "https://github.com/nithincodesx/AI-Agile-Retrospective-Facilitator",
        desc: "RetroVibe — an AI facilitator that surfaces emotional bottlenecks in Agile sprints using sentiment and commit velocity.",
      },
    ],
  },

  gallery: {
    enabled: true,
    label: "— Project Gallery",
    title: "Project Gallery",
    hint: "Scroll to stack ↓",
  },

  services: {
    label: "— What I Build",
    number: "04",
    items: [
      {
        icon: "mic",
        title: "Voice AI & Autonomous Agents",
        desc: "Voice interfaces, tool-using agents, and multi-step planning loops that reason and self-verify.",
      },
      {
        icon: "lan",
        title: "RAG & Reliable Retrieval",
        desc: "Hybrid BM25 + dense vector retrieval with an independent claim-verification agent layer.",
      },
      {
        icon: "visibility",
        title: "Computer Vision Prototypes",
        desc: "Detection, segmentation, and OCR pipelines — shipped as clean, monitored APIs.",
      },
      {
        icon: "rocket_launch",
        title: "Full-Stack AI Products",
        desc: "End-to-end builds: Next.js frontends, FastAPI services, Supabase backends, and CI/CD on Vercel.",
      },
    ],
  },

  experience: {
    label: "— Journey",
    number: "06",
    items: [
      {
        period: "2025 — Present",
        role: "AI Engineer",
        company: "Independent Projects",
        location: "Remote",
        stack: ["Next.js", "MCP", "RAG", "Python"],
        summary:
          "Shipped AgentStack — a live MCP + Agent Skills directory indexing 423 tools with trust scoring — alongside Coraxis multi-agent research and the Verified Hybrid RAG system.",
      },
      {
        period: "2024 — 2025",
        role: "Full-Stack AI Builder",
        company: "Independent Projects",
        location: "Remote",
        stack: ["Python", "Next.js", "Supabase", "Whisper"],
        summary:
          "Built Theia, an open-source voice assistant (faster-whisper STT → LLM → neural TTS), and CloudPulse-AI, a SaaS-style infrastructure analytics dashboard.",
      },
      {
        period: "2024",
        role: "AI Projects & Learning",
        company: "Self-Directed",
        location: "India",
        stack: ["Python", "LLM APIs", "RAG"],
        summary:
          "Started building with LLM APIs and retrieval — first RAG prototypes and RetroVibe, the AI agile retrospective facilitator.",
      },
    ],
  },

  skills: {
    items: [
      { name: "LLM Applications", level: "Core", group: "AI & LLM" },
      { name: "RAG & Retrieval", level: "Core", group: "AI & LLM" },
      { name: "Multi-Agent Systems", level: "Working", group: "AI & LLM" },
      { name: "Prompt Engineering", level: "Working", group: "AI & LLM" },
      { name: "Faster-Whisper STT", level: "Working", group: "AI & LLM" },
      { name: "Edge-TTS & Piper", level: "Working", group: "AI & LLM" },
      { name: "Python", level: "Core", group: "Web & Backend" },
      { name: "Next.js & React", level: "Working", group: "Web & Backend" },
      { name: "TypeScript", level: "Working", group: "Web & Backend" },
      { name: "FastAPI", level: "Working", group: "Web & Backend" },
      { name: "Supabase", level: "Working", group: "Web & Backend" },
      { name: "Git & GitHub", level: "Core", group: "Tools & Workflow" },
      { name: "MCP (Model Context Protocol)", level: "Working", group: "Tools & Workflow" },
      { name: "Vercel", level: "Working", group: "Tools & Workflow" },
    ],
  },

  socials: {
    items: [
      { label: "GitHub", href: "https://github.com/nithincodesx" },
      { label: "LinkedIn", href: "https://linkedin.com/in/nithincodes" },
      { label: "Instagram", href: "https://instagram.com/nithincodez" },
      { label: "Buy Me a Coffee", href: "https://buymeacoffee.com/nithincodes" },
    ],
  },

  contact: {
    label: "— Let's Talk",
    headline: ["Let's Build", "Something", "Intelligent."],
    email: "codesnithin@gmail.com",
    messageLabel: "Send a Message →",
    cvLabel: "Download CV ↓",
    resumeUrl: "/resume.pdf",
  },

  content: {
    marquee: [
      "Voice AI",
      "RAG Systems",
      "Autonomous Agents",
      "Computer Vision",
      "Full-Stack AI",
    ],
    footer: {
      logo: "NK.",
      copyright: "© 2026 Nithinkrishna T D",
      credit: "Design & Development by Nithinkrishna",
    },
  },

  theme: {
    accent: "#F5A623",
    accentDim: "#C78419",
    bg: "#0C0C0C",
    surface: "#141414",
  },

  music: {
    enabled: true,
    src: "/music/portfolio.mp3",
    label: "portfolio.mp3",
    defaultVolume: 0.6,
    loop: true,
    autoplay: true,
  },
  preloader: {
    words: [
      "ഹലോ", "Hello", "bonjour", "നമസ്കാരം", "Ciao", "Olà",
      "സ്വাগതം", ">", "Hallå", "Guten tag", "നന്ദി", "NK.",
    ],
    duration: 6500,
    enabled: true,
  },
  heroGlow: {
    enabled: true,
    leftColor: "#5BFF8F",
    rightColor: "#F5A623",
    width: "min(22vw, 340px)",
  },

  sections: [
    { id: "hero", label: "Hero", visible: true, order: 0, dividerAfter: true },
    { id: "marquee", label: "Marquee", visible: true, order: 1, dividerAfter: false },
    { id: "about", label: "About", visible: true, order: 2, dividerAfter: true },
    { id: "highlights", label: "Highlights", visible: true, order: 3, dividerAfter: true },
    { id: "work", label: "Work / Projects", visible: true, order: 4, dividerAfter: true },
    { id: "spotlight", label: "Featured Project", visible: true, order: 5, dividerAfter: true },
    { id: "gallery", label: "Project Gallery", visible: true, order: 6, dividerAfter: true },
    { id: "services", label: "Services", visible: true, order: 7, dividerAfter: true },
    { id: "process", label: "How I Build", visible: true, order: 8, dividerAfter: true },
    { id: "experience", label: "Experience", visible: true, order: 9, dividerAfter: true },
    { id: "skills", label: "Skills", visible: true, order: 10, dividerAfter: true },
    { id: "faq", label: "FAQ", visible: true, order: 11, dividerAfter: true },
    { id: "contact", label: "Contact", visible: true, order: 12, dividerAfter: false },
  ],
};




