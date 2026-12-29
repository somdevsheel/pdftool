import { Guide } from "@/components/image-tools/Guide";
import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
import { buildToolMetadata } from "@/lib/seo";
export const metadata = buildToolMetadata({
  path: "/remove-background",
  title: "Free Background Remover – Transparent PNG Online",
  description:
    "Remove a photo background automatically in your browser. Preview the cutout, restore the original or save the subject as a transparent PNG.",
});

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "remove-background")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
      <Guide
        slug={tool.slug}
        heading="How to keep the background transparent"
        tip="Choose a photo with a clear subject. After processing, the checkerboard shows transparent areas. Check hair and fine edges before downloading as PNG. A JPG will fill transparent areas with white."
        related={["change-background", "crop-image"]}
      />
    </>
  );
}
