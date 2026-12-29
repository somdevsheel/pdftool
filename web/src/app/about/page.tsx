import MobileHeader from "@/components/MobileHeader";
import Link from "next/link";
import { buildToolMetadata } from "@/lib/seo";
export const metadata = buildToolMetadata({
  path: "/about",
  title: "About Freenoo",
  description:
    "Meet Arutech Consultancy Services LLP, the company behind Freenoo’s PDF and image tools.",
});
export default function Page() {
  return (
    <>
      <MobileHeader />
      <main className="max-w-3xl mx-auto px-6 py-14 space-y-6 leading-7">
        <h1 className="text-4xl font-bold">About Freenoo</h1>
        <p className="text-xl leading-8">
          Freenoo helps you prepare documents and photos for everyday tasks,
          from combining application forms to fitting a photo under an upload
          limit.
        </p>
        <p>
          Freenoo is developed and operated by{" "}
          <a className="underline" href="https://arutechconsultancy.com/">
            Arutech Consultancy Services LLP
          </a>
          , a technology consultancy based in India. You can use the web tools
          without creating an account.
        </p>
        <h2 className="text-xl font-semibold">What happens to your files?</h2>
        <p>
          Our{" "}
          <Link className="underline" href="/image-tools">
            image tools
          </Link>{" "}
          edit photos in your browser. PDF operations that require server
          processing send files to our processing service. Before uploading a
          sensitive document, review our{" "}
          <Link href="/privacy" className="underline">
            privacy policy
          </Link>
          .
        </p>
        <h2 className="text-xl font-semibold">Help and corrections</h2>
        <p>
          Our{" "}
          <Link className="underline" href="/blog">
            step-by-step guides
          </Link>{" "}
          explain how to check the result before you share it. If a guide is
          unclear or a conversion changes your layout,{" "}
          <Link href="/contact" className="underline">
            tell us what happened
          </Link>
          .
        </p>
      </main>
    </>
  );
}
