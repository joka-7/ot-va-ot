/*
 * The "⋯" of the reader: the buttons above the text gathered in one menu, each with its name.
 *
 * The buttons themselves stay in the page and do the work; `is-tidy` on the reader hides them
 * (static/styles.css) and an entry of the menu presses its button. The small arrow beside the page's name
 * puts the buttons on the page in place of the menu, and gathers them again; so does the settings' switch.
 * The choice is remembered on this device.
 *
 * Shared by shas-radar, helech-va-ruach and ot-va-ot: change it in all three (shared-files.sha256).
 */
(function (root) {
  "use strict";

  // options: storage() -> localStorage (a call, since only reading it can throw), key, reader (the element
  // that gets `is-tidy`), menu (the <details>), panel (the element for the entries), entries (a list of
  // {button, label, sign}: the label is a key for text(), the sign stands in for a button with no
  // drawing), arrow (shows the buttons or gathers them, and is named by what its next tap does), setting
  // (the checkbox that shows them), text(key) -> label.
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
      options.arrow.dataset.i18nAriaLabel = shown ? "reader.more.hide" : "reader.more.show"; // read again when the language changes
      options.arrow.setAttribute("aria-label", options.text(options.arrow.dataset.i18nAriaLabel));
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

    function draw(panel) {
      panel.textContent = "";
      options.entries.forEach(function (entry) {
        if (entry.button.closest("[hidden]")) return; // not offered on this page
        var drawing = entry.button.querySelector("svg");
        var node = row(drawing ? drawing.cloneNode(true) : sign(entry.sign), options.text(entry.label), function () {
          entry.button.click();
        });
        var pressed = entry.button.getAttribute("aria-pressed");
        if (pressed !== null) node.setAttribute("aria-pressed", pressed);
        panel.appendChild(node);
      });
    }

    options.arrow.addEventListener("click", function () {
      choose(options.reader.classList.contains("is-tidy"));
    });
    options.setting.addEventListener("change", function () { choose(options.setting.checked); });
    options.menu.addEventListener("toggle", function () {
      if (options.menu.open) draw(options.panel);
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

    return {
      // The menu as it looks when it is open, to show beside an explanation: a copy with nothing to tap,
      // with the entry of this label marked. The menu itself stays closed.
      picture: function (label) {
        var panel = document.createElement("div");
        draw(panel);
        var copy = panel.cloneNode(true); // without what a tap on an entry does
        copy.inert = true;
        copy.className = "reader-more-picture";
        Array.prototype.forEach.call(copy.children, function (entry) {
          entry.classList.toggle("is-explained", !!label && entry.lastElementChild.textContent === options.text(label));
        });
        return copy;
      },
    };
  }

  root.ReaderMenu = { create: create };
})(window);
