/*
 * אות ואות — the Tanakh on the device, for when the server can't be reached.
 *
 * static/offline/tanakh.json (scripts/build_offline.py) holds every verse; the visitor saves it
 * on the device from the settings (static/app.js), never without asking. This file answers
 * four API calls from it, in the shapes the server gives, so the page needs no other change
 * to keep reading and searching with no network:
 *
 *   GET /api/search   name search: letters, the name in the verse, pairs (app/search.py)
 *   GET /api/phrase   Hebrew text search, with or without niqqud (app/phrase.py)
 *   GET /api/chapter  one chapter (app/reader.py), without Rashi
 *   GET /api/books    the books, with no commentaries or search sources on offer
 *
 * Each function follows its Python namesake line for line; tests/test_offline_engine.py runs
 * both on the same queries and fails if they part. Commentaries, translation and the AI stay
 * on the server.
 */
(function (root) {
  "use strict";

  // --- app/hebrew.py -------------------------------------------------------------------------

  var MARKS = /[\u0591-\u05BD\u05BF-\u05C5\u05C7]/g;
  var MARK_ONE = /^[\u0591-\u05BD\u05BF-\u05C5\u05C7]$/;
  var NON_LETTERS = /[^\u05D0-\u05EA]+/;
  var NON_LETTERS_ALL = /[^\u05D0-\u05EA]+/g;
  var FINALS = { "ך": "כ", "ם": "מ", "ן": "נ", "ף": "פ", "ץ": "צ" };
  var FINALS_RE = /[ךםןףץ]/g;
  var PUNCTUATION_MARKS = "\u05C0\u05C3";

  function stripMarks(text) { return text.replace(MARKS, ""); }
  function lettersOnly(text) { return stripMarks(text).replace(NON_LETTERS_ALL, ""); }
  function normalizeFinals(text) { return text.replace(FINALS_RE, function (c) { return FINALS[c]; }); }
  function normalize(text) { return normalizeFinals(lettersOnly(text)); }

  function words(text) {
    return stripMarks(text).split(NON_LETTERS).filter(Boolean).map(normalizeFinals);
  }

  function isLetter(c) { return c >= "א" && c <= "ת"; }
  function isMark(c) { return MARK_ONE.test(c) && PUNCTUATION_MARKS.indexOf(c) === -1; }

  function markEnd(text, index) {
    var end = index + 1;
    while (end < text.length && isMark(text[end])) end++;
    return end;
  }

  function letterPositions(text) {
    var found = [];
    for (var i = 0; i < text.length; i++) if (isLetter(text[i])) found.push(i);
    return found;
  }

  var GEMATRIA = [[400, "ת"], [300, "ש"], [200, "ר"], [100, "ק"], [90, "צ"], [80, "פ"], [70, "ע"],
    [60, "ס"], [50, "נ"], [40, "מ"], [30, "ל"], [20, "כ"], [10, "י"], [9, "ט"], [8, "ח"], [7, "ז"],
    [6, "ו"], [5, "ה"], [4, "ד"], [3, "ג"], [2, "ב"], [1, "א"]];

  function heNumber(value) {
    if (value <= 0) return String(value);
    var letters = "";
    var remainder = value;
    while (remainder > 0) {
      if (remainder === 15) { letters += "טו"; break; }
      if (remainder === 16) { letters += "טז"; break; }
      for (var i = 0; i < GEMATRIA.length; i++) {
        if (remainder >= GEMATRIA[i][0]) {
          letters += GEMATRIA[i][1];
          remainder -= GEMATRIA[i][0];
          break;
        }
      }
    }
    if (letters.length === 1) return letters + "׳";
    return letters.slice(0, -1) + "״" + letters.slice(-1);
  }

  // A word of a verse that remembers where its letters sit in the raw text (hebrew.Word).
  function Word(text, start, end, positions) {
    this.text = text;
    this.start = start;
    this.end = end;
    this.positions = positions;
  }
  Word.prototype.spanOf = function (needle) {
    var at = this.text.indexOf(needle);
    if (at < 0) return null;
    return [this.positions[at], this.positions[at + needle.length - 1] + 1];
  };

  function wordSpans(text) {
    var result = [];
    var letters = "";
    var positions = [];
    var start = 0;
    var end = 0;
    function flush(at) {
      if (letters) {
        result.push(new Word(normalizeFinals(letters), start, at, positions));
        letters = "";
        positions = [];
      }
    }
    for (var index = 0; index < text.length; index++) {
      var c = text[index];
      if (isLetter(c)) {
        if (!letters) start = index;
        letters += c;
        positions.push(index);
        end = index + 1;
      } else if (isMark(c)) {
        if (letters) end = index + 1;
      } else {
        flush(end);
      }
    }
    flush(end);
    return result;
  }

  // --- app/corpus.py -------------------------------------------------------------------------

  function Corpus(dataset) {
    this.version = dataset.version;
    this.books = [];
    this.verses = [];
    this.chapterSpans = {};
    this.chapterOrder = [];
    this.byLetterPair = {};
    this.byWord = Object.create(null);
    var self = this;
    dataset.books.forEach(function (book, bookIndex) {
      self.books.push({ he: book.he, en: book.en, fr: book.fr, section: book.section, chapters: book.chapters.length });
      book.chapters.forEach(function (chapter, c) {
        var first = self.verses.length;
        chapter.forEach(function (text, v) {
          var letters = normalize(text);
          var wordList = words(text);
          self.verses.push({
            index: self.verses.length,
            bookIndex: bookIndex,
            book: book.he,
            bookEn: book.en,
            bookFr: book.fr,
            section: book.section,
            chapter: c + 1,
            number: v + 1,
            text: text,
            chapterHe: heNumber(c + 1),
            verseHe: heNumber(v + 1),
            ref: book.he + " " + heNumber(c + 1) + ":" + heNumber(v + 1),
            letters: letters,
            first: letters ? letters[0] : "",
            last: letters ? letters[letters.length - 1] : "",
            wordList: wordList,
            wordSet: Array.from(new Set(wordList)),
          });
        });
        self.chapterSpans[bookIndex + "|" + (c + 1)] = [first, self.verses.length];
        self.chapterOrder.push([bookIndex, c + 1]);
      });
    });
    this.verses.forEach(function (verse) {
      if (verse.letters) {
        var key = verse.first + verse.last;
        (self.byLetterPair[key] = self.byLetterPair[key] || []).push(verse.index);
      }
      verse.wordSet.forEach(function (word) {
        (self.byWord[word] = self.byWord[word] || []).push(verse.index);
      });
    });
  }

  Corpus.prototype.bookIndexes = function (scope) {
    scope = (scope || "").trim();
    if (!scope) return null;
    var chosen = {};
    var any = false;
    this.books.forEach(function (book, index) {
      if (scope === book.section || scope === book.he) { chosen[index] = true; any = true; }
    });
    if (!any) throw new ApiError(400, "unknown_scope", PHRASE_ERRORS.unknown_scope);
    return chosen;
  };

  Corpus.prototype.letterMatches = function (first, last) { return this.byLetterPair[first + last] || []; };
  Corpus.prototype.exactWordMatches = function (name) { return this.byWord[name] || []; };

  Corpus.prototype.partialWordMatches = function (name) {
    var exact = new Set(this.exactWordMatches(name));
    return this.verses.filter(function (verse) {
      return !exact.has(verse.index) && verse.wordSet.some(function (word) { return word.indexOf(name) !== -1; });
    }).map(function (verse) { return verse.index; });
  };

  Corpus.prototype.phraseMatches = function (nameWords, partial) {
    var self = this;
    if (!partial) {
      return (this.byWord[nameWords[0]] || []).filter(function (i) { return hasRun(self.verses[i].wordList, nameWords, false); });
    }
    var exact = new Set(this.phraseMatches(nameWords, false));
    return this.verses.filter(function (verse) {
      return !exact.has(verse.index) && hasRun(verse.wordList, nameWords, true);
    }).map(function (verse) { return verse.index; });
  };

  Corpus.prototype.neighbour = function (verse, offset) {
    var target = verse.index + offset;
    if (target < 0 || target >= this.verses.length) return null;
    var candidate = this.verses[target];
    return candidate.bookIndex === verse.bookIndex ? candidate : null;
  };

  function hasRun(verseWords, nameWords, inside) {
    for (var start = 0; start + nameWords.length <= verseWords.length; start++) {
      var all = true;
      for (var k = 0; k < nameWords.length; k++) {
        var word = verseWords[start + k];
        if (inside ? word.indexOf(nameWords[k]) === -1 : word !== nameWords[k]) { all = false; break; }
      }
      if (all) return true;
    }
    return false;
  }

  // --- app/search.py -------------------------------------------------------------------------

  var DEFAULT_LIMIT = 100;
  var MAX_LIMIT = 500;
  var MAX_NAMES = 3;
  var PAIR_LIMIT = 50;
  var SEPARATORS = ",،;";

  function ApiError(status, code, message) {
    this.status = status;
    this.code = code;
    this.message = message;
  }

  function parseName(raw) {
    var text = raw.trim();
    var letters = normalize(text);
    if (!letters) throw new ApiError(400, "invalid_name", "יש להזין שם באותיות עבריות");
    return {
      raw: text,
      normalized: letters,
      first: letters[0],
      last: letters[letters.length - 1],
      words: words(text),
    };
  }

  function matchesLetters(name, verse) {
    return Boolean(verse.letters) && verse.first === name.first && verse.last === name.last;
  }

  function letterHighlights(verse) {
    var positions = letterPositions(verse.text);
    if (!positions.length) return [];
    var first = positions[0];
    var last = positions[positions.length - 1];
    var highlights = [{ start: first, end: markEnd(verse.text, first), kind: "first" }];
    if (last !== first) highlights.push({ start: last, end: markEnd(verse.text, last), kind: "last" });
    return highlights;
  }

  function nameHighlights(verse, name) {
    if (name.words.length > 1) return phraseHighlights(verse, name.words);
    var highlights = [];
    wordSpans(verse.text).forEach(function (word) {
      var span = word.spanOf(name.normalized);
      if (span) highlights.push({ start: span[0], end: markEnd(verse.text, span[1] - 1), kind: "name" });
    });
    return highlights;
  }

  function phraseHighlights(verse, nameWords) {
    var spans = wordSpans(verse.text);
    var highlights = [];
    for (var start = 0; start + nameWords.length <= spans.length; start++) {
      var found = [];
      for (var k = 0; k < nameWords.length; k++) {
        var span = spans[start + k].spanOf(nameWords[k]);
        if (span) found.push(span);
      }
      if (found.length < nameWords.length) continue;
      found.forEach(function (s) { highlights.push({ start: s[0], end: markEnd(verse.text, s[1] - 1), kind: "name" }); });
    }
    return highlights;
  }

  function serialize(verse, highlights) {
    return {
      book: { he: verse.book, en: verse.bookEn, fr: verse.bookFr },
      section: verse.section,
      chapter: verse.chapter,
      verse: verse.number,
      chapterHe: verse.chapterHe,
      verseHe: verse.verseHe,
      ref: verse.ref,
      text: verse.text,
      highlights: (highlights || []).slice().sort(function (a, b) { return a.start - b.start; }),
      rashi: "",
    };
  }

  function searchName(corpus, name, limit) {
    var letterIds = corpus.letterMatches(name.first, name.last);
    var exactIds, partialIds;
    if (name.words.length > 1) {
      exactIds = corpus.phraseMatches(name.words, false);
      partialIds = corpus.phraseMatches(name.words, true);
    } else {
      exactIds = corpus.exactWordMatches(name.normalized);
      partialIds = corpus.partialWordMatches(name.normalized);
    }
    function group(ids, highlighter) {
      return {
        total: ids.length,
        verses: ids.slice(0, limit).map(function (i) { return serialize(corpus.verses[i], highlighter(corpus.verses[i])); }),
      };
    }
    function byName(verse) { return nameHighlights(verse, name); }
    return {
      name: name.raw,
      first: name.first,
      last: name.last,
      letterMatch: group(letterIds, letterHighlights),
      exactWord: group(exactIds, byName),
      partialWord: group(partialIds, byName),
    };
  }

  function findPairs(corpus, firstName, secondName, gap) {
    var results = [];
    for (var i = 0; i < corpus.verses.length; i++) {
      var verse = corpus.verses[i];
      if (!matchesLetters(firstName, verse)) continue;
      var partner = corpus.neighbour(verse, gap);
      if (!partner || !matchesLetters(secondName, partner)) continue;
      results.push({
        first: serialize(verse, letterHighlights(verse)),
        second: serialize(partner, letterHighlights(partner)),
        firstName: firstName.raw,
        secondName: secondName.raw,
        crossesChapter: verse.chapter !== partner.chapter,
      });
      if (results.length >= PAIR_LIMIT) break;
    }
    return results;
  }

  function search(corpus, names, limit) {
    limit = Math.max(1, Math.min(limit, MAX_LIMIT));
    var result = {
      query: { names: names.map(function (n) { return n.raw; }), mode: names.length === 1 ? "single" : "multi" },
      names: names.map(function (name) { return searchName(corpus, name, limit); }),
    };
    if (names.length >= 2) {
      result.pairs = [];
      for (var i = 0; i < names.length; i++) {
        for (var j = i + 1; j < names.length; j++) {
          result.pairs.push({
            names: [names[i].raw, names[j].raw],
            consecutive: findPairs(corpus, names[i], names[j], 1),
            reversed: findPairs(corpus, names[j], names[i], 1),
            nearMiss: findPairs(corpus, names[i], names[j], 2),
          });
        }
      }
    }
    return result;
  }

  function parseNames(raw) {
    for (var s = 1; s < SEPARATORS.length; s++) raw = raw.split(SEPARATORS[s]).join(SEPARATORS[0]);
    var parts = raw.split(SEPARATORS[0]).map(function (p) { return p.trim(); }).filter(Boolean);
    if (!parts.length) throw new ApiError(400, "empty", "לא הוזן שם לחיפוש");
    if (parts.length > MAX_NAMES) throw new ApiError(400, "too_many", "אפשר לחפש בין שם אחד לשלושה שמות");
    return parts.map(parseName);
  }

  // --- app/phrase.py -------------------------------------------------------------------------

  var PHRASE_ERRORS = {
    empty_text: "לא הוזן טקסט לחיפוש",
    invalid_phrase: "יש להזין טקסט באותיות עבריות",
    too_short: "יש להזין לפחות שתי אותיות",
    too_long: "הטקסט ארוך מדי",
    unknown_scope: "התחום המבוקש אינו קיים",
  };
  var MIN_LETTERS = 2;
  var MAX_WORDS = 12;
  var MAX_QUERY_LENGTH = 200;
  var ACCENTS = /[\u0591-\u05AF\u05BD\u05C0\u05C3-\u05C5]/g;
  var NIQQUD = /[\u05B0-\u05BC\u05BF\u05C1\u05C2\u05C7]/;
  var NOT_POINTED_WORD = /[^\u05D0-\u05EA\u05B0-\u05BC\u05BF\u05C1\u05C2\u05C7]+/;
  var PREFIX_LETTERS = "והבכלמשד";
  var MAX_PREFIXES = 3;

  var ENDINGS = (function () {
    var possessives = ["כ", "ו", "ה", "נו", "כמ", "כנ", "המ", "הנ"];
    var all = ["ה", "ו", "י", "כ", "מ", "נ", "ת", "הו", "ני", "תי", "תמ", "תנ", "ונ", "ימ", "ינ",
      "נו", "כמ", "כנ", "המ", "הנ", "ות", "ותי"];
    possessives.forEach(function (p) { all.push("י" + p, "ות" + p, "ותי" + p); });
    return Array.from(new Set(all)).sort(function (a, b) { return b.length - a.length; });
  })();

  function escapeRegex(text) { return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }

  var insideCache = {};
  function isInsideWord(needle, word) {
    if (word.indexOf(needle) === -1) return false;
    var pattern = insideCache[needle];
    if (!pattern) {
      pattern = insideCache[needle] = new RegExp(
        "^[" + PREFIX_LETTERS + "]{0," + MAX_PREFIXES + "}" + escapeRegex(needle) + "(?:" + ENDINGS.join("|") + ")?$"
      );
    }
    return pattern.test(word);
  }

  function canonical(word) { return normalizeFinals(word.normalize("NFC")); }

  function pointedWords(text) {
    return text.replace(ACCENTS, "").split(NOT_POINTED_WORD).filter(Boolean).map(canonical);
  }

  function parsePhrase(raw, ordered) {
    var text = raw.trim();
    if (!text) throw new ApiError(400, "empty_text", PHRASE_ERRORS.empty_text);
    if (text.length > MAX_QUERY_LENGTH) throw new ApiError(400, "too_long", PHRASE_ERRORS.too_long);
    var plain = words(text);
    if (!plain.length) throw new ApiError(400, "invalid_phrase", PHRASE_ERRORS.invalid_phrase);
    if (plain.length > MAX_WORDS) throw new ApiError(400, "too_long", PHRASE_ERRORS.too_long);
    if (plain.join("").length < MIN_LETTERS) throw new ApiError(400, "too_short", PHRASE_ERRORS.too_short);
    var pointed = pointedWords(text);
    var specs = plain.map(function (p, i) { return { plain: p, pointed: NIQQUD.test(pointed[i]) ? pointed[i] : null }; });
    return {
      raw: text,
      words: specs,
      ordered: ordered,
      usesNiqqud: specs.some(function (s) { return s.pointed !== null; }),
    };
  }

  function wordMatches(spec, plain, pointed, partial) {
    if (!partial) return spec.pointed === null ? spec.plain === plain : spec.pointed === pointed;
    if (!isInsideWord(spec.plain, plain)) return false;
    return spec.pointed === null || pointed.indexOf(spec.pointed) !== -1;
  }

  function matchedWordIndexes(query, plain, pointed, partial) {
    var length = query.words.length;
    function hit(spec, at) { return wordMatches(spec, plain[at], pointed[at], partial); }
    var matched = new Set();
    if (query.ordered) {
      for (var start = 0; start + length <= plain.length; start++) {
        var all = true;
        for (var k = 0; k < length; k++) if (!hit(query.words[k], start + k)) { all = false; break; }
        if (all) for (var m = start; m < start + length; m++) matched.add(m);
      }
    } else {
      for (var w = 0; w < length; w++) {
        var any = false;
        for (var at = 0; at < plain.length; at++) if (hit(query.words[w], at)) { matched.add(at); any = true; }
        if (!any) return [];
      }
    }
    return Array.from(matched).sort(function (a, b) { return a - b; });
  }

  function matchHighlights(text, plain, query, matched, pointed, partial) {
    var spans = wordSpans(text);
    return matched.map(function (at) {
      var word = spans[at];
      var needle = "";
      if (partial) {
        var spec = query.words.filter(function (s) { return wordMatches(s, plain[at], pointed[at], true); })[0];
        needle = spec.pointed === null ? spec.plain : "";
      }
      var span = needle ? word.spanOf(needle) : null;
      if (span) return { start: span[0], end: markEnd(text, span[1] - 1), kind: "match" };
      return { start: word.start, end: word.end, kind: "match" };
    });
  }

  var pointedIndex = null;

  function searchPhrase(corpus, query, limit, books) {
    limit = Math.max(1, Math.min(limit, MAX_LIMIT));
    if (query.usesNiqqud && !pointedIndex) pointedIndex = corpus.verses.map(function (v) { return pointedWords(v.text); });
    var index = query.usesNiqqud ? pointedIndex : null;
    var forms = query.words.map(function (w) { return w.plain; });
    var exactFound = [];
    var partialFound = [];
    corpus.verses.forEach(function (verse) {
      if (books && !books[verse.bookIndex]) return;
      if (!forms.every(function (form) { return verse.letters.indexOf(form) !== -1; })) return;
      var pointed = index ? index[verse.index] : verse.wordList;
      var whole = matchedWordIndexes(query, verse.wordList, pointed, false);
      if (whole.length) { exactFound.push([verse, whole]); return; }
      var inside = matchedWordIndexes(query, verse.wordList, pointed, true);
      if (inside.length) partialFound.push([verse, inside]);
    });
    function group(found, isPartial) {
      return {
        total: found.length,
        verses: found.slice(0, limit).map(function (pair) {
          var verse = pair[0];
          var pointed = index ? index[verse.index] : verse.wordList;
          return serialize(verse, matchHighlights(verse.text, verse.wordList, query, pair[1], pointed, isPartial));
        }),
      };
    }
    return {
      query: { text: query.raw, words: query.words.length, ordered: query.ordered, niqqud: query.usesNiqqud },
      exact: group(exactFound, false),
      partial: group(partialFound, true),
    };
  }

  // --- app/reader.py -------------------------------------------------------------------------

  function listBooks(corpus) {
    return corpus.books.map(function (book) {
      var numbers = [];
      for (var n = 1; n <= book.chapters; n++) numbers.push(heNumber(n));
      return { he: book.he, en: book.en, fr: book.fr, section: book.section, chapters: book.chapters, chaptersHe: numbers };
    });
  }

  function chapterPage(corpus, bookHe, chapter) {
    var bookIndex = -1;
    corpus.books.forEach(function (book, i) { if (bookIndex < 0 && book.he === bookHe) bookIndex = i; });
    if (bookIndex < 0) throw new ApiError(404, "unknown_book", "הספר המבוקש אינו קיים");
    var span = corpus.chapterSpans[bookIndex + "|" + chapter];
    if (!span) throw new ApiError(404, "chapter_not_found", "הפרק המבוקש אינו קיים");
    var order = corpus.chapterOrder;
    var position = -1;
    for (var i = 0; i < order.length; i++) if (order[i][0] === bookIndex && order[i][1] === chapter) { position = i; break; }
    function ref(key) { return { book: corpus.books[key[0]].he, chapter: key[1] }; }
    var book = corpus.books[bookIndex];
    var chapterHe = heNumber(chapter);
    return {
      book: { he: book.he, en: book.en, fr: book.fr },
      section: book.section,
      chapter: chapter,
      chapterHe: chapterHe,
      ref: book.he + " " + chapterHe,
      verses: corpus.verses.slice(span[0], span[1]).map(function (v) {
        return { verse: v.number, verseHe: v.verseHe, text: v.text, rashi: "" };
      }),
      previous: position > 0 ? ref(order[position - 1]) : null,
      next: position + 1 < order.length ? ref(order[position + 1]) : null,
    };
  }

  // --- The API, answered here ----------------------------------------------------------------

  function intParam(params, name, fallback, low, high) {
    var raw = params.get(name);
    if (raw === null) return fallback;
    var value = Number(raw);
    if (!/^-?\d+$/.test(raw) || value < low || value > high) throw new ApiError(422, null, "Invalid request: " + name);
    return value;
  }

  // The answer to one API path, as { status, body }, or null for a path not answered here.
  function answer(corpus, path) {
    var url = new URL(path, "http://offline.invalid");
    var params = url.searchParams;
    try {
      if (url.pathname === "/api/search") {
        var names = params.get("names");
        if (names === null) throw new ApiError(422, null, "Invalid request: names");
        var limit = intParam(params, "limit", DEFAULT_LIMIT, 1, MAX_LIMIT);
        return { status: 200, body: search(corpus, parseNames(names), limit) };
      }
      if (url.pathname === "/api/phrase") {
        if (params.get("lang") === "en") return null; // the English translation is on the server only
        var q = params.get("q");
        if (q === null) throw new ApiError(422, null, "Invalid request: q");
        var ordered = params.get("ordered") !== "false";
        var phraseLimit = intParam(params, "limit", DEFAULT_LIMIT, 1, MAX_LIMIT);
        var query = parsePhrase(q, ordered);
        var books = corpus.bookIndexes(params.get("scope") || "");
        // Commentaries asked for in `sources` are on the server; the Tanakh is answered alone.
        return { status: 200, body: searchPhrase(corpus, query, phraseLimit, books) };
      }
      if (url.pathname === "/api/chapter") {
        var book = params.get("book");
        if (book === null) throw new ApiError(422, null, "Invalid request: book");
        var chapter = intParam(params, "chapter", null, 1, 999);
        if (chapter === null) throw new ApiError(422, null, "Invalid request: chapter");
        return { status: 200, body: chapterPage(corpus, book, chapter) };
      }
      if (url.pathname === "/api/books") {
        return { status: 200, body: { books: listBooks(corpus), commentaries: [], searchSources: [] } };
      }
      return null;
    } catch (error) {
      if (error instanceof ApiError) return { status: error.status, body: { error: error.message, code: error.code } };
      throw error;
    }
  }

  var api = { Corpus: Corpus, answer: answer, normalize: normalize, words: words, heNumber: heNumber };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.OfflineTanakh = api;
})(typeof self !== "undefined" ? self : this);
