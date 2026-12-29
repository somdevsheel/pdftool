import { Guide } from "@/components/image-tools/Guide";
import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
import { buildToolMetadata } from "@/lib/seo";
export const metadata = buildToolMetadata({
  path: "/resize-image",
  title: "Free Image Resizer Online – Resize by Pixels",
  description:
    "Resize JPG, PNG or WebP images to exact pixel dimensions. Crop, fit or stretch the picture and download a JPG or PNG in your browser.",
});

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "resize-image")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
      <Guide
        slug={tool.slug}
        heading="How to resize a photo without stretching it"
        tip="Choose Custom and enter the required width and height. For a 1200 × 630 banner, choose Crop to fill the frame and drag to position the subject. Choose Fit to keep the entire photo with margins."
        related={["image-aspect-ratio", "compress-image"]}
      />
    </>
  );
}
