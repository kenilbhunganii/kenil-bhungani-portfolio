import { NextResponse, type NextRequest } from "next/server";
export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();
  url.pathname = "/en";
  return NextResponse.redirect(url, 307);
}
export const config = { matcher: ["/"] };
