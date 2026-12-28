/*
 * Installing the site on the home screen, offered outside the settings: in the menu of the apps, and in a
 * bar shown once, on the third day the site is used, so it does not come with the guide or the offline offer.
 *
 * Shared by shas-radar, helech-va-ruach and ot-va-ot: change it in all three (shared-files.sha256).
 */
(function (root) {
  "use strict";

  var DAY_OF_OFFER = 3;
  var OFFERED = "done";

  // What to keep ("<days of use>|<the last of them>", or OFFERED) and whether to show the bar now.
  function nextState(stored, today) {
    if (stored === OFFERED) return { keep: OFFERED, show: false };
    var parts = (stored || "").split("|");
    var days = Number(parts[0]) || 0;
    if (parts[1] === today) return { keep: stored, show: false };
    if (days + 1 >= DAY_OF_OFFER) return { keep: OFFERED, show: true };
    return { keep: days + 1 + "|" + today, show: false };
  }

  // options: storage() -> localStorage; key, its entry; control, the install button of the settings, hidden
  // where the site is installed already; install(), what that button does.
  function create(options) {
    var bar = document.getElementById("install-offer");
    var entry = document.getElementById("apps-install");
    var menuButton = document.getElementById("apps-btn");

    menuButton.addEventListener("click", function () { entry.hidden = options.control.hidden; });
    entry.addEventListener("click", function () {
      menuButton.click(); // closes the menu
      options.install();
    });
    document.getElementById("install-offer-open").addEventListener("click", function () {
      bar.hidden = true;
      options.install();
    });
    document.getElementById("install-offer-no").addEventListener("click", function () { bar.hidden = true; });
    root.addEventListener("appinstalled", function () { bar.hidden = true; });

    if (options.control.hidden) return;
    try {
      var state = nextState(options.storage().getItem(options.key), new Date().toDateString());
      options.storage().setItem(options.key, state.keep);
      bar.hidden = !state.show;
    } catch (err) {
      /* it could not be remembered, so the bar would come back on every visit */
    }
  }

  var api = { create: create, nextState: nextState };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.InstallOffer = api;
})(typeof window !== "undefined" ? window : globalThis);
