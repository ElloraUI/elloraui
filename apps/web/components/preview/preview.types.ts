import type { ReactNode } from "react";

export interface PreviewProps {
  title: string;
  children: ReactNode;
  className?: string;
}

export interface PreviewHeaderProps {
  title: string;
}

export interface PreviewCanvasProps {
  children: ReactNode;
}