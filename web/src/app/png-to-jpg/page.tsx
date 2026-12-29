import { Guide } from "@/components/image-tools/Guide";
import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
import { buildToolMetadata } from "@/lib/seo";
export const metadata = buildToolMetadata({
  path: "/png-to-jpg",
  title: "Convert PNG to JPG Online – Set File Size",
  description:
    "Turn a PNG into a JPG with a white background. Choose a target file size for forms or save a JPEG using the default quality setting.",
});

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "png-to-jpg")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
      <Guide
        slug={tool.slug}
        heading="What happens to transparent pixels?"
        tip="JPG does not support transparency. The preview shows transparent pixels filled with white. Leave Exact file size blank for the default quality or enter a target in KB for an upload form."
        related={["compress-image", "jpg-to-png"]}
      />
    </>
  );
}
