/*
 * Installing the site on the home screen. A row says how things stand: "installed" where there is a sign
 * that it is, and otherwise a button, which installs where the browser offers to and where it does not,
 * says how to do it by hand once pressed. It stands on top of the settings and in the menu of the apps, in every element with `data-install-row`. A bar also offers it
 * once, on the third day the site is used, so it does not come with the guide or the offline offer.
 *
 * The signs: the page is open as the installed app, the browser says it was just installed, or it answers
 * so when asked (Chrome only, by the manifest's `related_applications`, which also names the sibling apps).
 * The first two are remembered, since a tab cannot see them; a browser that offers to install the site
 * says it is no longer installed.
 *
 * Shared by shas-radar, helech-va-ruach and ot-va-ot: change it in all three (shared-files.sha256).
 */
(function (root) {
  "use strict";

  var DAY_OF_OFFER = 3;
  var OFFERED = "done";
  var PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 8.5v7M8.5 12h7"/></svg>';

  // What to keep ("<days of use>|<the last of them>", or OFFERED) and whether to show the bar now.
  function nextState(stored, today) {
    if (stored === OFFERED) return { keep: OFFERED, show: false };
    var parts = (stored || "").split("|");
    var days = Number(parts[0]) || 0;
    if (parts[1] === today) return { keep: stored, show: false };
    if (days + 1 >= DAY_OF_OFFER) return { keep: OFFERED, show: true };
    return { keep: days + 1 + "|" + today, show: false };
  }

  // signs: {inside: open as the installed app, offered: the browser offers to install it, known: it was
  // seen installed on this device}.
  function rowState(signs) {
    if (signs.inside) return "inside";
    if (signs.offered) return "offered";
    return signs.known ? "installed" : "manual";
  }

  // The addresses (origins) of the apps the browser found installed; `apps` as it answers them.
  function originsOf(apps, base) {
    return apps.filter(function (app) { return app.platform === "webapp" && app.url; })
      .map(function (app) { return new URL(app.url, base).origin; });
  }

  // options: storage() -> localStorage; key, the entry of the bar; installedKey, the entry of the sign;
  // inside, whether the page is open as the installed app; howKey, the key of how it is done by hand;
  // help() shows that step by step; apps, the list whose links lead to the sibling apps; text(key) -> label.
  function create(options) {
    var bar = document.getElementById("install-offer");
    var menuButton = document.getElementById("apps-btn");
    var prompt = null; // the browser's own offer, good for one use
    var offered = false;
    var found = []; // the apps the browser says are installed

    function known() {
      try {
        return options.storage().getItem(options.installedKey) === "1";
      } catch (err) {
        return false;
      }
    }

    function remember(installed) {
      try {
        if (installed) options.storage().setItem(options.installedKey, "1");
        else options.storage().removeItem(options.installedKey);
      } catch (err) {
        /* storage blocked: known until the page is closed at most */
      }
    }

    function state() {
      return rowState({ inside: options.inside, offered: offered, known: known() || found.indexOf(root.location.origin) >= 0 });
    }

    function install() {
      if (!prompt) {
        options.help();
        return;
      }
      prompt.prompt(); // an answer of yes comes back as `appinstalled`
      prompt = null;
    }

    function make(tag, className, words) {
      var node = document.createElement(tag);
      node.className = className;
      if (words) node.textContent = words;
      return node;
    }

    function button(className, words, onClick) {
      var node = make("button", className, words);
      node.type = "button";
      node.addEventListener("click", onClick);
      return node;
    }

    function fill(row, now) {
      // The menu of the apps would stay open over what comes next.
      function then(action) {
        return function () {
          if (menuButton.getAttribute("aria-expanded") === "true") menuButton.click();
          action();
        };
      }
      row.textContent = "";
      if (now === "offered" || now === "manual") {
        // By hand, the steps are added under the button, which stays: a menu closes on a click outside
        // it, and a button taken out of the page would count as one.
        var offer = button("install-now", "", now === "offered" ? then(install) : function () {
          if (row.querySelector(".install-how")) return;
          var how = make("div", "install-how", options.text(options.howKey));
          how.setAttribute("role", "status");
          row.appendChild(how);
        });
        offer.innerHTML = PLUS;
        offer.append(make("span", "", options.text("install.menu")), make("b", "", options.text("install.go")));
        row.appendChild(offer);
        return;
      }
      var done = make("div", "install-done");
      done.appendChild(make("strong", "", options.text("install.installed")));
      if (now === "installed") done.appendChild(button("install-missing", options.text("install.missing"), then(options.help)));
      row.appendChild(done);
    }

    function refresh() {
      var now = state();
      Array.prototype.forEach.call(document.querySelectorAll("[data-install-row]"), function (row) { fill(row, now); });
      if (now === "inside" || now === "installed") bar.hidden = true;
      Array.prototype.forEach.call(options.apps.querySelectorAll("a"), function (link) {
        var name = link.querySelector(".settings-app-name");
        if (found.indexOf(new URL(link.href).origin) >= 0) name.dataset.installed = options.text("install.badge");
        else delete name.dataset.installed;
      });
    }

    document.getElementById("install-offer-open").addEventListener("click", function () {
      bar.hidden = true;
      install();
    });
    document.getElementById("install-offer-no").addEventListener("click", function () { bar.hidden = true; });
    root.addEventListener("beforeinstallprompt", function (event) {
      event.preventDefault();
      prompt = event;
      offered = true;
      remember(false);
      refresh();
    });
    root.addEventListener("appinstalled", function () {
      prompt = null;
      offered = false;
      remember(true);
      refresh();
    });

    if (options.inside) remember(true);
    if (root.navigator.getInstalledRelatedApps) {
      root.navigator.getInstalledRelatedApps().then(function (apps) {
        found = originsOf(apps, root.location.href);
        refresh();
      }).catch(function () { /* not answered here: nothing is shown as installed because of it */ });
    }
    refresh();

    if (state() !== "inside" && state() !== "installed") {
      try {
        var day = nextState(options.storage().getItem(options.key), new Date().toDateString());
        options.storage().setItem(options.key, day.keep);
        bar.hidden = !day.show;
      } catch (err) {
        /* it could not be remembered, so the bar would come back on every visit */
      }
    }

    return { refresh: refresh, state: state };
  }

  var api = { create: create, nextState: nextState, rowState: rowState, originsOf: originsOf };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.InstallOffer = api;
})(typeof window !== "undefined" ? window : globalThis);
