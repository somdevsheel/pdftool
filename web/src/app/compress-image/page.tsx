import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
export const metadata = {
  title: "Compress image | Freenoo",
  description: "Set a target JPG size in KB, MB or bytes.",
  alternates: { canonical: "https://www.freenoo.com/compress-image" },
};

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "compress-image")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
    </>
  );
}
