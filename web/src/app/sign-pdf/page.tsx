import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ToolLayout } from '@/components/ToolLayout';

export const metadata = {
  title: 'Sign a PDF online | FreeNoo',
  description: 'Draw or import a signature, position it on any page and download a signed PDF copy. Your file stays on your device.',
  alternates: { canonical: '/sign-pdf' },
};

export default function Page() {
  const html = readFileSync(join(process.cwd(), 'signature/index.html'), 'utf8')
    .replace('./editor.js', '/sign-editor/editor.js');
  return (
    <ToolLayout title="Sign PDF" tagline="Place a handwritten signature on one or more pages." icon="✍">
      <iframe title="PDF signature editor" srcDoc={html}
        style={{display:'block',width:'100%',height:'78dvh',minHeight:510,border:0,borderRadius:16}} />
      <section className="mt-8 mb-10 space-y-3">
        <h2 className="text-xl font-bold">How to sign a PDF</h2>
        <p>Open a PDF and choose a page. Select + Signature to draw or import a PNG or JPG. Drag the signature to the line and adjust its size.</p>
        <p>Use the page arrows and reuse your signature on additional pages. Select Save PDF to download a separate copy.</p>
        <p>This editor adds a visible mark. It does not verify identity or create a certificate-based digital signature. Keep your original, especially if the document already contains digital signatures.</p>
      </section>
    </ToolLayout>
  );
}
