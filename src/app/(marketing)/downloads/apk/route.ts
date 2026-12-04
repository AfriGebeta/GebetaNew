export const dynamic = "force-dynamic";
import { NextRequest, NextResponse } from "next/server";
import { getApkRelease } from "@/lib/downloads/apk-release";
import { track } from "@/lib/downloads/track";

export async function GET(req: NextRequest) {
    const release = await getApkRelease();
    if (!release) {
        return NextResponse.redirect(new URL("/downloads", req.url), { status: 302 });
    }

    try {
        await track(req, "android-apk");
    } catch (err) {
        console.error("[downloads] failed to record click", err);
    }

    return NextResponse.redirect(release.url, {
        status: 302,
        headers: { "cache-control": "no-store" },
    });
}
