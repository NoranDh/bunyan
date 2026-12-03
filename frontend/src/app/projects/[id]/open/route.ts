import { NextResponse, type NextRequest } from "next/server";
import { PROJECT_COOKIE } from "@/lib/project";

const PAGES = new Set(["/dashboard", "/todo", "/procurement", "/schedule"]);

/** Make a project the open one, then go to the requested page (dashboard by default). */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const to = request.nextUrl.searchParams.get("to") ?? "/dashboard";
  const response = NextResponse.redirect(new URL(PAGES.has(to) ? to : "/dashboard", request.url));
  response.cookies.set(PROJECT_COOKIE, id, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 365 });
  return response;
}
