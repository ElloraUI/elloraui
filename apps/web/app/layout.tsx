import type { Metadata } from "next";
import { Geist_Mono, Instrument_Sans } from "next/font/google";

import { siteMetadata } from "@/config/metadata";

import { ThemeProvider } from "@/components/providers/theme-provider";

import "./globals.css";

const instrumentSans = Instrument_Sans({
  variable: "--font-instrument",
  style: ["normal", "italic"],
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = siteMetadata;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${instrumentSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}