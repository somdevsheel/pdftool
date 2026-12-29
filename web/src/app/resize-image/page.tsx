import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
export const metadata = {
  title: "Resize image | Freenoo",
  description: "Set an exact width and height in pixels.",
  alternates: { canonical: "https://www.freenoo.com/resize-image" },
};

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "resize-image")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
    </>
  );
}
