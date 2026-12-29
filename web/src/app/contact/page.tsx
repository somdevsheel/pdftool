import MobileHeader from "@/components/MobileHeader";
import { buildToolMetadata } from "@/lib/seo";
export const metadata = buildToolMetadata({
  path: "/contact",
  title: "Contact Freenoo",
  description:
    "Contact Freenoo support for help with PDF and image tools, privacy requests, corrections and business enquiries.",
});
export default function Page() {
  return (
    <>
      <MobileHeader />
      <main className="max-w-3xl mx-auto px-6 py-14 space-y-6 leading-7 break-words">
        <h1 className="text-4xl font-bold">Contact Freenoo</h1>
        <p>Freenoo is operated by Arutech Consultancy Services LLP, India.</p>
        <section
          className="rounded-xl p-6 space-y-3"
          style={{ background: "var(--surface)" }}
        >
          <h2 className="text-xl font-semibold">Tool support and privacy</h2>
          <a
            className="underline inline-block"
            href="mailto:freenoo@zohomail.in?subject=Freenoo%20support"
          >
            freenoo@zohomail.in
          </a>
          <p>
            Include the tool name, browser, file type and any error message. For
            a correction, include the page link and the text you want us to
            check.
          </p>
          <p>
            Keep your original documents private. Please leave out passwords,
            identification numbers and sensitive attachments.
          </p>
        </section>
        <section
          className="rounded-xl p-6 space-y-3"
          style={{ background: "var(--surface)" }}
        >
          <h2 className="text-xl font-semibold">Company enquiries</h2>
          <a
            className="underline inline-block"
            href="mailto:hello@arutechconsultancy.com?subject=Freenoo%20enquiry"
          >
            hello@arutechconsultancy.com
          </a>
          <p>
            <a className="underline" href="https://arutechconsultancy.com/">
              Visit Arutech Consultancy Services LLP →
            </a>
          </p>
        </section>
      </main>
    </>
  );
}
