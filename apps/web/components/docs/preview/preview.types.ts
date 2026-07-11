import { ReactNode } from "react";

export interface PreviewProps {
  title?: string;
  description?: string;
  children: ReactNode;
}

export interface PreviewHeaderProps {
  title?: string;
  description?: string;
}

export interface PreviewToolbarProps {
  children?: ReactNode;
}

export interface PreviewCanvasProps {
  children: ReactNode;
}

export interface PreviewActionProps {
  onClick?: () => void;
}

export interface PreviewDeviceProps {
  value?: "desktop" | "tablet" | "mobile";
  onChange?: (value: "desktop" | "tablet" | "mobile") => void;
}

export interface PreviewCodeProps {
  code: string;
}