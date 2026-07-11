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