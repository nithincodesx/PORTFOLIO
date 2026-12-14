import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = "https://nithinkrishna.vercel.app";
  const lastModified = new Date();

  /* Sitemap <loc> values must be absolute URLs — relative paths are ignored
     by Google and Bing. */
  return [
    {
      url: `${base}/`,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${base}/resume.pdf`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/3d`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];
}
