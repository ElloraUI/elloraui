import { llmsFullText } from "@/content.generated/llms-full";

export const dynamic = "force-static";

export function GET() {
  return new Response(llmsFullText, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
