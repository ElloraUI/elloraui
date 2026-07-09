import { PreviewCanvasProps } from "./preview.types";

export function PreviewCanvas({
  children,
}: PreviewCanvasProps) {
  return (
    <div className="flex min-h-[450px] items-center justify-center p-12">
      {children}
    </div>
  );
}