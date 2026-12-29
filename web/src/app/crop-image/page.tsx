import { Guide } from "@/components/image-tools/Guide";
import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
import { buildToolMetadata } from "@/lib/seo";
export const metadata = buildToolMetadata({
  path: "/crop-image",
  title: "Crop Images Online – Square, Portrait or Landscape",
  description:
    "Crop a photo to a square, a portrait or custom dimensions. Drag to reframe, zoom in and download your crop as JPG or PNG.",
});

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "crop-image")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
      <Guide
        slug={tool.slug}
        heading="How to crop a profile picture"
        tip="Choose 1:1 and leave Image fit set to Crop. Drag the photo to center the face, then adjust zoom to leave space around it. Keep important details away from corners if the profile picture will appear in a circle."
        related={["resize-image", "image-aspect-ratio"]}
      />
    </>
  );
}
