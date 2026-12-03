import type { Metadata } from "next";
import { getApkRelease } from "@/lib/downloads/apk-release";

export const revalidate = 60;

export const metadata: Metadata = {
    title: "Download Gebeta Maps for Android",
    description: "Download the Gebeta Maps APK for Android directly, without the Play Store.",
    alternates: { canonical: "/downloads" },
};

const PLAY_STORE_LINK = "https://play.google.com/store/apps/details?id=co.gebeta.apps.android.map";

function formatSize(bytes: number) {
    if (bytes <= 0) return "";
    return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function formatDate(iso: string) {
    const d = new Date(iso);
    return Number.isNaN(d.getTime())
        ? ""
        : d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "Africa/Addis_Ababa" });
}

const STEPS = [
    "Tap Download APK and wait for it to finish.",
    "Open the downloaded file from your notifications or Downloads folder.",
    "If Android asks, allow your browser to install unknown apps, then go back.",
    "Tap Install. Gebeta Maps opens like any other app.",
];

export default async function DownloadsPage() {
    const release = await getApkRelease();
    const details = release
        ? [`Version ${release.versionName}`, formatSize(release.size), formatDate(release.built)].filter(Boolean).join(" · ")
        : "";

    return (
        <main className="mx-auto w-full max-w-2xl px-5 pb-24 pt-32 md:pt-40">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground md:text-4xl">Gebeta Maps for Android</h1>
            <p className="mt-3 text-base text-muted-foreground">
                Download the app directly as an APK. Same app as on the Play Store.
            </p>

            {release ? (
                <section className="mt-10 rounded-2xl border border-border bg-card p-6">
                    <p className="text-sm text-muted-foreground">{details}</p>
                    <a
                        href="/downloads/apk"
                        className="mt-4 inline-flex items-center justify-center rounded-full bg-primary px-6 py-3 text-[15px] font-medium text-primary-foreground shadow-btn-primary transition-colors hover:bg-primary/90"
                    >
                        Download APK
                    </a>
                    {release.notes && (
                        <div className="mt-6">
                            <h2 className="text-sm font-medium text-foreground">What&apos;s new</h2>
                            <p className="mt-2 whitespace-pre-line text-sm text-muted-foreground">{release.notes}</p>
                        </div>
                    )}
                </section>
            ) : (
                <section className="mt-10 rounded-2xl border border-border bg-card p-6">
                    <p className="text-sm text-muted-foreground">
                        The direct download isn&apos;t available right now. You can get Gebeta Maps from the Play Store.
                    </p>
                </section>
            )}

            <section className="mt-10">
                <h2 className="text-lg font-medium text-foreground">How to install</h2>
                <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
                    {STEPS.map((step) => (
                        <li key={step}>{step}</li>
                    ))}
                </ol>
            </section>

            <p className="mt-10 text-sm text-muted-foreground">
                Prefer the store?{" "}
                <a href={PLAY_STORE_LINK} className="text-foreground underline underline-offset-2">
                    Get it on Google Play
                </a>
            </p>
        </main>
    );
}
