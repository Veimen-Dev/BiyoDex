import type { Metadata } from "next";
import { AppShell } from "@/components/shell/app-shell";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
  title: { default: "BiyoDex — Biodiversity Research Platform", template: "%s | BiyoDex" },
  description: "A research platform for exploring Philippine biodiversity and evidence-aware species information.",
  applicationName: "BiyoDex",
  openGraph: {
    type: "website",
    siteName: "BiyoDex",
    title: "BiyoDex — Philippine Biodiversity Research Platform",
    description: "Explore Philippine plant records, regions, and the sources behind each finding.",
  },
  robots: process.env.VERCEL_ENV === "preview" ? { index: false, follow: false } : { index: true, follow: true },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><AppShell>{children}</AppShell></body></html>;
}
