import { useEffect, useState } from "react";
import { AppState } from "react-native";
import { isAndroid } from "@/shared/lib/platform";

/** Where the Android build publishes itself. The file is replaced in place on every build. */
export const DIRECT_UPDATE_URL = "https://dl.dani.danlab.dev/android/latest.json";
export const DIRECT_APK_URL = "https://dl.dani.danlab.dev/android/dani-dex.apk";

/** The commit this build was made from. CI sets it. Local and dev builds have none and never prompt. */
export const BUILD_SHA = process.env.EXPO_PUBLIC_BUILD_SHA ?? "";

const CHECK_TIMEOUT_MS = 10_000;
const CHECK_INTERVAL_MS = 5 * 60_000;

async function fetchDirectVersion(): Promise<string | null> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CHECK_TIMEOUT_MS);
  try {
    const response = await fetch(`${DIRECT_UPDATE_URL}?t=${Date.now()}`, { signal: controller.signal });
    if (!response.ok) return null;
    const body: unknown = await response.json();
    if (typeof body !== "object" || body === null) return null;
    const sha = (body as { sha?: unknown }).sha;
    return typeof sha === "string" && sha.length >= 7 ? sha : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/** The short commit of a newer directly installed Android build, or null when this build is the newest. */
export function useDirectLatestVersion(): string | null {
  const [latest, setLatest] = useState<string | null>(null);
  useEffect(() => {
    if (!isAndroid || __DEV__) return;
    let last = 0;
    const check = () => {
      if (Date.now() - last < CHECK_INTERVAL_MS) return;
      last = Date.now();
      void fetchDirectVersion().then((version) => {
        setLatest(version && BUILD_SHA && version !== BUILD_SHA ? version.slice(0, 7) : null);
      });
    };
    check();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") check();
    });
    return () => subscription.remove();
  }, []);
  return latest;
}
