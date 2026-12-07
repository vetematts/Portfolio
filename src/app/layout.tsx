import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Geist Mono, latin subset, variable weight. Licence: ./fonts/GeistMono-OFL.txt
const geistMono = localFont({
  src: "./fonts/GeistMono-Variable.woff2",
  weight: "100 900",
  variable: "--font-geist-mono",
  display: "swap",
  adjustFontFallback: false,
  fallback: [
    "ui-monospace",
    "SFMono-Regular",
    "Menlo",
    "Consolas",
    "monospace",
  ],
});

const title = "Matt Cicala — Web developer";
const description =
  "Web developer drawn to simple interfaces and thoughtful systems.";
const sharingImage = {
  url: "/social/preview.png",
  width: 1200,
  height: 630,
  alt: "Matt Cicala’s portfolio, with a terminal name prompt and periwinkle code rain.",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://matteoc.dev"),
  title,
  description,
  alternates: { canonical: "/" },
  icons: {
    icon: [
      { url: "/icon.png?v=proportions", type: "image/png", sizes: "32x32" },
      { url: "/icon.svg?v=proportions", type: "image/svg+xml", sizes: "any" },
    ],
  },
  openGraph: {
    title,
    description,
    url: "/",
    siteName: "Matt Cicala",
    type: "website",
    locale: "en_AU",
    images: [sharingImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [sharingImage],
  },
};

export const viewport: Viewport = {
  themeColor: "#10131b",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-AU" className={geistMono.variable}>
      <body>{children}</body>
    </html>
  );
}
