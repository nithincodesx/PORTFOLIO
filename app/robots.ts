import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        /* The private admin panel must never be crawled or listed. */
        disallow: "/control",
      },
    ],
    sitemap: "https://nithincodesx.vercel.app/sitemap.xml",
    host: "https://nithincodesx.vercel.app",
  };
}
