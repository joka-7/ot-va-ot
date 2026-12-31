/*
 * The reader's "previous" and "next" buttons, above the text and at its end: each says where it goes.
 * The two rows are the same size, so one size of letters is chosen that fits the names in both.
 *
 * Shared by shas-radar, helech-va-ruach and ot-va-ot: change it in all three (shared-files.sha256).
 */
(function (root) {
  "use strict";

  var SIZES = [0.95, 0.9, 0.85, 0.8, 0.75, 0.7]; // rem
  var LARGEST_IN_TWO_LINES = 0.8; // larger letters would make a button of two lines taller than the others

  // `measure(size)` -> {lines, cut}: how many lines the name takes, and whether a word is wider than its room.
  // -> the largest letters the name fits in, or 0 when it is too long for all of them.
  function placeSize(measure) {
    for (var i = 0; i < SIZES.length; i++) {
      var measured = measure(SIZES[i]);
      if (!measured.cut && measured.lines <= (SIZES[i] > LARGEST_IN_TWO_LINES ? 1 : 2)) return SIZES[i];
    }
    return 0;
  }

  // reader: the element that holds the `.reader-prev` and `.reader-next` buttons, each with a `.reader-step-place`.
  function create(reader) {
    var steps = [".reader-prev", ".reader-next"].map(function (selector) {
      var buttons = Array.prototype.slice.call(reader.querySelectorAll(selector));
      return {
        buttons: buttons,
        places: buttons.map(function (button) { return button.querySelector(".reader-step-place"); }),
        names: [],
      };
    });
    var widths = "";

    function smallest(place, name) {
      place.textContent = name;
      return placeSize(function (size) {
        place.style.fontSize = size + "rem";
        return {
          lines: Math.round(place.offsetHeight / parseFloat(getComputedStyle(place).lineHeight)),
          cut: place.scrollWidth > place.clientWidth,
        };
      });
    }

    // The first of the names that fits both rows; a last one that does not is cut with an ellipsis.
    function chooseName(step) {
      var size = 0;
      step.names.some(function (name) {
        size = Math.min.apply(null, step.places.map(function (place) { return smallest(place, name); }));
        return size > 0;
      });
      return step.names.length ? size || SIZES[SIZES.length - 1] : SIZES[0];
    }

    function currentWidths() {
      return steps.map(function (step) {
        return step.buttons.map(function (button) { return button.clientWidth; }).join();
      }).join();
    }

    function fit() {
      widths = currentWidths();
      reader.classList.add("is-fitting-steps"); // so that a name too long is seen, and not cut
      var size = Math.min.apply(null, steps.map(chooseName));
      reader.classList.remove("is-fitting-steps");
      steps.forEach(function (step) {
        step.places.forEach(function (place) { place.style.fontSize = size + "rem"; });
      });
    }

    // The button of the commentaries comes and goes beside them, and a phone turns.
    var observer = new ResizeObserver(function () { if (currentWidths() !== widths) fit(); });
    steps.forEach(function (step) { step.buttons.forEach(function (button) { observer.observe(button); }); });
    if (document.fonts) document.fonts.addEventListener("loadingdone", fit);

    return {
      // Each is the names of the place the button opens, the fullest first, or null when there is nowhere to go.
      show: function (previous, next) {
        [previous, next].forEach(function (names, index) {
          var step = steps[index];
          step.names = names || [];
          step.buttons.forEach(function (button) { button.disabled = !names; });
          if (!names) step.places.forEach(function (place) { place.textContent = ""; });
        });
        fit();
      },
    };
  }

  root.ReaderSteps = { create: create, placeSize: placeSize };
})(window);
