import { Guide } from "@/components/image-tools/Guide";
import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
import { buildToolMetadata } from "@/lib/seo";
export const metadata = buildToolMetadata({
  path: "/compress-image",
  title: "Compress Images to an Exact KB or MB Size",
  description:
    "Compress photos to a target JPG size in KB, MB or bytes. Adjust dimensions for small upload limits and download the result without sending your photo to a server.",
});

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "compress-image")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
      <Guide
        slug={tool.slug}
        heading="How to prepare a JPG for a 100 KB limit"
        tip="Choose JPG, enter 100 in Exact file size and select KB. This creates a 100,000-byte file. For a form requiring less than 100 KB, choose 99 KB. If the target is too small, reduce the pixel dimensions and try again."
        related={["resize-image", "png-to-jpg"]}
      />
    </>
  );
}
