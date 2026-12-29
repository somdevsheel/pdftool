import { Guide } from "@/components/image-tools/Guide";
import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
import { buildToolMetadata } from "@/lib/seo";
export const metadata = buildToolMetadata({
  path: "/image-aspect-ratio",
  title: "Change Image Aspect Ratio – 1:1, 4:3, 16:9 or 9:16",
  description:
    "Convert photos to square, portrait, landscape or custom aspect ratios. Compare cropping with fitting the full image before saving.",
});

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "image-aspect-ratio")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
      <Guide
        slug={tool.slug}
        heading="How to choose a custom aspect ratio"
        tip="For a 4:5 portrait, select Custom and enter 1080 × 1350 pixels. Choose Crop to fill the frame or Fit to preserve the edges. Switching to 9:16 makes a taller frame suitable for a vertical story."
        related={["crop-image", "resize-image"]}
      />
    </>
  );
}
