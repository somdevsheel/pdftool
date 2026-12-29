import ToolSearch from '@/components/ToolSearch';
import MobileHeader from "@/components/MobileHeader";
import Link from "next/link";
import { imageTools } from "@/components/image-tools/catalog";
import { buildToolMetadata } from "@/lib/seo";
export const metadata = buildToolMetadata({
  path: "/image-tools",
  title: "Free Online Image Tools – Resize, Compress and Edit",
  description:
    "Resize and compress photos, remove or change backgrounds, set DPI, crop pictures and convert between JPG and PNG. All nine tools run in your browser.",
});

export default function Page() {
  return (
    <>
      <MobileHeader />
      <main className="max-w-6xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-3">Image tools</h1>
        <p className="mb-8">
          Edit images in your browser. Choose a tool to get started.
        </p>
        <ToolSearch />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {imageTools.map((t) => (
            <Link
              prefetch={false}
              key={t.slug}
              href={"/" + t.slug}
              className="tool-card rounded-lg p-6"
            >
              <span className="tool-card-icon inline-flex items-center justify-center w-12 h-12 rounded-lg font-bold">
                {t.symbol}
              </span>
              <h2 className="font-semibold mt-4 mb-2">{t.name}</h2>
              <p className="text-sm">{t.desc}</p>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
