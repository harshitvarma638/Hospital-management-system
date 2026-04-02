import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Auth bypassed — no DB connected yet.
export function proxy(req: NextRequest) {
  return NextResponse.next();
}

export default proxy;

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
