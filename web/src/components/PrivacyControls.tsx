"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Analytics } from "@vercel/analytics/next";
import Script from "next/script";
import { usePathname } from "next/navigation";

const key = "freenoo.analytics";
function allowed() {
  try {
    return localStorage.getItem(key) === "allow";
  } catch {
    return false;
  }
}
export default function PrivacyControls() {
  const path = usePathname();
  const [enabled, setEnabled] = useState(false);
  const [open, setOpen] = useState(false);
  const [warning, setWarning] = useState(false);
  useEffect(() => {
    function sync(event?:StorageEvent) {
      if (event && event.key !== key && event.key !== null) return;
      if (event && !allowed()) {
        // Avoid reloading an editor that may have unsaved work in another tab.
        const w = window as Window & {gtag?: (...args: unknown[]) => void};
        w.gtag?.("consent", "update", {analytics_storage:"denied"});
        Reflect.set(window, "ga-disable-G-VB17887Q0D", true);
      }
      try {
        const choice = localStorage.getItem(key);
        if (choice === "allow") Reflect.set(window, "ga-disable-G-VB17887Q0D", false);
        setEnabled(choice === "allow");
        setOpen(!choice);
      } catch {
        setOpen(true);
      }
    }
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function choose(allow: boolean) {
    try {
      localStorage.setItem(key, allow ? "allow" : "decline");
    } catch {
      setWarning(true);
      setOpen(false);
      return;
    }
    if (enabled && !allow) {
      window.location.reload();
      return;
    }
    if (allow) Reflect.set(window, "ga-disable-G-VB17887Q0D", false);
    setEnabled(allow);
    setOpen(false);
  }
  return (
    <>
      {enabled && (
        <>
          <Script id="analytics-config">{`window.dataLayer=window.dataLayer||[];
   function gtag(){dataLayer.push(arguments)}
   gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
   gtag('js',new Date());gtag('config','G-VB17887Q0D');
   window.dataLayer.push({'gtm.start':Date.now(),event:'gtm.js'});`}</Script>
          <Script src="https://www.googletagmanager.com/gtag/js?id=G-VB17887Q0D" />
          <Script src="https://www.googletagmanager.com/gtm.js?id=GTM-539QGNDM" />
          <Analytics beforeSend={(event) => (allowed() ? event : null)} />
        </>
      )}
      <nav
        aria-label="Site information"
        className="flex flex-wrap justify-center gap-5 px-5 py-6 text-sm"
        style={{ background: "var(--bg)", color: "var(--text-soft)" }}
      >
        {path !== "/" && (
          <>
            <Link href="/about">About</Link>
            <Link href="/contact">Contact</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
          </>
        )}
        <Link href="/blog">Guides</Link>
        <button
          type="button"
          className="underline"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          Cookie settings
        </button>
        {warning && (
          <span role="status">
            Storage unavailable. Optional analytics remain off.
          </span>
        )}
      </nav>
      {open && (
        <section
          aria-label="Analytics preferences"
          className="fixed bottom-3 left-3 right-3 sm:left-auto sm:max-w-sm z-50 p-4 rounded-xl shadow-xl text-sm"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border-light)",
            maxHeight: "75vh",
            overflowY: "auto",
          }}
        >
          <h2 className="font-semibold mb-1">Optional analytics</h2>
          <p style={{ color: "var(--text-soft)" }}>
            Allow Google Analytics, Google Tag Manager and Vercel Analytics to
            measure how you use Freenoo? Google may set cookies. All tools work
            without analytics.{" "}
            <Link
              className="underline"
              href="/privacy"
              onClick={() => setOpen(false)}
            >
              Privacy policy
            </Link>
          </p>
          {enabled && (
            <p className="mt-2">
              Turning analytics off reloads this page. Save any work first.
            </p>
          )}
          <div className="flex gap-2 mt-3">
            <button
              type="button"
              className="border rounded-md flex-1 py-2"
              onClick={() => choose(false)}
            >
              {enabled ? "Turn off and reload" : "Decline"}
            </button>
            <button
              type="button"
              className="border rounded-md flex-1 py-2"
              onClick={() => choose(true)}
            >
              {enabled ? "Keep enabled" : "Allow analytics"}
            </button>
          </div>
        </section>
      )}
    </>
  );
}
