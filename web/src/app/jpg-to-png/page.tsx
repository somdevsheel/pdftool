import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
export const metadata = {
  title: "JPG to PNG | Freenoo",
  description: "Convert a JPEG to a lossless PNG.",
  alternates: { canonical: "https://www.freenoo.com/jpg-to-png" },
};

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "jpg-to-png")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
    </>
  );
}
