import type { Metadata, Viewport } from "next";

import { siteMetadata } from "@/config/metadata";

import { AnnouncementBootstrap } from "@/components/marketing/announcement/announcement-bootstrap";
import { ThemeProvider } from "@/components/providers/theme-provider";

import { fontMono, fontSans } from "@/lib/fonts";

import "./globals.css";

export const metadata: Metadata = siteMetadata;

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0b" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth">
      <body
        className={`${fontSans.variable} ${fontMono.variable} bg-background font-sans text-foreground antialiased`}
      >
        <AnnouncementBootstrap />

        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}