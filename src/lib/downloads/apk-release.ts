export const RELEASES_BASE_URL = (
    process.env.RELEASES_BASE_URL || "https://minio.traffic.gebeta.app/traffic-app-public/releases/android"
).replace(/\/+$/, "");

export interface ApkRelease {
    versionCode: number;
    versionName: string;
    url: string;
    size: number;
    sha256: string;
    notes: string;
    built: string;
}

const RELEASE_REVALIDATE_SECONDS = 60; 

let lastGood: ApkRelease | null = null;

export async function getApkRelease(): Promise<ApkRelease | null> {
    try {
        const res = await fetch(`${RELEASES_BASE_URL}/latest.json`, {
            next: { revalidate: RELEASE_REVALIDATE_SECONDS },
        });
        if (res.status === 404) {
            lastGood = null;
            return null;
        }
        if (!res.ok) throw new Error(`latest.json HTTP ${res.status}`);
        const m = await res.json();
        const file = typeof m?.file === "string" ? m.file.replace(/^.*\//, "") : "";
        const versionCode = Number(m?.version_code);
        if (!file.endsWith(".apk") || !Number.isInteger(versionCode) || versionCode <= 0) {
            throw new Error("latest.json is missing a valid file or version_code");
        }
        lastGood = {
            versionCode,
            versionName: String(m.version_name || versionCode),
            url: `${RELEASES_BASE_URL}/${encodeURIComponent(file)}`,
            size: Number(m.size) || 0,
            sha256: /^[0-9a-f]{64}$/i.test(m.sha256 || "") ? m.sha256.toLowerCase() : "",
            notes: String(m.notes || "").trim(),
            built: String(m.built || ""),
        };
        return lastGood;
    } catch (err) {
        console.error("[downloads] failed to read latest.json, keeping last good release", err);
        return lastGood;
    }
}
