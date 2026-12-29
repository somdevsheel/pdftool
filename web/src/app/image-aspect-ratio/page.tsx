import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
export const metadata = {
  title: "Change aspect ratio | Freenoo",
  description: "Choose a preset or enter custom dimensions.",
  alternates: { canonical: "https://www.freenoo.com/image-aspect-ratio" },
};

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "image-aspect-ratio")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
    </>
  );
}
