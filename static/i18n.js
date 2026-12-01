/*
 * אות ואות — translations.
 *
 * Everything here is UI chrome: labels, buttons, headings, messages. The
 * Tanakh verse text itself is never translated -- it stays in Hebrew in every
 * locale, same as the tradition it comes from. So does the verse citation
 * (e.g. "בראשית א׳:ה׳"), which keeps its Hebrew gematria numerals regardless
 * of the UI language. The footer's "more about this custom" disclosure
 * (static/index.html, .footer-about) is the same exception applied to prose:
 * only its summary toggle is translated here -- the explanation itself
 * quotes specific liturgical phrases and named halachic sources, so it stays
 * in Hebrew rather than risk a paraphrase drifting from them.
 *
 * Loaded before app.js, which owns the interpolation and DOM wiring; this
 * file only holds data and locale-formatting helpers.
 */

var I18N = (function () {
  "use strict";

  var STRINGS = {
    he: {
      "meta.description": "חיפוש ולימוד בתנ״ך: פסוק לפי האות הראשונה והאחרונה של השם, חיפוש טקסט, ולימוד הפרק עם מפרשים.",
      "doc.title": "אות ואות — חיפוש ולימוד בתנ״ך",

      "header.title": "אות ואות",
      "header.subtitle": "חיפוש ולימוד בתנ״ך\nחיפוש טקסט או פסוק לשם ולימוד עם מפרשים",

      "settings.button": "הגדרות",
      "settings.heading": "הגדרות",
      "reader.moreStudy": "עוד ללימוד באפליקציות ובאתרים",
      "studyLink.steinsaltzStudy": "שטיינזלץ — משנה ותנ״ך (אפליקציה)",
      "studyLink.steinsaltzTanakh": "שטיינזלץ — תנ״ך (אפליקציה)",
      "studyLink.n929": "929 (אתר)",
      "settings.appsHeading": "האפליקציות שלי",
      "settings.app.shasRadar": "ש״ס רדאר",
      "settings.app.shasRadarDesc": "חיפוש ולימוד בש״ס",
      "settings.app.kavanu": "אז קבענו",
      "settings.app.kavanuDesc": "מעקב לימוד ולוח זמנים",
      "settings.app.helech": "הלך ורוח",
      "settings.app.helechDesc": "חיפוש ולימוד בהלכה, מוסר, חסידות ומחשבת ישראל",
      "settings.app.kachMispar": "קח מספר",
      "settings.app.kachMisparDesc": "מספרים על ישראל לפי יישוב: בחירות, מפקד 2022, אוכלוסייה, שמות וכלכלה במקום אחד",
      "settings.app.hub": "כל האפליקציות",
      "settings.app.hubDesc": "מה כל אפליקציה עושה, עם לינק לכולן",
      "settings.close": "סגירה",
      "settings.languageHeading": "שפה",
      "settings.recentHeading": "פרקים אחרונים לשמירה",
      "settings.recentHint": "כמה מהפרקים (והחיפושים) שקראת לאחרונה נשמרים בדפדפן כדי שייפתחו גם בלי חיבור. מה ששמרת בעצמך נשאר תמיד.",
      "settings.installHeading": "התקנה",
      "install.button": "התקנה",
      "install.iosHint": "כדי להתקין: הקישו על כפתור השיתוף ↗ בסרגל הכלים, ואז \"הוסף למסך הבית\".",
      "install.genericHint": "כדי להתקין: פתחו את תפריט הדפדפן (⋮) ובחרו \"התקנת אפליקציה\" או \"הוספה למסך הבית\".",

      "search.label": "שם לחיפוש",
      "search.placeholder": "לדוגמא: {example}",
      "search.button": "חיפוש",
      "search.clearAriaLabel": "ניקוי החיפוש",
      "search.hint": "שם אחד או שני/שלושה שמות, מופרדים בפסיק.",
      "search.examplesAriaLabel": "דוגמאות",
      "search.howTitle": "איך זה עובד?",
      "search.rule.noComma": "בלי פסיק, כל מה שכתבת נחשב שם אחד. למשל \"אסתר מלכה\" מחפש פסוקים שמתחילים באות הראשונה של \"אסתר\" (א) ומסתיימים באות האחרונה של \"מלכה\" (ה).",
      "search.rule.withComma": "עם פסיק, כל שם נחשב לחוד, ומחפשים פסוקים שבאים בזה אחר זה. למשל \"אברהם, יצחק\" מחפש פסוק שיש בו אברהם ומיד אחריו פסוק שיש בו יצחק. מוצגים גם הסדר ההפוך וגם מקרים שיש פסוק אחד ביניהם. אפשר עד שלושה שמות.",
      "search.modeAriaLabel": "סוג החיפוש",
      "results.tapWordHint": "לחיצה על מילה בפסוק מחפשת את הצורה המדויקת שלה, עם הניקוד.",
      "results.summaryAria": "קפיצה לקבוצת תוצאות",
      "search.niqqud.toggle": "מקלדת ניקוד",
      "niqqud.name.B0": "שוא",
      "niqqud.name.B1": "חטף סגול",
      "niqqud.name.B2": "חטף פתח",
      "niqqud.name.B3": "חטף קמץ",
      "niqqud.name.B4": "חיריק",
      "niqqud.name.B5": "צירה",
      "niqqud.name.B6": "סגול",
      "niqqud.name.B7": "פתח",
      "niqqud.name.B8": "קמץ",
      "niqqud.name.B9": "חולם",
      "niqqud.name.BB": "קובוץ",
      "niqqud.name.BC": "דגש",
      "niqqud.name.C1": "שין ימנית",
      "niqqud.name.C2": "שין שמאלית",
      "search.how.name": "מקלידים שם, למשל אברהם, ומקבלים פסוקים שהשם מופיע בהם, וגם פסוקים שמתחילים באות הראשונה של השם (א) ומסתיימים באות האחרונה שלו (ם).",
      "search.how.text": "מקלידים כל מילה או משפט מהתנ״ך ומקבלים את הפסוקים שמכילים אותם.",
      "search.mode.name": "שם ואותיות",
      "search.mode.text": "טקסט חופשי",
      "search.label.text": "מילה או משפט לחיפוש",
      "search.placeholder.text": "לדוגמא: בראשית ברא",
      "search.hint.text": "מילה אחת או כמה מילים. הפסיק הוא סימן פיסוק רגיל.",
      "search.anyOrder": "כל המילים בפסוק, בכל סדר, גם אם לא צמודות",
      "search.rule.text.ordered": "כמה מילים: כברירת מחדל הן צריכות להופיע צמודות, באותו סדר שכתבת, בתוך פסוק אחד. כדי לחפש בכל הפסוק, גם אם המילים לא צמודות ובכל סדר, סמנו \"כל המילים בפסוק, בכל סדר, גם אם לא צמודות\".",
      "search.rule.text.niqqud": "עם ניקוד (למשל בְּרֵאשִׁית) מוצאים רק את הצורה הזאת. בלי ניקוד מוצאים את המילה בכל ניקוד.",

      "waking.message": "מעיר את השרת… בפעם הראשונה אחרי זמן מנוחה זה עלול לקחת כדקה.",

      "badge.chapter": "פרק {n}",
      "badge.verse": "פסוק {n}",
      "badge.crossesChapter": "מעבר פרק",

      "group.letterMatch.title": "פסוקים לשם",
      "group.letterMatch.desc": "מתחילים באות {first} ומסתיימים באות {last}.",
      "group.exactWord.title": "השם מופיע בפסוק",
      "group.exactWord.desc": "השם כמילה שלמה.",
      "group.partialWord.title": "השם כחלק ממילה",
      "group.partialWord.desc": "כולל צורות עם אותיות שימוש (ו, ה, ב, כ, ל, מ, ש) וסיומות.",
      "group.empty.title": "לא נמצאו פסוקים עבור {name}",
      "group.empty.desc": "לא נמצא פסוק המתחיל באות {first} ומסתיים באות {last}.",
      "phrase.exact.title": "הטקסט מופיע בפסוק",
      "phrase.exact.desc.ordered": "המילים כמילים שלמות, ברצף ובסדר הזה.",
      "phrase.exact.desc.anywhere": "כל המילים כמילים שלמות, בכל סדר.",
      "phrase.partial.title": "הטקסט כחלק ממילים",
      "phrase.ordered": "ברצף",
      "phrase.anywhere": "בכל סדר",
      "phrase.empty.title": "לא נמצאו פסוקים עבור {text}",
      "phrase.empty.desc": "נסו פחות מילים, או חיפוש בלי ניקוד.",

      "pair.consecutive.title": "פסוקים סמוכים — {name1} ו{name2}",
      "pair.consecutive.desc": "פסוק אחרי פסוק: הראשון מתאים ל{name1}, והבא אחריו ל{name2}.",
      "pair.reversed.title": "פסוקים סמוכים — {name1} ו{name2} (בסדר הפוך)",
      "pair.reversed.desc": "אותו הדבר, כאשר {name2} מופיע ראשון.",
      "pair.nearMiss.title": "כמעט סמוכים — {name1} ו{name2}",
      "pair.nearMiss.desc": "פסוק אחד מפריד בין {name1} ל{name2}.",
      "pair.empty.title": "לא נמצאו פסוקים סמוכים",
      "pair.empty.desc": "צירוף של שני פסוקים סמוכים המתאימים ל{name1} ול{name2} הוא נדיר — רוב צמדי השמות אינם מופיעים כך בתנ״ך כלל. הפסוקים של כל שם בנפרד מופיעים למטה.",

      "copy.button": "העתקה",
      "copy.done": "✓ הועתק",
      "copy.toastCopied": "הפסוק הועתק",
      "copy.toastFailed": "ההעתקה נכשלה",
      "share.button": "שיתוף",
      "rashi.toggle": "פירוש רש״י",
      "view.ariaLabel": "תצוגה",
      "view.search": "חיפוש",
      "view.read": "לימוד",
      "view.week": "פרשה",
      "week.prev": "השבוע הקודם",
      "week.today": "השבוע",
      "week.next": "השבוע הבא",
      "week.progress": "{done} מתוך 7 ימים הושלמו",
      "week.read": "קריאה",
      "week.mikra1": "מקרא א׳",
      "week.mikra2": "מקרא ב׳",
      "week.targum": "תרגום",
      "week.error": "לא ניתן לטעון את הפרשה",
      "week.day1": "ראשון",
      "week.day2": "שני",
      "week.day3": "שלישי",
      "week.day4": "רביעי",
      "week.day5": "חמישי",
      "week.day6": "שישי",
      "week.day7": "שביעי",
      "reader.book": "ספר",
      "reader.chapter": "פרק",
      "reader.rashi": "רש״י",
      "reader.commentaries": "פירושים",
      "reader.save": "שמירה",
      "reader.saved": "נשמר ✓",
      "reader.saveFailed": "השמירה נכשלה",
      "reader.download": "הורדה",
      "reader.downloadFailed": "ההורדה נכשלה",
      "reader.savedList": "שמורים",
      "reader.savedHeading": "שמורים",
      "reader.recentHeading": "נקראו לאחרונה",
      "reader.recentSearchesHeading": "חיפושים אחרונים",
      "reader.savedEmpty": "עוד לא נשמר כלום",
      "reader.savedCopy": "עותק שמור במכשיר",
      "reader.steinsaltz": "שטיינזלץ בספריא",
      "reader.commentaryCreditUnknown": "{name}: מתוך ספריא; הרישיון של הגרסה לא צוין שם",
      "reader.kavanuDone": "סיימתי · חזרה לאז קבענו",
      "reader.rangeOnly": "מוצג רק חלקו של היום.",
      "reader.rangeMarked": "חלקו של היום מסומן.",
      "reader.rangeWholeButton": "הצג את כל הפרק",
      "reader.rangeOnlyButton": "הצג רק את חלקו של היום",
      "reader.showMore": "הצג עוד",
      "reader.showLess": "הצג פחות",
      "reader.done": "סימון כנקרא",
      "reader.noteTitle": "הערה",
      "reader.noteHint": "כתבו כאן הערה לפרק הזה. היא נשמרת בדפדפן הזה בלבד.",
      "reader.notesHeading": "הערות",
      "reader.doneMarked": "נקרא ✓",
      "reader.delete": "מחיקה",
      "reader.sources": "מקורות ורישיונות",
      "reader.midrashim": "מדרשים על הפרק",
      "reader.midrashOnVerse": "על פסוק {verse}",
      "reader.commentaryLoading": "טוען את {name}…",
      "reader.commentaryNone": "{name} אינו זמין לפרק הזה",
      "reader.commentaryError": "לא ניתן לטעון את {name} — נסו שוב",
      "reader.commentaryCredit": "{name} מתוך ספריא · רישיון {license}",
      "reader.previous": "הפרק הקודם",
      "reader.next": "הפרק הבא",
      "reader.openInReader": "פתח בלימוד",
      "reader.error": "לא ניתן לטעון את הפרק — נסו שוב",
      "error.code.unknown_book": "הספר המבוקש אינו קיים",
      "error.code.chapter_not_found": "הפרק המבוקש אינו קיים",
      "more.button": "הצג עוד {n}",
      "group.exampleToggle": "דוגמה",
      "count.showingOf": "מציג {shown} מתוך {totalPhrase}",
      "pair.matches": { one: "התאמה אחת", other: "{n} התאמות" },

      "error.title": "שגיאה",
      "error.generic": "החיפוש נכשל",
      "error.code.empty": "לא הוזן שם לחיפוש",
      "error.code.too_many": "אפשר לחפש בין שם אחד לשלושה שמות",
      "error.code.invalid_name": "יש להזין שם באותיות עבריות",
      "error.textUnavailable": "חיפוש טקסט עדיין לא זמין בשרת הזה. הוא יעבוד אחרי שהשרת יתעדכן.",
      "error.code.empty_text": "לא הוזן טקסט לחיפוש",
      "error.code.invalid_phrase": "יש להזין טקסט באותיות עבריות",
      "error.code.too_short": "יש להזין לפחות שתי אותיות",
      "error.code.too_long": "הטקסט ארוך מדי",

      "footer.attributionHtml":
        "נוסח המקרא: <strong>תנ״ך עם טעמי המקרא</strong> — מתוך " +
        "<a href=\"https://github.com/Sefaria/Sefaria-Export\" rel=\"noopener noreferrer\" target=\"_blank\">Sefaria</a>" +
        " (מקור: tanach.us), נחלת הכלל.",
      "footer.aboutTitle": "עוד על המנהג",
      "settings.credit": "נבנה על ידי joka-7",
      "footer.link.github": "GitHub",
      "footer.link.site": "אתר",
      "footer.link.repo": "קוד",
      "footer.link.privacy": "פרטיות",
      "footer.link.email": "אימייל",
      "footer.link.feedback": "משוב",
      "footer.verses": { one: "פסוק אחד", two: "שני פסוקים", other: "{n} פסוקים" },
    },

    en: {
      "meta.description": "Search and study the Tanakh: find a verse by a name's first and last letter, search any text, and read a chapter with commentaries.",
      "doc.title": "Ot va-Ot — Search & Study the Tanakh",

      "header.title": "Ot va-Ot",
      "header.subtitle": "Search and study the Tanakh\nVerse by name, text search, commentaries",

      "settings.button": "Settings",
      "settings.heading": "Settings",
      "reader.moreStudy": "More to study with",
      "studyLink.steinsaltzStudy": "Steinsaltz — Mishnah and Tanakh (app)",
      "studyLink.steinsaltzTanakh": "Steinsaltz — Tanakh (app)",
      "studyLink.n929": "929 (website)",
      "settings.appsHeading": "My other apps",
      "settings.app.shasRadar": "Shas Radar",
      "settings.app.shasRadarDesc": "Search and study in the Talmud",
      "settings.app.kavanu": "Az Kavanu",
      "settings.app.kavanuDesc": "Study tracker and schedule",
      "settings.app.helech": "Helech va-Ruach",
      "settings.app.helechDesc": "Search and study in halacha, mussar, Hasidut and Jewish thought",
      "settings.app.kachMispar": "KachMispar",
      "settings.app.kachMisparDesc": "Numbers about Israel, by locality: elections, the 2022 census, population, names and economy in one place",
      "settings.app.hub": "All the apps",
      "settings.app.hubDesc": "What each app does, with a link to every one",
      "settings.close": "Close",
      "settings.languageHeading": "Language",
      "settings.recentHeading": "Recent chapters to keep",
      "settings.recentHint": "How many of the chapters (and searches) you read last are kept in the browser so they open without a connection. What you saved yourself always stays.",
      "settings.installHeading": "Install",
      "install.button": "Install",
      "install.iosHint": "To install: tap the Share button ↗ in the toolbar, then \"Add to Home Screen\".",
      "install.genericHint": "To install: open your browser's menu (⋮) and choose \"Install app\" or \"Add to Home Screen\".",

      "search.label": "Name to search",
      "search.placeholder": "e.g. {example}",
      "search.button": "Search",
      "search.clearAriaLabel": "Clear search",
      "search.hint": "One name, or two/three names, separated by a comma.",
      "search.examplesAriaLabel": "Examples",
      "search.howTitle": "How does this work?",
      "search.rule.noComma": "Without a comma, everything you typed counts as one name. For example \"אסתר מלכה\" finds verses that begin with the first letter of \"אסתר\" (א) and end with the last letter of \"מלכה\" (ה).",
      "search.rule.withComma": "With a comma, each name counts separately, and the search looks for verses that follow one another. For example \"אברהם, יצחק\" finds a verse containing אברהם immediately followed by a verse containing יצחק. The reverse order and cases with one verse in between are shown too. Up to three names.",
      "search.modeAriaLabel": "Search type",
      "results.tapWordHint": "Tap a word in a verse to search for its exact form, with its niqqud.",
      "results.summaryAria": "Jump to a group of results",
      "search.niqqud.toggle": "Niqqud keys",
      "niqqud.name.B0": "shva",
      "niqqud.name.B1": "hataf segol",
      "niqqud.name.B2": "hataf patah",
      "niqqud.name.B3": "hataf qamats",
      "niqqud.name.B4": "hiriq",
      "niqqud.name.B5": "tsere",
      "niqqud.name.B6": "segol",
      "niqqud.name.B7": "patah",
      "niqqud.name.B8": "qamats",
      "niqqud.name.B9": "holam",
      "niqqud.name.BB": "qubuts",
      "niqqud.name.BC": "dagesh",
      "niqqud.name.C1": "shin dot",
      "niqqud.name.C2": "sin dot",
      "search.how.name": "Type a name, such as Abraham, and get verses where the name appears, plus verses that begin with the name's first letter and end with its last letter.",
      "search.how.text": "Type any word or phrase from the Tanakh and get the verses that contain it.",
      "search.mode.name": "Name & letters",
      "search.mode.text": "Free text",
      "search.label.text": "Word or phrase to search",
      "search.placeholder.text": "e.g. בראשית ברא",
      "search.hint.text": "One word or several. A comma is ordinary punctuation here.",
      "search.anyOrder": "All words in the verse, in any order, even if not next to each other",
      "search.rule.text.ordered": "Several words: by default they must appear right next to each other, in the order you typed, within one verse. To search the whole verse, even if the words are not next to each other and in any order, tick \"All words in the verse, in any order, even if not next to each other\".",
      "search.rule.text.niqqud": "With niqqud (for example בְּרֵאשִׁית) you find only that exact form. Without niqqud you find the word with any vowels.",

      "waking.message": "Waking up the server… the first request after a while can take up to a minute.",

      "badge.chapter": "Chapter {n}",
      "badge.verse": "Verse {n}",
      "badge.crossesChapter": "Crosses a chapter",

      "group.letterMatch.title": "Verses for the Name",
      "group.letterMatch.desc": "Begin with the letter {first} and end with the letter {last}.",
      "group.exactWord.title": "The Name Appears in the Verse",
      "group.exactWord.desc": "The name as a whole word.",
      "group.partialWord.title": "The Name as Part of a Word",
      "group.partialWord.desc": "Includes forms with attached prefixes (ו, ה, ב, כ, ל, מ, ש) and suffixes.",
      "group.empty.title": "No verses found for {name}",
      "group.empty.desc": "No verse begins with the letter {first} and ends with the letter {last}.",
      "phrase.exact.title": "The Text Appears in the Verse",
      "phrase.exact.desc.ordered": "The words as whole words, next to each other in this order.",
      "phrase.exact.desc.anywhere": "All the words as whole words, in any order.",
      "phrase.partial.title": "The Text as Part of Words",
      "phrase.ordered": "In order",
      "phrase.anywhere": "Any order",
      "phrase.empty.title": "No verses found for {text}",
      "phrase.empty.desc": "Try fewer words, or a search without niqqud.",

      "pair.consecutive.title": "Consecutive Verses — {name1} and {name2}",
      "pair.consecutive.desc": "Verse after verse: the first matches {name1}, and the one right after it matches {name2}.",
      "pair.reversed.title": "Consecutive Verses — {name1} and {name2} (Reversed)",
      "pair.reversed.desc": "The same, with {name2} appearing first.",
      "pair.nearMiss.title": "Near-Consecutive — {name1} and {name2}",
      "pair.nearMiss.desc": "One verse separates {name1} and {name2}.",
      "pair.empty.title": "No consecutive verses found",
      "pair.empty.desc": "A pair of consecutive verses matching {name1} and {name2} is rare — most name pairs don't occur that way in the Tanakh at all. Each name's own verses appear below.",

      "copy.button": "Copy",
      "copy.done": "✓ Copied",
      "copy.toastCopied": "Verse copied",
      "copy.toastFailed": "Copy failed",
      "share.button": "Share",
      "rashi.toggle": "Rashi's Commentary",
      "view.ariaLabel": "View",
      "view.search": "Search",
      "view.read": "Read",
      "view.week": "Parasha",
      "week.prev": "Previous week",
      "week.today": "This week",
      "week.next": "Next week",
      "week.progress": "{done} of 7 days complete",
      "week.read": "Read",
      "week.mikra1": "Text 1",
      "week.mikra2": "Text 2",
      "week.targum": "Targum",
      "week.error": "Couldn't load the parasha",
      "week.day1": "Rishon",
      "week.day2": "Sheni",
      "week.day3": "Shlishi",
      "week.day4": "Revi'i",
      "week.day5": "Chamishi",
      "week.day6": "Shishi",
      "week.day7": "Shevi'i",
      "reader.book": "Book",
      "reader.chapter": "Chapter",
      "reader.rashi": "Rashi",
      "reader.commentaries": "Commentaries",
      "reader.save": "Save",
      "reader.saved": "Saved ✓",
      "reader.saveFailed": "Couldn't save",
      "reader.download": "Download",
      "reader.downloadFailed": "Download failed",
      "reader.savedList": "Saved",
      "reader.savedHeading": "Saved",
      "reader.recentHeading": "Recently read",
      "reader.recentSearchesHeading": "Recent searches",
      "reader.savedEmpty": "Nothing saved yet",
      "reader.savedCopy": "Copy saved on this device",
      "reader.steinsaltz": "Steinsaltz on Sefaria",
      "reader.commentaryCreditUnknown": "{name}: from Sefaria; the version's license is not stated there",
      "reader.kavanuDone": "Done · back to Az Kavanu",
      "reader.rangeOnly": "Showing only today's part.",
      "reader.rangeMarked": "Today's part is marked.",
      "reader.rangeWholeButton": "Show the whole chapter",
      "reader.rangeOnlyButton": "Show only today's part",
      "reader.showMore": "Show more",
      "reader.showLess": "Show less",
      "reader.done": "Mark as read",
      "reader.noteTitle": "Note",
      "reader.noteHint": "Write a note on this chapter. It is kept in this browser only.",
      "reader.notesHeading": "Notes",
      "reader.doneMarked": "Read ✓",
      "reader.delete": "Delete",
      "reader.sources": "Sources and licenses",
      "reader.midrashim": "Midrashim on the chapter",
      "reader.midrashOnVerse": "On verse {verse}",
      "reader.commentaryLoading": "Loading {name}…",
      "reader.commentaryNone": "{name} is not available for this chapter",
      "reader.commentaryError": "Couldn't load {name} — try again",
      "reader.commentaryCredit": "{name} from Sefaria · {license} license",
      "reader.previous": "Previous chapter",
      "reader.next": "Next chapter",
      "reader.openInReader": "Open in reader",
      "reader.error": "Couldn't load the chapter — try again",
      "error.code.unknown_book": "That book doesn't exist",
      "error.code.chapter_not_found": "That chapter doesn't exist",
      "more.button": "Show {n} more",
      "group.exampleToggle": "Example",
      "count.showingOf": "Showing {shown} of {totalPhrase}",
      "pair.matches": { one: "1 match", other: "{n} matches" },

      "error.title": "Error",
      "error.generic": "Search failed",
      "error.code.empty": "Enter a name to search",
      "error.code.too_many": "You can search for one, two, or three names, no more",
      "error.code.invalid_name": "Enter a name using Hebrew letters",
      "error.textUnavailable": "Text search is not available on this server yet. It will work once the server is updated.",
      "error.code.empty_text": "Enter text to search",
      "error.code.invalid_phrase": "Enter text using Hebrew letters",
      "error.code.too_short": "Enter at least two letters",
      "error.code.too_long": "The text is too long",

      "footer.attributionHtml":
        "Biblical text: <strong>Tanach with Ta'amei Hamikra</strong> — from " +
        "<a href=\"https://github.com/Sefaria/Sefaria-Export\" rel=\"noopener noreferrer\" target=\"_blank\">Sefaria</a>" +
        " (source: tanach.us), Public Domain.",
      "footer.aboutTitle": "More about this custom (in Hebrew)",
      "settings.credit": "Built by joka-7",
      "footer.link.github": "GitHub",
      "footer.link.site": "Site",
      "footer.link.repo": "Code",
      "footer.link.privacy": "Privacy",
      "footer.link.email": "Email",
      "footer.link.feedback": "Feedback",
      "footer.verses": { one: "1 verse", other: "{n} verses" },
    },

    fr: {
      "meta.description": "Rechercher et étudier le Tanakh : un verset selon la première et la dernière lettre d'un prénom, recherche de texte et étude d'un chapitre avec les commentaires.",
      "doc.title": "Ot va-Ot — Recherche et étude du Tanakh",

      "header.title": "Ot va-Ot",
      "header.subtitle": "Rechercher et étudier le Tanakh\nVerset par prénom, texte, commentaires",

      "settings.button": "Paramètres",
      "settings.heading": "Paramètres",
      "reader.moreStudy": "Pour étudier avec",
      "studyLink.steinsaltzStudy": "Steinsaltz — Michna et Tanakh (appli)",
      "studyLink.steinsaltzTanakh": "Steinsaltz — Tanakh (appli)",
      "studyLink.n929": "929 (site)",
      "settings.appsHeading": "Mes autres applications",
      "settings.app.shasRadar": "Shas Radar",
      "settings.app.shasRadarDesc": "Recherche et étude dans le Talmud",
      "settings.app.kavanu": "Az Kavanu",
      "settings.app.kavanuDesc": "Suivi d'étude et planning",
      "settings.app.helech": "Helech va-Ruach",
      "settings.app.helechDesc": "Recherche et étude dans la halakha, le moussar, la hassidout et la pensée juive",
      "settings.app.kachMispar": "KachMispar",
      "settings.app.kachMisparDesc": "Des chiffres sur Israël, par localité : élections, recensement 2022, population, prénoms et économie au même endroit",
      "settings.app.hub": "Toutes les applications",
      "settings.app.hubDesc": "Ce que fait chaque application, avec un lien vers chacune",
      "settings.close": "Fermer",
      "settings.languageHeading": "Langue",
      "settings.recentHeading": "Chapitres récents à garder",
      "settings.recentHint": "Combien des derniers chapitres (et recherches) lus sont gardés dans le navigateur pour s'ouvrir sans connexion. Ce que vous avez enregistré reste toujours.",
      "settings.installHeading": "Installation",
      "install.button": "Installer",
      "install.iosHint": "Pour installer : appuyez sur le bouton Partager ↗ dans la barre d'outils, puis « Sur l'écran d'accueil ».",
      "install.genericHint": "Pour installer : ouvrez le menu du navigateur (⋮) et choisissez « Installer l'application » ou « Ajouter à l'écran d'accueil ».",

      "search.label": "Prénom à rechercher",
      "search.placeholder": "par ex. {example}",
      "search.button": "Rechercher",
      "search.clearAriaLabel": "Effacer la recherche",
      "search.hint": "Un prénom, ou deux/trois prénoms, séparés par une virgule.",
      "search.examplesAriaLabel": "Exemples",
      "search.howTitle": "Comment ça marche ?",
      "search.rule.noComma": "Sans virgule, tout ce que vous saisissez compte comme un seul prénom. Par exemple « אסתר מלכה » trouve les versets qui commencent par la première lettre de « אסתר » (א) et finissent par la dernière lettre de « מלכה » (ה).",
      "search.rule.withComma": "Avec une virgule, chaque prénom compte séparément, et la recherche cherche des versets qui se suivent. Par exemple « אברהם, יצחק » trouve un verset contenant אברהם suivi immédiatement d'un verset contenant יצחק. L'ordre inverse et les cas avec un verset entre les deux sont aussi affichés. Jusqu'à trois prénoms.",
      "search.modeAriaLabel": "Type de recherche",
      "results.tapWordHint": "Touchez un mot d'un verset pour rechercher sa forme exacte, avec ses voyelles.",
      "results.summaryAria": "Aller à un groupe de résultats",
      "search.niqqud.toggle": "Touches de voyelles",
      "niqqud.name.B0": "chva",
      "niqqud.name.B1": "hataf ségol",
      "niqqud.name.B2": "hataf patah",
      "niqqud.name.B3": "hataf kamats",
      "niqqud.name.B4": "hiriq",
      "niqqud.name.B5": "tséré",
      "niqqud.name.B6": "ségol",
      "niqqud.name.B7": "patah",
      "niqqud.name.B8": "kamats",
      "niqqud.name.B9": "holam",
      "niqqud.name.BB": "koubouts",
      "niqqud.name.BC": "dagesh",
      "niqqud.name.C1": "point shin",
      "niqqud.name.C2": "point sin",
      "search.how.name": "Saisissez un prénom, par exemple Abraham, pour obtenir les versets où il apparaît, ainsi que ceux qui commencent par sa première lettre et finissent par sa dernière.",
      "search.how.text": "Saisissez n'importe quel mot ou expression du Tanakh pour obtenir les versets qui le contiennent.",
      "search.mode.name": "Prénom & lettres",
      "search.mode.text": "Texte libre",
      "search.label.text": "Mot ou expression à rechercher",
      "search.placeholder.text": "par ex. בראשית ברא",
      "search.hint.text": "Un mot ou plusieurs. La virgule est ici une simple ponctuation.",
      "search.anyOrder": "Tous les mots dans le verset, dans n'importe quel ordre, même s'ils ne sont pas côte à côte",
      "search.rule.text.ordered": "Plusieurs mots : par défaut, ils doivent apparaître côte à côte, dans l'ordre saisi, au sein d'un seul verset. Pour chercher dans tout le verset, même si les mots ne sont pas côte à côte et dans n'importe quel ordre, cochez « Tous les mots dans le verset, dans n'importe quel ordre, même s'ils ne sont pas côte à côte ».",
      "search.rule.text.niqqud": "Avec les voyelles (par exemple בְּרֵאשִׁית), vous ne trouvez que cette forme exacte. Sans voyelles, vous trouvez le mot avec toutes les voyelles.",

      "waking.message": "Réveil du serveur… la première requête après une pause peut prendre jusqu'à une minute.",

      "badge.chapter": "Chapitre {n}",
      "badge.verse": "Verset {n}",
      "badge.crossesChapter": "Change de chapitre",

      "group.letterMatch.title": "Versets pour le prénom",
      "group.letterMatch.desc": "Commencent par la lettre {first} et finissent par la lettre {last}.",
      "group.exactWord.title": "Le prénom apparaît dans le verset",
      "group.exactWord.desc": "Le prénom en tant que mot entier.",
      "group.partialWord.title": "Le prénom au sein d'un mot",
      "group.partialWord.desc": "Inclut les formes avec préfixes attachés (ו, ה, ב, כ, ל, מ, ש) et suffixes.",
      "group.empty.title": "Aucun verset trouvé pour {name}",
      "group.empty.desc": "Aucun verset ne commence par la lettre {first} et ne finit par la lettre {last}.",
      "phrase.exact.title": "Le texte apparaît dans le verset",
      "phrase.exact.desc.ordered": "Les mots entiers, côte à côte et dans cet ordre.",
      "phrase.exact.desc.anywhere": "Tous les mots entiers, dans n'importe quel ordre.",
      "phrase.partial.title": "Le texte au sein de mots",
      "phrase.ordered": "Dans l'ordre",
      "phrase.anywhere": "Sans ordre",
      "phrase.empty.title": "Aucun verset trouvé pour {text}",
      "phrase.empty.desc": "Essayez moins de mots, ou une recherche sans voyelles.",

      "pair.consecutive.title": "Versets consécutifs — {name1} et {name2}",
      "pair.consecutive.desc": "Verset après verset : le premier correspond à {name1}, et celui qui suit correspond à {name2}.",
      "pair.reversed.title": "Versets consécutifs — {name1} et {name2} (ordre inversé)",
      "pair.reversed.desc": "La même chose, {name2} apparaissant en premier.",
      "pair.nearMiss.title": "Presque consécutifs — {name1} et {name2}",
      "pair.nearMiss.desc": "Un verset sépare {name1} et {name2}.",
      "pair.empty.title": "Aucun verset consécutif trouvé",
      "pair.empty.desc": "Une paire de versets consécutifs correspondant à {name1} et {name2} est rare — la plupart des paires de prénoms n'apparaissent pas ainsi dans le Tanakh. Les versets propres à chaque prénom apparaissent ci-dessous.",

      "copy.button": "Copier",
      "copy.done": "✓ Copié",
      "copy.toastCopied": "Verset copié",
      "copy.toastFailed": "Échec de la copie",
      "share.button": "Partager",
      "rashi.toggle": "Commentaire de Rashi",
      "view.ariaLabel": "Affichage",
      "view.search": "Rechercher",
      "view.read": "Lire",
      "view.week": "Paracha",
      "week.prev": "Semaine précédente",
      "week.today": "Cette semaine",
      "week.next": "Semaine suivante",
      "week.progress": "{done} jours sur 7 terminés",
      "week.read": "Lire",
      "week.mikra1": "Texte 1",
      "week.mikra2": "Texte 2",
      "week.targum": "Targoum",
      "week.error": "Impossible de charger la paracha",
      "week.day1": "Richon",
      "week.day2": "Sheni",
      "week.day3": "Shlishi",
      "week.day4": "Revii",
      "week.day5": "Hamishi",
      "week.day6": "Shishi",
      "week.day7": "Shevii",
      "reader.book": "Livre",
      "reader.chapter": "Chapitre",
      "reader.rashi": "Rachi",
      "reader.commentaries": "Commentaires",
      "reader.save": "Enregistrer",
      "reader.saved": "Enregistré ✓",
      "reader.saveFailed": "Échec de l'enregistrement",
      "reader.download": "Télécharger",
      "reader.downloadFailed": "Échec du téléchargement",
      "reader.savedList": "Enregistrés",
      "reader.savedHeading": "Enregistrés",
      "reader.recentHeading": "Lus récemment",
      "reader.recentSearchesHeading": "Recherches récentes",
      "reader.savedEmpty": "Rien d'enregistré",
      "reader.savedCopy": "Copie enregistrée sur cet appareil",
      "reader.steinsaltz": "Steinsaltz sur Sefaria",
      "reader.commentaryCreditUnknown": "{name} : de Sefaria ; la licence de cette version n'y est pas indiquée",
      "reader.kavanuDone": "Terminé · retour à Az Kavanu",
      "reader.rangeOnly": "Seule la part du jour est affichée.",
      "reader.rangeMarked": "La part du jour est marquée.",
      "reader.rangeWholeButton": "Afficher tout le chapitre",
      "reader.rangeOnlyButton": "Afficher seulement la part du jour",
      "reader.showMore": "Afficher plus",
      "reader.showLess": "Afficher moins",
      "reader.done": "Marquer comme lu",
      "reader.noteTitle": "Note",
      "reader.noteHint": "Écrivez une note sur ce chapitre. Elle reste dans ce navigateur seulement.",
      "reader.notesHeading": "Notes",
      "reader.doneMarked": "Lu ✓",
      "reader.delete": "Supprimer",
      "reader.sources": "Sources et licences",
      "reader.midrashim": "Midrashim sur le chapitre",
      "reader.midrashOnVerse": "Sur le verset {verse}",
      "reader.commentaryLoading": "Chargement de {name}…",
      "reader.commentaryNone": "{name} n'est pas disponible pour ce chapitre",
      "reader.commentaryError": "Impossible de charger {name} — réessayez",
      "reader.commentaryCredit": "{name} depuis Sefaria · licence {license}",
      "reader.previous": "Chapitre précédent",
      "reader.next": "Chapitre suivant",
      "reader.openInReader": "Ouvrir dans le lecteur",
      "reader.error": "Impossible de charger le chapitre — réessayez",
      "error.code.unknown_book": "Ce livre n'existe pas",
      "error.code.chapter_not_found": "Ce chapitre n'existe pas",
      "more.button": "Afficher {n} de plus",
      "group.exampleToggle": "Exemple",
      "count.showingOf": "Affichage de {shown} sur {totalPhrase}",
      "pair.matches": { one: "1 correspondance", other: "{n} correspondances" },

      "error.title": "Erreur",
      "error.generic": "La recherche a échoué",
      "error.code.empty": "Saisissez un prénom à rechercher",
      "error.code.too_many": "Vous pouvez rechercher un, deux ou trois prénoms, pas plus",
      "error.code.invalid_name": "Saisissez un prénom en lettres hébraïques",
      "error.textUnavailable": "La recherche de texte n'est pas encore disponible sur ce serveur. Elle fonctionnera une fois le serveur mis à jour.",
      "error.code.empty_text": "Saisissez un texte à rechercher",
      "error.code.invalid_phrase": "Saisissez un texte en lettres hébraïques",
      "error.code.too_short": "Saisissez au moins deux lettres",
      "error.code.too_long": "Le texte est trop long",

      "footer.attributionHtml":
        "Texte biblique : <strong>Tanach avec Ta'amei Hamikra</strong> — provenant de " +
        "<a href=\"https://github.com/Sefaria/Sefaria-Export\" rel=\"noopener noreferrer\" target=\"_blank\">Sefaria</a>" +
        " (source : tanach.us), domaine public.",
      "footer.aboutTitle": "En savoir plus sur cette coutume (en hébreu)",
      "settings.credit": "Créé par joka-7",
      "footer.link.github": "GitHub",
      "footer.link.site": "Site",
      "footer.link.repo": "Code",
      "footer.link.privacy": "Confidentialité",
      "footer.link.email": "E-mail",
      "footer.link.feedback": "Avis",
      "footer.verses": { one: "1 verset", other: "{n} versets" },
    },
  };

  // A fixed, always-Hebrew example shown inside the search placeholder in
  // every locale -- the field itself only ever accepts Hebrew names.
  var PLACEHOLDER_EXAMPLE = "אברהם, יצחק או שרה, רבקה";

  var LOCALES = ["he", "en", "fr"];
  var DEFAULT_LOCALE = "he";

  // Locale used for Intl.NumberFormat-style grouping (footer counts, "showing
  // X of Y"). Hebrew UI keeps Hebrew-Indic grouping via he-IL.
  var NUMBER_LOCALE = { he: "he-IL", en: "en-US", fr: "fr-FR" };

  function isSupported(locale) {
    return LOCALES.indexOf(locale) !== -1;
  }

  /* Fill {token} placeholders in a template string from a vars object. */
  function interpolate(template, vars) {
    if (!vars) return template;
    return template.replace(/\{(\w+)\}/g, function (match, key) {
      return Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : match;
    });
  }

  /*
   * t(locale, key, vars) — plain string lookup with interpolation.
   * Falls back to Hebrew, then to the key itself, so a missing translation
   * never renders as literal "undefined" in the UI.
   */
  function t(locale, key, vars) {
    var table = STRINGS[locale] || STRINGS[DEFAULT_LOCALE];
    var template = table[key];
    if (template == null) template = STRINGS[DEFAULT_LOCALE][key];
    if (template == null) return key;
    if (typeof template !== "string") return key; // a plural table, not a plain string
    return interpolate(template, vars);
  }

  /*
   * plural(locale, key, n) — picks "one"/"two"/"other" from a plural table
   * and interpolates {n} with locale-appropriate digit grouping. Hebrew has a
   * dedicated dual form (two names use "שני X" rather than "2 X"); English and
   * French only distinguish one/other.
   */
  function plural(locale, key, n) {
    var table = (STRINGS[locale] || STRINGS[DEFAULT_LOCALE])[key];
    if (!table) return String(n);
    var form = n === 1 ? "one" : (n === 2 && table.two) ? "two" : "other";
    var template = table[form] || table.other;
    return interpolate(template, { n: formatNumber(locale, n) });
  }

  function formatNumber(locale, n) {
    try {
      return n.toLocaleString(NUMBER_LOCALE[locale] || NUMBER_LOCALE[DEFAULT_LOCALE]);
    } catch (err) {
      return String(n);
    }
  }

  /*
   * Per-result-group worked examples, revealed on demand ("show example")
   * under that group's description. A group with no entry here simply gets
   * no toggle at all -- nothing to see until content is added. Keys match the
   * `exampleKey` passed to renderGroup/renderPairGroup in app.js:
   * group.letterMatch, group.exactWord, group.partialWord, pair.consecutive,
   * pair.reversed, pair.nearMiss. Add the Hebrew text first; keep English and
   * French entries in lockstep with any Hebrew addition.
   */
  var EXAMPLES = {
    // "group.letterMatch": { he: "...", en: "...", fr: "..." },
  };

  function example(locale, key) {
    var entry = EXAMPLES[key];
    if (!entry) return null;
    return entry[locale] || entry[DEFAULT_LOCALE] || null;
  }

  return {
    LOCALES: LOCALES,
    DEFAULT_LOCALE: DEFAULT_LOCALE,
    PLACEHOLDER_EXAMPLE: PLACEHOLDER_EXAMPLE,
    isSupported: isSupported,
    t: t,
    plural: plural,
    formatNumber: formatNumber,
    example: example,
  };
})();
