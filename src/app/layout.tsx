import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { NextShell } from "@/components/NextShell";
import { getSaved } from "@/lib/server-content";
import { SITE_URL } from "@/lib/site-url";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  icons: { icon: [{ url: "/favicon.ico", sizes: "48x48" }, { url: "/favicon.png", sizes: "32x32" }, { url: "/icon-512.png", sizes: "512x512" }], apple: "/apple-touch-icon.png" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#ffffff" };

export default async function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {["manrope", "inter-tight", "geist-mono"].map((f) => <link key={f} rel="preload" href={`/fonts/${f}.woff2`} as="font" type="font/woff2" crossOrigin="" />)}
        <noscript><style>{"#load{display:none}.im.wait img{opacity:1!important}"}</style></noscript>
      </head>
      {/* Browser extensions such as ColorZilla add attributes to body before React starts */}
      <body suppressHydrationWarning>
        <NextShell saved={await getSaved()}>{children}</NextShell>
      </body>
    </html>
  );
}
