import type { ReactNode } from "react";

import { MotionProvider } from "@/components/providers";

interface MarketingLayoutProps {
  children: ReactNode;
}

export default function MarketingLayout({
  children,
}: MarketingLayoutProps) {
  return <MotionProvider>{children}</MotionProvider>;
}