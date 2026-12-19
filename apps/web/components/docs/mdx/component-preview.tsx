import type { ReactNode } from "react";

import { CodeBlock } from "../code/code-block";

import {
  PreviewTabs,
  type PreviewStage,
} from "./preview-tabs";

interface ComponentPreviewProps {
  children: ReactNode;
  /** Source shown in the Code tab. Without it, only the preview canvas renders. */
  code?: string;
  filename?: string;
  language?: string;
  label?: string;
  className?: string;
  /**
   * Preview framing: `center` for standard controls, `fill` for edge-to-edge
   * visuals such as hero backgrounds and sections, `scroll` for tall content.
   */
  stage?: PreviewStage;
}

/**
 * Framed live demo with Preview | Code tabs. Usage in MDX:
 *
 *   <ComponentPreview
 *     stage="center"
 *     code={`<Button>Click</Button>`}
 *     filename="button-demo.tsx"
 *   >
 *     <Button>Click</Button>
 *   </ComponentPreview>
 */
export function ComponentPreview({
  children,
  code,
  filename,
  language = "tsx",
  label,
  className,
  stage = "center",
}: ComponentPreviewProps) {
  return (
    <PreviewTabs
      label={label}
      className={className}
      stage={stage}
      preview={children}
      code={
        code ? (
          <CodeBlock filename={filename ?? "example.tsx"} language={language}>
            {code}
          </CodeBlock>
        ) : undefined
      }
    />
  );
}
