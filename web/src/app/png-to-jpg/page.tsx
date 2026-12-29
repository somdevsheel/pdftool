import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
export const metadata = {
  title: "PNG to JPG | Freenoo",
  description: "Convert a PNG to a JPG with a white background.",
  alternates: { canonical: "https://www.freenoo.com/png-to-jpg" },
};

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "png-to-jpg")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
    </>
  );
}
