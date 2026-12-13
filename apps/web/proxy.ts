import { type NextRequest, NextResponse } from "next/server";
import { available } from "../../packages/ui/assets";
// The streamed page shell otherwise returns HTML 200 for unknown asset URLs.
const paths = new Set(available.map((a) => a.src));
export function proxy(request: NextRequest) {
	return paths.has(request.nextUrl.pathname)
		? NextResponse.next()
		: new NextResponse(null, { status: 404 });
}
export const config = {
	matcher: ["/art/:path*", "/assets/:path*", "/dev/cat.png"],
};
