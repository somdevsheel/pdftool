import { Guide } from "@/components/image-tools/Guide";
import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
import { buildToolMetadata } from "@/lib/seo";
export const metadata = buildToolMetadata({
  path: "/change-image-dpi",
  title: "Change Image DPI Online – Set 72, 150 or 300 DPI",
  description:
    "Change print resolution on JPG and PNG files. Set a custom DPI and preview the print dimensions while keeping the original pixel count.",
});

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "change-image-dpi")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
      <Guide
        slug={tool.slug}
        heading="What size will a 300 DPI image print?"
        tip="Keep Original selected and enter 300 in Resolution. A 1800 × 1200 pixel image prints at 6 × 4 inches at 300 DPI. Changing print density alone does not add detail. Check the print size below the download button."
        related={["resize-image", "crop-image"]}
      />
    </>
  );
}
