import Link from "next/link";
import { absoluteUrl } from "@/lib/seo";
import { imageTools } from "./catalog";
export function Guide({
  slug,
  heading,
  tip,
  related,
}: {
  slug: string;
  heading: string;
  tip: string;
  related: string[];
}) {
  const tool = imageTools.find((t) => t.slug === slug)!;
  const crumbs = [
    ["Home", "/"],
    ["Image tools", "/image-tools"],
    [tool.name, "/" + slug],
  ];
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: absoluteUrl(path),
    })),
  };
  return (
    <section className="max-w-4xl mx-auto px-6 pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
      />
      <h2 className="text-xl font-semibold mb-3">{heading}</h2>
      <p className="leading-relaxed mb-6" style={{ color: "var(--text-soft)" }}>
        {tip}
      </p>
      <nav aria-label="Related image tools" className="flex flex-wrap gap-5">
        {imageTools
          .filter((t) => related.includes(t.slug))
          .map((t) => (
            <Link key={t.slug} className="underline" href={"/" + t.slug}>
              {t.name}
            </Link>
          ))}
      </nav>
    </section>
  );
}
