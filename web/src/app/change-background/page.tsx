import { Guide } from "@/components/image-tools/Guide";
import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
import { buildToolMetadata } from "@/lib/seo";
export const metadata = buildToolMetadata({
  path: "/change-background",
  title: "Change Photo Background Online – Color or Image",
  description:
    "Replace a photo background with white, a custom color or another image. Preview the result and download a JPG or PNG directly in your browser.",
});

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "change-background")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
      <Guide
        slug={tool.slug}
        heading="How to replace the background of a portrait"
        tip="Upload the portrait first. Once the subject is isolated, select the white swatch, pick a custom color or upload a second photo. Background photos are cropped from the center, so choose one with room around the edges."
        related={["remove-background", "resize-image"]}
      />
    </>
  );
}
