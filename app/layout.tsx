import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono, Spectral } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import "./homepage.css";
import { SkipLink } from "@/components/skip-link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SectionSpy } from "@/components/ui/section-spy";
import { SiteMotion } from "@/components/ui/site-motion";
import { site } from "@/lib/site";

// The official live lockup and signature retain their original type.
const lockupDescriptor = Archivo({ subsets: ["latin"], weight: "500", variable: "--font-lockup-descriptor" });
const lockupSerif = Spectral({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-lockup-serif" });

// Fixed-width typography for actual record IDs and technical/code notation.
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

// Institutional web faces: Boska for display and editorial headings, Switzer for reading and UI. Both are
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
      className={`${lockupDescriptor.variable} ${lockupSerif.variable} ${jetbrainsMono.variable} ${boska.variable} ${switzer.variable} h-full`}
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
