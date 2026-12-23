// The "check for an update" part of the settings, which only the app has.
import { checkForUpdate } from "./update.js";

const TEXT = {
  he: { heading: "עדכון האפליקציה", check: "בדיקת עדכון", checking: "בודק…", current: "הגרסה עדכנית", get: "להורדת גרסה", failed: "לא הצלחנו לבדוק" },
  en: { heading: "App update", check: "Check for an update", checking: "Checking…", current: "You're up to date", get: "Download version", failed: "Couldn't check" },
};

/** Adds the section after the Drive one. Nothing is checked until the visitor taps. */
export function addUpdateSection(deps) {
  const after = document.getElementById("drive-section");
  if (!after) throw new Error("The settings no longer have #drive-section");
  const section = document.createElement("section");
  section.className = "settings-section";
  const heading = document.createElement("h3");
  heading.className = "settings-section-title";
  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy";
  section.append(heading, button);
  after.after(section);

  const text = () => TEXT[document.documentElement.lang] ?? TEXT.en;
  let found = null;
  const label = () => {
    heading.textContent = text().heading;
    button.textContent = found ? `${text().get} ${found.version}` : text().check;
  };
  label();
  new MutationObserver(label).observe(document.documentElement, { attributeFilter: ["lang"] });

  button.addEventListener("click", async () => {
    if (found) {
      window.open(found.url, "_blank");
      return;
    }
    button.textContent = text().checking;
    try {
      const latest = await checkForUpdate(deps);
      found = latest.newer ? latest : null;
      label();
      if (!latest.newer) button.textContent = text().current;
    } catch (err) {
      console.warn("Update check failed", err);
      button.textContent = text().failed;
    }
  });
}
