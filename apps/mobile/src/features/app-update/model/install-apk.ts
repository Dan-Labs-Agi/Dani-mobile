import { File, Paths } from "expo-file-system";
import { getContentUriAsync } from "expo-file-system/legacy";
import * as IntentLauncher from "expo-intent-launcher";
import { Linking } from "react-native";
import { supportLog } from "@/features/support/model/support-log";
import { DIRECT_APK_URL } from "./direct-update";

const GRANT_READ_URI_PERMISSION = 1;
const NEW_TASK = 268435456;

/** Download the newest build and hand it to the system installer. One tap, no browser. */
export async function installDirectApk(): Promise<void> {
  try {
    const target = new File(Paths.cache, "dani-dex-update.apk");
    if (target.exists) target.delete();
    const apk = await File.downloadFileAsync(`${DIRECT_APK_URL}?t=${Date.now()}`, target);
    const expected = Number((await fetch(DIRECT_APK_URL, { method: "HEAD" })).headers.get("content-length"));
    if (expected > 0 && apk.size !== expected) {
      apk.delete();
      throw new Error(`The download was incomplete (${apk.size} of ${expected} bytes).`);
    }
    const contentUri = await getContentUriAsync(apk.uri);
    await IntentLauncher.startActivityAsync("android.intent.action.VIEW", {
      data: contentUri,
      type: "application/vnd.android.package-archive",
      flags: GRANT_READ_URI_PERMISSION | NEW_TASK,
    });
  } catch (error) {
    supportLog.add(
      "warn",
      "app",
      `The in-app install failed: ${error instanceof Error ? error.message : String(error)}`,
    );
    await Linking.openURL(DIRECT_APK_URL);
  }
}
