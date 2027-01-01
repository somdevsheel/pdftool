'use client';
import { useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { track } from '@vercel/analytics';

export function PlayLink({ source, children, className }: { source: string; children: ReactNode; className?: string }) {
  const referrer = encodeURIComponent('utm_source=freenoo&utm_medium=website&utm_campaign=' + source);
  return <a href={'https://play.google.com/store/apps/details?id=com.freenoo.app&referrer='+referrer}
    target="_blank" rel="noopener noreferrer" className={className}
    onClick={() => {
      try {
        if (localStorage.getItem('freenoo.analytics') === 'allow') track('android_play_click', { source });
      } catch { /* A blocked analytics request must never stop navigation. */ }
    }}>{children}</a>;
}

export function AndroidBanner() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    try { setOpen(/Android/i.test(navigator.userAgent) && !sessionStorage.getItem('fn.app.dismissed')); } catch {}
  }, []);
  if (!open) return null;
  return <aside className="flex md:hidden items-center gap-3 px-4 py-2 text-sm bg-[#d9f8ed] text-[#083e36]">
    <Link className="flex-1 font-semibold" href="/android-app">FreeNoo for Android</Link>
    <PlayLink source="mobile" className="rounded-full px-4 py-2 bg-[#075949] text-white">Get app</PlayLink>
    <button aria-label="Dismiss app banner" className="p-2 text-xl" onClick={() => {
      setOpen(false); try { sessionStorage.setItem('fn.app.dismissed','1'); } catch {}
    }}>×</button>
  </aside>;
}

export function AppSuggestion({ result = false }: { result?: boolean }) {
  return <aside className={(result ? '' : 'tool-app-link ') + 'my-5 flex flex-wrap gap-3 justify-center items-center text-sm'} style={{color:'var(--text-muted)'}}>
    <Link href="/android-app" className="underline">{result ? 'Need to scan your next document?' : 'Explore FreeNoo for Android'}</Link>
    <PlayLink source={result?'pdf_result':'tool'} className="font-bold" >Get it on Google Play ↗</PlayLink>
  </aside>;
}
