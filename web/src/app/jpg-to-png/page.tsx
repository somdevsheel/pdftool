import { Guide } from "@/components/image-tools/Guide";
import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
import { buildToolMetadata } from "@/lib/seo";
export const metadata = buildToolMetadata({
  path: "/jpg-to-png",
  title: "Convert JPG to PNG Online for Free",
  description:
    "Convert JPEG photos to PNG in your browser. Keep the original dimensions or resize the picture before saving a losslessly encoded PNG.",
});

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "jpg-to-png")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
      <Guide
        slug={tool.slug}
        heading="When should you convert a JPEG to PNG?"
        tip="Choose a JPG, keep Original selected and download the PNG. PNG avoids another round of lossy compression, but it cannot recover details already lost in a JPEG. For a transparent cutout, use Remove background before saving."
        related={["remove-background", "png-to-jpg"]}
      />
    </>
  );
}
