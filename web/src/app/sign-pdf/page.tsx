import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ToolLayout } from '@/components/ToolLayout';

export const metadata = {
  title: 'Fill and Sign PDF Online for Free',
  description: 'Draw, type or upload a signature. Add names, dates, text and company stamps to multiple PDF pages and download a signed copy on your device.',
  alternates: { canonical: '/sign-pdf' },
};

export default function Page() {
  const html = readFileSync(join(process.cwd(), 'signature/index.html'), 'utf8')
    .replace('./editor.js', '/sign-editor/editor.js');
  return (
    <ToolLayout title="Sign PDF" tagline="Add signatures, stamps, names and dates to one or more pages." icon="✍">
      <iframe title="PDF signature editor" srcDoc={html}
        style={{display:'block',width:'100%',height:'78dvh',minHeight:510,border:0,borderRadius:16}} />
      <section className="mt-8 mb-10 space-y-3">
        <h2 className="text-xl font-bold">How to sign a PDF</h2>
        <p>Open a PDF and choose a page. Select + Signature to draw, type or import a PNG or JPG. For a photo of a signature or stamp, check the background removal in the preview. Drag the mark into place, then pinch or drag its edges to resize it.</p>
        <p>Select a mark to rotate it or repeat it on specific pages. Tap outside the mark to hide the border. Select Save PDF to download a separate copy.</p>
        <p>Saving a signature for reuse is optional. Anyone using this browser profile can access saved signatures. Choose Forget to remove one, and avoid saving signatures on shared devices.</p>
        <p>This editor adds a visible mark. It does not verify identity or create a certificate-based digital signature. Keep your original, especially if the document already contains digital signatures.</p>
      </section>
    </ToolLayout>
  );
}
