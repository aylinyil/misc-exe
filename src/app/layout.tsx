import type { Metadata } from "next";
import { site } from "@/config/site";
import "@fontsource/press-start-2p/latin-400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: site.name + " · Software-Archiv",
  description: site.description,
  openGraph: { type: "website", title: site.name, description: site.description, locale: "de_DE" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang={site.language}>
      <body>{children}</body>
    </html>
  );
}
