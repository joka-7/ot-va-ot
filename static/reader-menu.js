/*
 * The "⋯" of the reader: the buttons above the text gathered in one menu, each with its name.
 *
 * The buttons themselves stay in the page and do the work; `is-tidy` on the reader hides them
 * (static/styles.css) and an entry of the menu presses its button. The last entry puts the buttons back
 * on the page in place of the menu; the small arrow beside the page's name, or the settings, gathers them
 * again. The choice is remembered on this device.
 *
 * Shared by shas-radar, helech-va-ruach and ot-va-ot: change it in all three (shared-files.sha256).
 */
(function (root) {
  "use strict";

  // options: storage() -> localStorage (a call, since only reading it can throw), key, reader (the element
  // that gets `is-tidy`), menu (the <details>), panel (the element for the entries), entries (a list of
  // {button, label, sign}: the label is a key for text(), the sign stands in for a button with no
  // drawing), hide (the arrow that gathers the buttons), setting (the checkbox that shows them),
  // text(key) -> label.
  function create(options) {
    function buttonsShown() {
      try {
        return options.storage().getItem(options.key) === "1";
      } catch (err) {
        return false; // storage blocked: the menu is the default
      }
    }

    function apply(shown) {
      options.reader.classList.toggle("is-tidy", !shown);
      options.setting.checked = shown;
    }

    function choose(shown) {
      try {
        if (shown) options.storage().setItem(options.key, "1");
        else options.storage().removeItem(options.key);
      } catch (err) {
        /* it holds until the page is closed */
      }
      apply(shown);
    }

    function row(icon, label, onClick) {
      var node = document.createElement("button");
      node.type = "button";
      node.className = "reader-more-entry";
      icon.setAttribute("aria-hidden", "true");
      var name = document.createElement("span");
      name.textContent = label;
      node.append(icon, name);
      node.addEventListener("click", function () {
        options.menu.open = false;
        // After this tap is over: a tap outside a button's own panel closes that panel.
        setTimeout(onClick, 0);
      });
      return node;
    }

    function sign(text) {
      var node = document.createElement("span");
      node.className = "reader-more-sign";
      node.textContent = text;
      return node;
    }

    function draw() {
      options.panel.textContent = "";
      options.entries.forEach(function (entry) {
        if (entry.button.closest("[hidden]")) return; // not offered on this page
        var drawing = entry.button.querySelector("svg");
        var node = row(drawing ? drawing.cloneNode(true) : sign(entry.sign), options.text(entry.label), function () {
          entry.button.click();
        });
        var pressed = entry.button.getAttribute("aria-pressed");
        if (pressed !== null) node.setAttribute("aria-pressed", pressed);
        options.panel.appendChild(node);
      });
      var last = row(sign("+"), options.text("reader.more.show"), function () {
        choose(true);
        options.hide.focus({ preventScroll: true });
      });
      last.classList.add("reader-more-last");
      options.panel.appendChild(last);
    }

    options.hide.addEventListener("click", function () {
      choose(false);
      options.menu.querySelector("summary").focus({ preventScroll: true });
    });
    options.setting.addEventListener("change", function () { choose(options.setting.checked); });
    options.menu.addEventListener("toggle", function () {
      if (options.menu.open) draw();
    });
    document.addEventListener("click", function (event) {
      if (!options.menu.contains(event.target)) options.menu.open = false;
    });
    options.menu.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || !options.menu.open) return;
      options.menu.open = false;
      options.menu.querySelector("summary").focus();
    });
    apply(buttonsShown());
  }

  root.ReaderMenu = { create: create };
})(window);
