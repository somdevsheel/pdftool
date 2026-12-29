import { notFound } from "next/navigation";
import Link from "next/link";
import MobileHeader from "@/components/MobileHeader";
import { guides } from "@/components/Guides";
import { buildToolMetadata } from "@/lib/seo";
type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}
async function guide(props: Props) {
  const { slug } = await props.params;
  return guides.find((g) => g.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const g = await guide(props);
  return buildToolMetadata({
    path: "/guides/" + g.slug,
    title: g.title,
    description: g.intro,
  });
}
export default async function Page(props: Props) {
  const g = await guide(props);
  return (
    <>
      <MobileHeader />
      <article className="max-w-3xl mx-auto px-6 py-12">
        <Link className="underline text-sm" href="/blog">
          ← All guides
        </Link>
        <h1 className="text-3xl font-bold mt-6 mb-3">{g.title}</h1>
        <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>
          Freenoo · Arutech Consultancy Services LLP
        </p>
        <p className="text-lg leading-relaxed">{g.intro}</p>
        {g.steps.map(([title, text], i) => (
          <section key={title} className="mt-8">
            <h2 className="text-xl mb-2 font-semibold">
              {i + 1}. {title}
            </h2>
            <p className="leading-7" style={{ color: "var(--text-soft)" }}>
              {text}
            </p>
          </section>
        ))}
        <h2 className="text-xl font-semibold mt-10 mb-3">
          Tools in this guide
        </h2>
        <div className="flex gap-4 flex-wrap">
          {g.links.map(([label, url]) => (
            <Link className="underline" key={url} href={url}>
              {label}
            </Link>
          ))}
        </div>
      </article>
    </>
  );
}
