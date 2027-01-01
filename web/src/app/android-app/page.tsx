import MobileHeader from '@/components/MobileHeader';
import { PlayLink } from '@/components/AndroidPromo';
import { buildToolMetadata } from '@/lib/seo';
import Link from 'next/link';

export const metadata = buildToolMetadata({path:'/android-app',title:'FreeNoo for Android | PDF editor and scanner',description:'Scan paper documents, merge files and compress PDFs on your Android phone. Get FreeNoo from Google Play.'});

export default function AndroidApp() {
  return <div style={{background:'var(--bg)',color:'var(--text)'}} className="min-h-screen">
    <MobileHeader/>
    <main className="mx-auto max-w-6xl px-5 py-10">
      <section className="grid md:grid-cols-[1.3fr_1fr] items-center overflow-hidden rounded-[32px] bg-[#092f2d] text-white">
        <div className="p-7 sm:p-12">
          <div className="text-xs tracking-[.18em] font-bold text-[#8ce6c9]">FREENOO FOR ANDROID</div>
          <h1 className="mt-6 mb-5 font-bold text-4xl sm:text-5xl tracking-tight">From paper to PDF <br/>on your phone.</h1>
          <p className="max-w-md text-[#cce6e1] leading-7">Scan a document, combine pages or shrink a PDF for an email. Keep your saved files together and share them when you’re ready.</p>
          <PlayLink source="landing" className="inline-block rounded-full px-6 py-4 mt-7 bg-[#a5f4d5] font-bold text-[#092f2d]">Get it on Google Play ↗</PlayLink>
          <div className="hidden md:flex items-center gap-4 mt-8">
            <img src="/play-qr.png" alt="Google Play QR code for FreeNoo" width="116" height="116" className="rounded-xl"/>
            <p className="text-sm text-[#cce6e1]">Scan with your phone<br/>to open Google Play.</p>
          </div>
        </div>
        <div className="flex justify-center items-end pt-8 bg-[#126555] h-[420px] md:h-[580px] overflow-hidden">
          <img className="self-start w-72 rounded-[32px] border-[7px] border-[#051817] shadow-2xl" src="/android-tools.png" alt="FreeNoo PDF tools on Android"/>
        </div>
      </section>
      <section className="grid sm:grid-cols-3 mt-8 gap-5">
        {[['Merge PDFs','Combine pages in your preferred order.','/merge-pdf'],['Compress a PDF','Reduce a large attachment before sharing.','/compress-pdf'],['Photos to PDF','Collect your photos in a single document.','/jpg-to-pdf']].map(([title,body,url])=>
          <Link key={url} href={url} className="p-6 rounded-2xl" style={{background:'var(--surface)',border:'1px solid var(--border)'}}><h2 className="text-lg font-bold mb-2">{title} ↗</h2>{body}</Link>)}
      </section>
      <p className="mt-8 text-sm">Prefer the browser? <Link href="/" className="underline">Browse all tools</Link> · <Link href="/privacy" className="underline">Privacy policy</Link></p>
    </main>
  </div>;
}
