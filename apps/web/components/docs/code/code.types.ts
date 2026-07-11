import { ReactNode } from "react";

export interface CodeBlockProps {
  children: ReactNode;
  filename?: string;
  language?: string;
}

export interface CodeHeaderProps {
  filename?: string;
  language?: string;
}

export interface CopyButtonProps {
  value: string;
}

export interface FilenameProps {
  filename: string;
}

export interface TerminalProps {
  children: ReactNode;
  title?: string;
}