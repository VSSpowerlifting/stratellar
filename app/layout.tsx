import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono, Spectral } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { SkipLink } from "@/components/skip-link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionSpy } from "@/components/ui/section-spy";
import { SiteMotion } from "@/components/ui/site-motion";
import { site } from "@/lib/site";

// Shared typography for UI, editorial reading, tables and headings.
const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-archivo",
  display: "swap",
});

// Editorial serif for titles, standfirsts and large figures. Archivo stays the reading and interface face.
const spectral = Spectral({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-spectral",
  display: "swap",
});

// Fixed-width typography for actual record IDs and technical/code notation.
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

// Homepage and header faces: Boska for display, Switzer for navigation, labels and supporting text. Both are
// Indian Type Foundry families under the ITF Free Font License. The unmodified variable files are fetched by
// `scripts/fetch-brand-fonts.mjs` (pinned by SHA-256) and served from this origin; they are not in the repository.
const boska = localFont({
  src: "./fonts/fontshare/Boska-Variable.woff2",
  weight: "200 900",
  variable: "--font-boska",
  display: "swap",
  fallback: ["Iowan Old Style", "Palatino Linotype", "Georgia", "serif"],
});

const switzer = localFont({
  src: "./fonts/fontshare/Switzer-Variable.woff2",
  weight: "100 900",
  variable: "--font-switzer",
  display: "swap",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

export const metadata: Metadata = {
  title: { default: `${site.name}: ${site.descriptor}`, template: `%s · ${site.name}` },
  description: site.description,
  metadataBase: new URL(site.url),
  applicationName: site.name,
  openGraph: { type: "website", siteName: site.name, locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#f6f5f1" };

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${archivo.variable} ${spectral.variable} ${jetbrainsMono.variable} ${boska.variable} ${switzer.variable} h-full`}
    >
      <body className="flex min-h-full flex-col antialiased">
        <SkipLink />
        <SiteHeader />
        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          <SiteMotion />
          <SectionSpy />
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
