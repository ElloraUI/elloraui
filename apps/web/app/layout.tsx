import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://elloraui.com"),

  title: {
    default: "ElloraUI",
    template: "%s | ElloraUI",
  },

  description:
    "Beautiful, production-ready React components for modern applications.",

  applicationName: "ElloraUI",

  keywords: [
    "React",
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "UI Library",
    "Components",
    "Open Source",
  ],

  authors: [
    {
      name: "Shivam Jha",
    },
  ],

  creator: "Shivam Jha",

  openGraph: {
    title: "ElloraUI",
    description:
      "Beautiful, production-ready React components for modern applications.",
    url: "https://elloraui.com",
    siteName: "ElloraUI",
    locale: "en_US",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "ElloraUI",
    description:
      "Beautiful, production-ready React components for modern applications.",
  },

  robots: {
    index: true,
    follow: true,
  },
};

interface RootLayoutProps {
  children: React.ReactNode;
}

export default function RootLayout({
  children,
}: RootLayoutProps) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
    >
      <body
        className={`${geistSans.variable} ${geistMono.variable}`}
      >
        {children}
      </body>
    </html>
  );
}