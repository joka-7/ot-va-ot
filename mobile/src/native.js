// Loaded by the Android app only, between config.js and the page's other scripts.
import { App } from "@capacitor/app";
import { Filesystem } from "@capacitor/filesystem";
import { LocalNotifications } from "@capacitor/local-notifications";
import { Share } from "@capacitor/share";
import { createNativeGoogleAuth, DEFAULT_SCOPES } from "@joka-07/capacitor-auth";
import { pageFor } from "./app-link.js";
import { googleShim } from "./google-shim.js";
import { saveBundledText } from "./offline-text.js";
import { notificationsFor, reschedule } from "./reminders.js";
import { shareFile } from "./share-file.js";
import { addUpdateSection } from "./update-section.js";

const API_ORIGIN = "https://pasuk-leshem.onrender.com";
const REMINDER_KEY = "pasuk-leshem:reminder-time";
const REMINDER_TEXT = { title: "אות ואות", body: "הגיע זמן הלימוד" };

// The page's own files are inside the app; only the API is on the network.
window.API_BASE = API_ORIGIN;
// The app's own address (https://localhost) means nothing to someone a link is shared with.
window.PAGE_ORIGIN = "https://ot-va-ot.vercel.app";
// Nothing to install and no service worker: the app already holds the page.
localStorage.setItem("pasuk-leshem:installed", "1");
delete Navigator.prototype.serviceWorker;
// The app saves the Tanakh itself (below), so the page need not offer to.
localStorage.setItem("pasuk-leshem:offline-offer", "done");

window.google = googleShim(
  createNativeGoogleAuth({ webClientId: window.GOOGLE_CLIENT_ID, fetchImpl: (...args) => fetch(...args), scopes: DEFAULT_SCOPES }),
);

// The calendar file can't be downloaded here; the page hands it over instead.
window.SHARE_FILE = (name, text) =>
  shareFile({ filesystem: Filesystem, share: Share }, name, text).catch((err) => console.warn("The file could not be shared", err));

// The page offers a reminder of its own only here, where it fires with the app closed.
window.SCHEDULES_REMINDERS = true;

// A WebView has no Notification. The page asks for permission through it; the notifications
// themselves are scheduled below.
let permission = "default";
window.Notification = class {
  static get permission() {
    return permission;
  }

  static async requestPermission() {
    const { display } = await LocalNotifications.requestPermissions();
    permission = display === "granted" ? "granted" : "denied";
    return permission;
  }
};

async function syncReminders() {
  await reschedule(LocalNotifications, notificationsFor(localStorage.getItem(REMINDER_KEY), REMINDER_TEXT));
}

const report = (err) => console.warn("Reminders could not be scheduled", err);

document.addEventListener("reminder-changed", () => syncReminders().catch(report));

LocalNotifications.checkPermissions()
  .then(({ display }) => {
    permission = display === "granted" ? "granted" : "default";
  })
  .catch(report);

// Back walks the page's history, and leaves the app from the first screen.
App.addListener("backButton", ({ canGoBack }) => (canGoBack ? history.back() : App.exitApp())).catch((err) =>
  console.warn("Back button is not handled", err),
);

saveBundledText({ caches, fetchFn: (...args) => fetch(...args) }, { cache: "ot-va-ot-offline-v1", file: "/offline/tanakh.json" }).catch(
  (err) => console.warn("The Tanakh was not saved for offline use", err),
);

addUpdateSection({ app: App, fetchFn: (...args) => fetch(...args), repo: "joka-7/ot-va-ot" });

App.addListener("appUrlOpen", ({ url }) => {
  const page = pageFor(url, "ot-va-ot.vercel.app");
  if (page === null) return;
  const samePage = page.split("#")[0] === location.pathname + location.search;
  location.assign(page);
  // Changing only the hash does not load the page again, and the app reads it on load.
  if (samePage) location.reload();
}).catch((err) => console.warn("Links are not handled", err));
