"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useContent } from "@/lib/content";
import { SITE_URL } from "@/lib/site-url";

declare global { interface Window { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void } }

/** Google Analytics page views. Counts only on the real domain, never on previews, localhost or the dashboard. */
export function Analytics() {
  const path = usePathname(), id = useContent().analytics.googleId.trim();
  useEffect(() => {
    if (!/^G-[A-Z0-9]+$/.test(id) || location.host !== new URL(SITE_URL).host || path.startsWith("/dashboard")) return;
    if (!window.gtag) {
      window.dataLayer = [];
      // Google's script only reads `arguments` objects, so this can't be an arrow function with rest arguments.
      // eslint-disable-next-line prefer-rest-params
      window.gtag = function gtag() { window.dataLayer!.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", id, { send_page_view: false });
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
      document.head.append(script);
    }
    // Next.js sets the new title just after the path changes.
    const t = setTimeout(() => window.gtag!("event", "page_view", { page_title: document.title, page_location: location.href, page_path: path }), 300);
    return () => clearTimeout(t);
  }, [path, id]);
  return null;
}
