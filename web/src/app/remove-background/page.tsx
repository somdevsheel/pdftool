import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
export const metadata = {
  title: "Remove background | Freenoo",
  description:
    "Upload a photo to cut out the subject and download a transparent PNG.",
  alternates: { canonical: "https://www.freenoo.com/remove-background" },
};

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "remove-background")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
    </>
  );
}
