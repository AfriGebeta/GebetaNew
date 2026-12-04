import { NextRequest } from "next/server";
import { initDownloadTables, recordClick } from "@/lib/downloads/db";

export const BOT_RE =
    /googlebot|bingbot|yandexbot|duckduckbot|baiduspider|applebot|ahrefsbot|semrushbot|mj12bot|dotbot|petalbot|facebookexternalhit|facebot|linkedinbot|twitterbot|telegrambot|discordbot|slackbot|whatsapp\/|skypeuripreview|bingpreview|embedly|redditbot|pinterestbot|crawler|crawling|spider|slurp|headless|phantomjs|puppeteer|playwright|curl\/|wget|python-requests|go-http-client|java\/|libwww|httpclient|monitoring|uptime|pingdom|lighthouse|\+https?:\/\//i;

const IN_APP_BROWSERS: [RegExp, string][] = [
    [/musical_ly|bytedancewebview|aweme|tiktok|bytelocale/i, "tiktok"],
    [/instagram/i, "instagram"],
    [/FBAN|FBAV|FB_IAB|FB4A/i, "facebook"],
    [/LinkedInApp|LIAuthLibrary/i, "linkedin"],
    [/TelegramWebview/i, "telegram"],
    [/Snapchat/i, "snapchat"],
    [/TwitterAndroid|TwitterIphone/i, "twitter"],
    [/Pinterest/i, "pinterest"],
];

function detectInAppBrowser(userAgent: string) {
    for (const [re, name] of IN_APP_BROWSERS) {
        if (re.test(userAgent)) return name;
    }
    return "";
}

export function detectPlatform(userAgent: string) {
    if (/android/i.test(userAgent)) {
        return "android";
    }
    if (/iPad|iPhone|iPod/.test(userAgent) || /Macintosh/.test(userAgent)) {
        return "ios";
    }

    return "other";
}

function pick(params: URLSearchParams, keys: string[]) {
    for (const key of keys) {
        const value = params.get(key);
        if (value) return value.slice(0, 200);
    }
    return "";
}

function referrerHost(referrer: string) {
    try {
        return new URL(referrer).hostname.replace(/^www\./, "");
    } catch {
        return "";
    }
}

export async function track(req: NextRequest, platform: string) {
    const params = req.nextUrl.searchParams;
    const userAgent = req.headers.get("user-agent") || "";
    const referrer = req.headers.get("referer") || "";

    const tagged = pick(params, ["utm_source", "source", "src", "ref", "s"]);
    const inApp = detectInAppBrowser(userAgent);
    const host = referrerHost(referrer);
    const source = tagged || inApp || host || "direct";
    const sourceType = tagged ? "tag" : inApp ? "in-app" : host ? "referrer" : "unknown";

    await initDownloadTables();
    await recordClick({
        platform,
        source: source.toLowerCase(),
        sourceType,
        medium: pick(params, ["utm_medium", "medium", "m"]).toLowerCase(),
        campaign: pick(params, ["utm_campaign", "campaign", "c"]).toLowerCase(),
        content: pick(params, ["utm_content", "content", "ad"]).toLowerCase(),
        referrer: referrer.slice(0, 500),
        landedOn: req.nextUrl.search.slice(0, 500),
        userAgent: userAgent.slice(0, 500),
        country: req.headers.get("cf-ipcountry") || req.headers.get("x-vercel-ip-country") || "",
        ip: (req.headers.get("x-forwarded-for") || "").split(",")[0].trim(),
        isBot: BOT_RE.test(userAgent) || !userAgent,
    });
}
