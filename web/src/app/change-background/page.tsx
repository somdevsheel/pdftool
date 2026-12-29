import MobileHeader from "@/components/MobileHeader";
import Editor from "@/components/image-tools/Editor";
import { imageTools } from "@/components/image-tools/catalog";
export const metadata = {
  title: "Change background | Freenoo",
  description:
    "Upload your subject, then choose a color or add a background photo.",
  alternates: { canonical: "https://www.freenoo.com/change-background" },
};

export default function Page() {
  const tool = imageTools.find((t) => t.slug === "change-background")!;
  return (
    <>
      <MobileHeader />
      <Editor key={tool.slug} tool={tool} />
    </>
  );
}
