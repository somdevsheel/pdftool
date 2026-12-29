import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
export const metadata = {
  title: "Crop image | Freenoo",
  description: "Choose a frame, zoom in and drag your image to crop it.",
  alternates: { canonical: "https://www.freenoo.com/crop-image" },
};

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "crop-image")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
    </>
  );
}
