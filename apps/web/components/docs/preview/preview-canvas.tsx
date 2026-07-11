import { PreviewCanvasProps } from "./preview.types";

export function PreviewCanvas({
  children,
}: PreviewCanvasProps) {
  return (
    <div
      className="
        flex
        min-h-[360px]
        items-center
        justify-center
        rounded-b-3xl
        bg-white
        p-12
      "
    >
      {children}
    </div>
  );
}