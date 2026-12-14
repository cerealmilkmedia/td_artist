import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { profile } from "@/data/profile";

const TITLE = profile.name ? `${profile.name}: FX and technical artist` : "FX and technical artist portfolio";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000")),
  title: { default: TITLE, template: `%s | ${profile.name || "Portfolio"}` },
  description: profile.headline,
  // nothing is indexed until the site is meant to be public (SITE_INDEXABLE=1)
  robots: process.env.SITE_INDEXABLE === "1" ? undefined : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0a0a0a", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark h-full antialiased">
      <body className="min-h-full font-sans">
        <SiteHeader />
        {children}
        <Analytics />
      </body>
    </html>
  );
}
