import MobileHeader from "./MobileHeader";
import Link from "next/link";
export default function UnavailableTool({ title }: { title: string }) {
  return (
    <>
      <MobileHeader />
      <main className="max-w-3xl mx-auto px-6 py-16">
        <h1 className="text-3xl font-bold mb-4">{title}</h1>
        <p className="mb-6">
          This tool is still in development. You can use the available PDF and
          image tools without creating an account.
        </p>
        <Link href="/#edit" className="underline">
          Browse available tools
        </Link>
      </main>
    </>
  );
}
