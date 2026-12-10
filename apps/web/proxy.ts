import { NextResponse, type NextRequest } from "next/server";

/**
 * Poster renders exist only for the local capture script. Keep the route out
 * of production without shipping the dev-only preview UI.
 */
export function proxy(_request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return new NextResponse("Not found", { status: 404 });
  }

  return NextResponse.next();
}

export const config = {
  matcher: "/components/poster/:path*",
};
