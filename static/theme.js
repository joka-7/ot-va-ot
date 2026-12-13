/* The colour theme the visitor chose in the settings: "light", "dark", or none, which follows the
 * device. Loaded in the <head>, right after the stylesheet, so the page is drawn once, in the right
 * colours. The stylesheet's dark colours sit in `@media (prefers-color-scheme: dark)` rules: a chosen
 * theme makes those rules always apply ("all") or never ("not all"), and sets `color-scheme` for the
 * browser's own controls. Without a choice nothing is touched.
 */
(function () {
  "use strict";

  var KEY = "pasuk-leshem:theme";
  var root = document.documentElement;
  var darkRules = []; // {rule, media}: each dark rule and the condition it was written with
  var metas = [];

  function stored() {
    try {
      var value = localStorage.getItem(KEY);
      return value === "light" || value === "dark" ? value : "";
    } catch (err) {
      return "";
    }
  }

  function collect() {
    Array.prototype.forEach.call(document.styleSheets, function (sheet) {
      var rules;
      try {
        rules = sheet.cssRules;
      } catch (err) {
        return; // another site's stylesheet (the fonts): nothing of ours to change
      }
      Array.prototype.forEach.call(rules, function (rule) {
        if (rule.media && /prefers-color-scheme:\s*dark/.test(rule.media.mediaText)) {
          darkRules.push({ rule: rule, media: rule.media.mediaText });
        }
      });
    });
    Array.prototype.forEach.call(document.querySelectorAll('meta[name="theme-color"]'), function (meta) {
      metas.push({ meta: meta, media: meta.getAttribute("media") || "", dark: /dark/.test(meta.getAttribute("media") || "") });
    });
  }

  function apply(choice) {
    root.style.colorScheme = choice;
    darkRules.forEach(function (entry) {
      entry.rule.media.mediaText = choice === "dark" ? "all" : choice === "light" ? "not all" : entry.media;
    });
    metas.forEach(function (entry) {
      var shown = choice === "" ? entry.media : (choice === "dark") === entry.dark ? "all" : "not all";
      entry.meta.setAttribute("media", shown);
    });
  }

  collect();
  apply(stored());

  window.ThemeChoice = {
    get: stored,
    set: function (choice) {
      var next = choice === "light" || choice === "dark" ? choice : "";
      try {
        if (next) localStorage.setItem(KEY, next);
        else localStorage.removeItem(KEY);
      } catch (err) {
        /* the choice holds until the page is reloaded */
      }
      apply(next);
    }
  };
})();
