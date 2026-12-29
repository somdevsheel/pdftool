import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
export const metadata = {
  title: "Change image DPI | Freenoo",
  description: "Set print resolution without changing the pixel count.",
  alternates: { canonical: "https://www.freenoo.com/change-image-dpi" },
};

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "change-image-dpi")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
    </>
  );
}
