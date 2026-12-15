import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import "./globals.css";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"], display: "swap" });
const serif = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
});

const title = "Lingua Map — Tongue analysis, made simple";
const description =
  "An educational, TCM-inspired tongue analysis tool by ETERNA. Take a photo, answer a few tailored questions, and get a clear report.";

export const metadata: Metadata = {
  title: { default: title, template: "%s · Lingua Map" },
  description,
  applicationName: "Lingua Map",
  openGraph: { type: "website", title, description, siteName: "ETERNA · Lingua Map" },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#060807",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body>
        <a
          href="#main"
          className="text-label fixed left-4 top-4 z-[90] -translate-y-24 bg-ivory-50 px-4 py-3 text-ink-950 transition-transform focus:translate-y-0"
        >
          Skip to content
        </a>
        <Header />
        {children}
        <Footer />
      </body>
    </html>
  );
}
