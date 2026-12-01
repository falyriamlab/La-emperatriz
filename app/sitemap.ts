import type { MetadataRoute } from "next";
import { LEGAL } from "@/lib/legal";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

// Indexable pages only (/masterclass is noindex). Legal pages are listed
// only when their URL is set in lib/legal.ts.
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", LEGAL.terms, LEGAL.privacy, LEGAL.legalNotice].filter(Boolean);
  return paths.map((path) => ({ url: `${SITE_URL}${path === "/" ? "/" : path}` }));
}
