import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import AuthProvider from "@/components/auth/AuthProvider";
import BottomNav from "@/components/layout/BottomNav";
import ExplorerBoot from "@/components/explorer/ExplorerBoot";
import Walkthrough from "@/components/onboarding/Walkthrough";
import { Analytics } from "@vercel/analytics/react";

// Fonts are self-hosted (app/fonts) so builds never depend on reaching
// Google Fonts — that fetch kept failing on Vercel.

// Display font — used for the wordmark, headings, large numbers
const spaceGrotesk = localFont({
  src: "./fonts/SpaceGrotesk-Variable.woff2",
  variable: "--font-space-grotesk",
  weight: "300 700",
  display: "swap",
});

// Body font — used for everything else
const interTight = localFont({
  src: "./fonts/InterTight-Variable.woff2",
  variable: "--font-inter-tight",
  weight: "100 900",
  display: "swap",
});

export const metadata: Metadata = {
  title: "NaviLag — Find your way around UNILAG",
  metadataBase: new URL("https://navilag.vercel.app"),
  description:
    "Interactive campus navigation for the University of Lagos. Search any building, get walking directions, and never get lost again.",
  applicationName: "NaviLag",
  keywords: [
    "UNILAG",
    "University of Lagos",
    "campus map",
    "navigation",
    "freshers",
    "NaviLag",
  ],
  authors: [{ name: "NaviLag" }],
  openGraph: {
    title: "NaviLag — UNILAG Campus Navigation",
    description:
      "Find any lecture hall, hostel, or faculty on campus. Real walking directions, built for students.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0c",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${interTight.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-bg-base text-text-primary">
        <AuthProvider>
          {children}
          <BottomNav />
          <ExplorerBoot />
          <Walkthrough />
        </AuthProvider>
        <Analytics />
      </body>
    </html>
  );
}
