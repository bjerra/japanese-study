/* Battle game. Levels are built from lesson vocabulary and data/jlpt-kanji.json:
   kanji run N5, N4, N3, N2, N1, then no level, in that file's order, about five
   to a level. Each kanji keeps up to three words, shortest compounds first, and
   a word is not repeated inside the level, and the same spelling is kept once
   so the fight never shows two readings for one written word. Syllable tiles
   use the vocabulary game. */
(function (root) {
  var SAVE_KEY = "japanese-study-battle";
  var WORDS_PER_KANJI = 3;
  var KANJI_PER_LEVEL = 5;
  var HEARTS = 3;
  var BANDS = [
    { id: "N5", label: "N5" },
    { id: "N4", label: "N4" },
    { id: "N3", label: "N3" },
    { id: "N2", label: "N2" },
    { id: "N1", label: "N1" },
    { id: "none", label: "No JLPT level" }
  ];
  var BAND_INDEX = {};
  BANDS.forEach(function (band, index) { BAND_INDEX[band.id] = index; });

  var PACE_MS = { slow: 17000, normal: 11500, fast: 7600 };
  var KINDS = ["oni", "slime", "ghost", "tanuki", "kappa"];

  var SPRITES = {
    hero: '<svg class="actor-svg" viewBox="0 0 80 88" aria-hidden="true" focusable="false">' +
      '<ellipse cx="36" cy="84" rx="16" ry="3.2" fill="rgba(34,30,26,0.18)"/>' +
      '<rect x="58" y="30" width="5" height="28" rx="1.5" fill="#e4e8ee"/>' +
      '<rect x="55" y="54" width="11" height="4" rx="1" fill="#c4a574"/>' +
      '<rect x="59" y="58" width="3" height="7" rx="1" fill="#8a6238"/>' +
      '<rect x="26" y="68" width="7" height="12" rx="2" fill="#2c3f55"/>' +
      '<rect x="38" y="68" width="7" height="12" rx="2" fill="#2c3f55"/>' +
      '<path d="M22 46 L40 54 L56 44 L60 72 H20 Z" fill="#1e4d6b"/>' +
      '<path d="M40 54 L40 72" stroke="#16384e" stroke-width="1.5"/>' +
      '<rect x="22" y="58" width="36" height="6" rx="1" fill="#9c3418"/>' +
      '<circle cx="38" cy="28" r="15" fill="#f3c3a4"/>' +
      '<path d="M24 28 Q23 10 38 10 Q54 10 53 28 Q46 18 38 18 Q30 18 24 28" fill="#2a2420"/>' +
      '<path d="M24 24 H54" stroke="#9c3418" stroke-width="4.5" stroke-linecap="round"/>' +
      '<path d="M50 20 L64 14 L56 26 Z" fill="#9c3418"/>' +
      '<circle cx="32" cy="30" r="1.7" fill="#221e1a"/>' +
      '<circle cx="44" cy="30" r="1.7" fill="#221e1a"/>' +
      '<path d="M33 36 Q38 40 44 36" fill="none" stroke="#8a4b3a" stroke-width="1.3" stroke-linecap="round"/>' +
      '<circle cx="28" cy="34" r="2" fill="#e8947a" opacity="0.75"/>' +
      "</svg>",
    oni: '<svg class="actor-svg" viewBox="0 0 80 88" aria-hidden="true" focusable="false">' +
      '<ellipse cx="46" cy="84" rx="18" ry="3.2" fill="rgba(34,30,26,0.18)"/>' +
      '<rect x="4" y="46" width="26" height="6" rx="3" fill="#8a5a32" transform="rotate(-18 16 49)"/>' +
      '<circle cx="8" cy="40" r="7" fill="#e6c98a"/>' +
      '<path d="M30 48 L52 42 L64 78 H28 Z" fill="#c4473a"/>' +
      '<path d="M28 66 H64 L60 80 H32 Z" fill="#f2d48a"/>' +
      '<path d="M36 66 L37 80 M46 66 L46 80 M56 66 L54 80" stroke="#c4473a" stroke-width="2"/>' +
      '<circle cx="50" cy="32" r="16" fill="#d85a4a"/>' +
      '<path d="M38 20 L32 6 L44 16 Z" fill="#f4e2b8"/>' +
      '<path d="M56 18 L68 4 L60 20 Z" fill="#f4e2b8"/>' +
      '<ellipse cx="42" cy="32" rx="3.1" ry="3.5" fill="#f6e27a"/>' +
      '<ellipse cx="56" cy="31" rx="3.1" ry="3.5" fill="#f6e27a"/>' +
      '<circle cx="41" cy="32.5" r="1.4" fill="#221e1a"/>' +
      '<circle cx="55" cy="31.5" r="1.4" fill="#221e1a"/>' +
      '<path d="M44 40 L46 46 L48 40" fill="#fff"/>' +
      '<path d="M40 39 Q48 45 58 38" fill="none" stroke="#6d221c" stroke-width="1.4" stroke-linecap="round"/>' +
      "</svg>",
    slime: '<svg class="actor-svg" viewBox="0 0 80 88" aria-hidden="true" focusable="false">' +
      '<ellipse cx="40" cy="82" rx="20" ry="3.2" fill="rgba(34,30,26,0.15)"/>' +
      '<ellipse cx="40" cy="58" rx="28" ry="22" fill="#3aaa78"/>' +
      '<ellipse cx="40" cy="66" rx="20" ry="11" fill="#2d8d62"/>' +
      '<ellipse cx="30" cy="48" rx="8" ry="5" fill="#b6f0d2" opacity="0.85"/>' +
      '<circle cx="32" cy="56" r="3.3" fill="#173628"/>' +
      '<circle cx="48" cy="56" r="3.3" fill="#173628"/>' +
      '<circle cx="31" cy="55" r="1.1" fill="#fff"/>' +
      '<circle cx="47" cy="55" r="1.1" fill="#fff"/>' +
      '<path d="M34 65 Q40 70 48 64" fill="none" stroke="#174d36" stroke-width="1.6" stroke-linecap="round"/>' +
      "</svg>",
    ghost: '<svg class="actor-svg" viewBox="0 0 80 88" aria-hidden="true" focusable="false">' +
      '<ellipse cx="40" cy="84" rx="16" ry="3" fill="rgba(34,30,26,0.12)"/>' +
      '<path d="M16 70 Q16 26 40 22 Q64 26 64 70 L56 62 L48 76 L40 62 L32 76 L24 62 Z" fill="#f7f4ef" stroke="#d5cdc2" stroke-width="1.5"/>' +
      '<circle cx="31" cy="46" r="4" fill="#3d4d6e"/>' +
      '<circle cx="51" cy="46" r="4" fill="#3d4d6e"/>' +
      '<ellipse cx="40" cy="58" rx="4.5" ry="6" fill="#3d4d6e"/>' +
      "</svg>",
    tanuki: '<svg class="actor-svg" viewBox="0 0 80 88" aria-hidden="true" focusable="false">' +
      '<ellipse cx="40" cy="84" rx="18" ry="3.2" fill="rgba(34,30,26,0.18)"/>' +
      '<ellipse cx="64" cy="60" rx="11" ry="6" fill="#8a5a32" transform="rotate(-28 64 60)"/>' +
      '<path d="M58 58 Q70 52 74 62 Q66 66 58 62" fill="#f3ddc4"/>' +
      '<ellipse cx="40" cy="64" rx="22" ry="16" fill="#a56b3c"/>' +
      '<ellipse cx="38" cy="68" rx="13" ry="11" fill="#f3ddc4"/>' +
      '<path d="M22 42 L16 24 L32 36 Z" fill="#a56b3c"/>' +
      '<path d="M48 36 L64 22 L58 44 Z" fill="#a56b3c"/>' +
      '<circle cx="36" cy="40" r="16" fill="#c4844e"/>' +
      '<path d="M22 40 Q30 32 38 42 Q30 50 22 40" fill="#5c331c"/>' +
      '<circle cx="30" cy="40" r="2.2" fill="#221e1a"/>' +
      '<circle cx="44" cy="38" r="2.2" fill="#221e1a"/>' +
      '<ellipse cx="34" cy="46" rx="2.5" ry="1.7" fill="#5c331c"/>' +
      '<path d="M32 50 Q38 54 46 48" fill="none" stroke="#5c331c" stroke-width="1.4" stroke-linecap="round"/>' +
      "</svg>",
    kappa: '<svg class="actor-svg" viewBox="0 0 80 88" aria-hidden="true" focusable="false">' +
      '<ellipse cx="40" cy="84" rx="16" ry="3.2" fill="rgba(34,30,26,0.18)"/>' +
      '<ellipse cx="60" cy="58" rx="12" ry="14" fill="#2f6d45"/>' +
      '<ellipse cx="58" cy="58" rx="7" ry="9" fill="#3f8a5c"/>' +
      '<ellipse cx="38" cy="62" rx="20" ry="16" fill="#3e8f5b"/>' +
      '<path d="M10 50 L28 44 L28 56 Z" fill="#f2d48a"/>' +
      '<circle cx="36" cy="40" r="14" fill="#4ea36c"/>' +
      '<ellipse cx="36" cy="26" rx="16" ry="5" fill="#dceee4" stroke="#2f6d45" stroke-width="1.4"/>' +
      '<ellipse cx="36" cy="26" rx="8" ry="2.3" fill="#7eb8d4"/>' +
      '<circle cx="30" cy="40" r="2.3" fill="#173628"/>' +
      '<circle cx="42" cy="38" r="2.3" fill="#173628"/>' +
      "</svg>"
  };

  function buildLevels(lessons, table) {
    var api = root.JapaneseStudyGame;
    var wordMap = Object.create(null);
    var kanjiWords = Object.create(null);

    (lessons || []).forEach(function (lesson) {
      if (!lesson || typeof lesson !== "object") return;
      var vocab = Array.isArray(lesson.vocabulary) ? lesson.vocabulary : [];
      vocab.forEach(function (item) {
        if (!item || typeof item.word !== "string" || typeof item.reading !== "string") return;
        var word = item.word.replace(/^\s+|\s+$/g, "");
        var reading = item.reading.replace(/^\s+|\s+$/g, "");
        var meaning = typeof item.meaning === "string" ? item.meaning.replace(/^\s+|\s+$/g, "") : "";
        if (!word || !reading) return;
        var kanji = groupingKanji(word);
        if (!kanji.length) return;
        var tiles = api.kanaTiles(reading);
        if (!tiles.length) return;
        var key = word + "\n" + reading;
        if (!wordMap[key]) {
          wordMap[key] = { word: word, reading: reading, meaning: meaning, kanji: kanji, tiles: tiles };
        } else if (meaning && wordMap[key].meaning.indexOf(meaning) === -1) {
          wordMap[key].meaning = wordMap[key].meaning ? wordMap[key].meaning + "; " + meaning : meaning;
        }
        kanji.forEach(function (ch) {
          if (!kanjiWords[ch]) kanjiWords[ch] = [];
          if (kanjiWords[ch].indexOf(key) === -1) kanjiWords[ch].push(key);
        });
      });
    });

    var rank = Object.create(null);
    Object.keys(table || {}).forEach(function (ch, index) { rank[ch] = index; });

    var order = [];
    BANDS.forEach(function (band) {
      var chars = Object.keys(kanjiWords).filter(function (ch) { return bandOf(ch) === band.id; });
      chars.sort(function (a, b) {
        var ar = Object.prototype.hasOwnProperty.call(rank, a) ? rank[a] : 1000000 + a.codePointAt(0);
        var br = Object.prototype.hasOwnProperty.call(rank, b) ? rank[b] : 1000000 + b.codePointAt(0);
        return ar - br;
      });
      order = order.concat(chars);
    });

    var built = [];
    var index = 0;
    var guard = 0;
    while (index < order.length && guard < order.length + 5) {
      guard += 1;
      var band = bandOf(order[index]);
      var used = Object.create(null);
      var groups = [];
      var scan = index;
      while (groups.length < KANJI_PER_LEVEL && scan < order.length && bandOf(order[scan]) === band) {
        var picked = packWords(order[scan], used);
        if (!picked.length) break;
        picked.forEach(function (word) {
          used[word.word + "\n" + word.reading] = true;
          used["@" + word.word] = true;
        });
        groups.push({
          char: order[scan],
          words: picked.map(copyWord)
        });
        scan += 1;
      }
      if (!groups.length) {
        index += 1;
        continue;
      }
      built.push(makeLevel(band, groups));
      index = scan;
    }

    return numberLevels(mergeTails(built));

    function bandOf(ch) {
      var entry = table && table[ch];
      var id = entry && typeof entry[0] === "string" ? entry[0] : "none";
      return typeof BAND_INDEX[id] === "number" ? id : "none";
    }

    function packWords(ch, used) {
      var avail = [];
      (kanjiWords[ch] || []).forEach(function (key) {
        var word = wordMap[key];
        if (used[key] || used["@" + word.word]) return;
        avail.push(word);
      });
      avail.sort(function (a, b) {
        if (a.kanji.length !== b.kanji.length) return a.kanji.length - b.kanji.length;
        if (a.tiles.length !== b.tiles.length) return a.tiles.length - b.tiles.length;
        return a.reading.localeCompare(b.reading, "ja") || a.word.localeCompare(b.word, "ja");
      });
      var picked = [];
      var seenForm = Object.create(null);
      avail.forEach(function (word) {
        if (picked.length >= WORDS_PER_KANJI || seenForm[word.word]) return;
        seenForm[word.word] = true;
        picked.push(word);
      });
      return picked;
    }
  }

  function groupingKanji(text) {
    var found = [];
    var seen = Object.create(null);
    Array.from(String(text || "")).forEach(function (ch) {
      var code = ch.codePointAt(0);
      var kanji = (
        (code >= 0x3400 && code <= 0x4dbf) ||
        (code >= 0x4e00 && code <= 0x9fff) ||
        (code >= 0xf900 && code <= 0xfaff) ||
        (code >= 0x20000 && code <= 0x3ffff)
      );
      if (!kanji || seen[ch]) return;
      seen[ch] = true;
      found.push(ch);
    });
    return found;
  }

  function copyWord(word) {
    return {
      word: word.word,
      reading: word.reading,
      meaning: word.meaning,
      tiles: word.tiles.slice()
    };
  }

  function makeLevel(band, groups) {
    return {
      id: band + ":" + groups.map(function (group) { return group.char; }).join(""),
      band: band,
      kanji: groups
    };
  }

  function mergeTails(list) {
    var out = [];
    list.forEach(function (level) {
      var prev = out[out.length - 1];
      var merge = prev && prev.band === level.band && level.kanji.length < 3 &&
        prev.kanji.length + level.kanji.length <= 7;
      if (!merge) {
        out.push(level);
        return;
      }
      var used = Object.create(null);
      prev.kanji.forEach(function (group) {
        group.words.forEach(function (word) {
          used[word.word + "\n" + word.reading] = true;
          used["@" + word.word] = true;
        });
      });
      level.kanji.forEach(function (group) {
        var words = group.words.filter(function (word) {
          var key = word.word + "\n" + word.reading;
          return !used[key] && !used["@" + word.word];
        });
        words.forEach(function (word) {
          used[word.word + "\n" + word.reading] = true;
          used["@" + word.word] = true;
        });
        if (!words.length) return;
        prev.kanji.push({ char: group.char, words: words });
      });
      prev.id = prev.band + ":" + prev.kanji.map(function (group) { return group.char; }).join("");
    });
    return out;
  }

  function numberLevels(list) {
    var count = Object.create(null);
    list.forEach(function (level) {
      count[level.band] = (count[level.band] || 0) + 1;
      var name = level.band === "none" ? "No level" : level.band;
      level.label = name + " · " + count[level.band];
      var band = null;
      for (var i = 0; i < BANDS.length; i += 1) {
        if (BANDS[i].id === level.band) band = BANDS[i];
      }
      level.bandLabel = band ? band.label : name;
    });
    return list;
  }

  function wordCount(level) {
    var count = 0;
    level.kanji.forEach(function (group) { count += group.words.length; });
    return count;
  }

  function wordsOf(level) {
    var list = [];
    level.kanji.forEach(function (group) {
      group.words.forEach(function (word) { list.push(word); });
    });
    return list;
  }

  root.JapaneseStudyBattle = { buildLevels: buildLevels };

  if (typeof document === "undefined") return;

  var app = null;
  var liveEl = null;
  var levels = [];
  var pace = "normal";
  var current = null;
  var stopRun = function () {};
  var pressTile = function () {};
  var focusTimer = 0;

  document.addEventListener("DOMContentLoaded", boot);
  document.addEventListener("keydown", onKeyDown);

  function boot() {
    var status = document.getElementById("battle-status");
    app = document.getElementById("battle-app");
    liveEl = document.getElementById("battle-live");
    if (!status || !app) return;
    app.addEventListener("click", onAppClick);

    Promise.all([fetchJson("lessons/index.json"), fetchJson("data/jlpt-kanji.json")])
      .then(function (loaded) {
        var table = loaded[1] && loaded[1].kanji ? loaded[1].kanji : {};
        var ids = lessonIds(loaded[0]);
        return Promise.all(ids.map(function (id) {
          return fetchJson("lessons/" + id + ".json");
        })).then(function (lessonList) {
          return { lessons: lessonList, table: table };
        });
      })
      .then(function (loaded) {
        if (!root.JapaneseStudyGame) throw new Error("Could not start the battle game.");
        levels = buildLevels(loaded.lessons, loaded.table);
        pace = readSave().pace;
        status.hidden = true;
        app.hidden = false;
        showPicker();
      })
      .catch(function (error) {
        var hint = location.protocol === "file:"
          ? " Open the site through a local web server, not as a file."
          : "";
        status.hidden = false;
        status.classList.add("error");
        status.textContent = (error && error.message ? error.message : "Could not load the game.") + hint;
      });
  }

  function fetchJson(url) {
    return fetch(url).then(function (response) {
      if (!response.ok) throw new Error("Could not load " + url + " (" + response.status + ").");
      return response.text();
    }).then(function (text) {
      return JSON.parse(text.replace(/^\uFEFF/, ""));
    });
  }

  function lessonIds(index) {
    var ids = [];
    var lessonsIn = index && Array.isArray(index.lessons) ? index.lessons : [];
    var stories = index && Array.isArray(index.stories) ? index.stories : [];
    lessonsIn.forEach(add);
    stories.forEach(function (story) {
      var parts = story && Array.isArray(story.parts) ? story.parts : [];
      parts.forEach(add);
    });
    function add(id) {
      if (typeof id === "string" && id && ids.indexOf(id) === -1) ids.push(id);
    }
    return ids;
  }

  function onAppClick(event) {
    var button = event.target.closest("button");
    if (!button || !app.contains(button)) return;
    var action = button.dataset.action;
    if (action === "level") {
      var level = findLevel(button.dataset.id);
      if (level) showPreview(level);
    } else if (action === "back") {
      showPicker();
    } else if (action === "pace") {
      setPace(button.dataset.pace);
    } else if (action === "start" || action === "again") {
      if (current) startFight(current);
    } else if (action === "preview") {
      if (current) showPreview(current);
    } else if (action === "quit") {
      if (current) showPreview(current);
      else showPicker();
    } else if (action === "next") {
      var next = nextLevel(current);
      if (next) showPreview(next);
    } else if (action === "tile") {
      pressTile(button);
    }
  }

  function onKeyDown(event) {
    if (!document.body.classList.contains("is-fighting")) return;
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    var index = -1;
    if (event.key >= "1" && event.key <= "9") index = Number(event.key) - 1;
    else if (event.key === "0") index = 9;
    if (index < 0) return;
    var buttons = app.querySelectorAll(".battle-tiles .tile");
    if (index >= buttons.length) return;
    event.preventDefault();
    pressTile(buttons[index]);
  }

  function findLevel(id) {
    for (var i = 0; i < levels.length; i += 1) {
      if (levels[i].id === id) return levels[i];
    }
    return null;
  }

  function nextLevel(level) {
    if (!level) return null;
    for (var i = 0; i < levels.length; i += 1) {
      if (levels[i].id === level.id) return levels[i + 1] || null;
    }
    return null;
  }

  function levelIndex(level) {
    for (var i = 0; i < levels.length; i += 1) {
      if (levels[i].id === level.id) return i;
    }
    return 0;
  }

  function showPicker() {
    stopRun();
    current = null;
    document.body.classList.remove("is-fighting");
    var save = readSave();
    var cleared = 0;
    levels.forEach(function (level) {
      if (save.levels[level.id] && save.levels[level.id].cleared) cleared += 1;
    });

    app.replaceChildren();
    var page = el("div", "battle-picker");
    page.append(el("p", "page-kicker", "Game"));
    var title = el("h1", null, "Battle");
    page.append(title);
    var lead = el("p", "lede", "Each level is a short wave of about five kanji, from N5 upward. Preview the words, then spell them before the enemies reach you.");
    page.append(lead);
    if (!levels.length) {
      page.append(el("p", "panel", "No kanji vocabulary yet."));
      app.append(page);
      return;
    }
    var progress = el("p", "battle-progress", cleared + " of " + levels.length + " levels cleared");
    page.append(progress);

    BANDS.forEach(function (band) {
      var group = levels.filter(function (level) { return level.band === band.id; });
      if (!group.length) return;
      var done = 0;
      group.forEach(function (level) {
        if (save.levels[level.id] && save.levels[level.id].cleared) done += 1;
      });
      var section = el("section", "battle-band");
      var heading = el("h2");
      heading.append(document.createTextNode(band.label));
      heading.append(el("span", null, done + "/" + group.length + " cleared"));
      section.append(heading);
      var list = el("div", "battle-levels");
      group.forEach(function (level) {
        list.append(levelButton(level, save.levels[level.id]));
      });
      section.append(list);
      page.append(section);
    });

    app.append(page);
    window.scrollTo(0, 0);
    focusNode(title);
  }

  function levelButton(level, record) {
    var cleared = !!(record && record.cleared);
    var best = record && record.best ? record.best : 0;
    var button = el("button", "battle-level" + (cleared ? " is-cleared" : ""));
    button.type = "button";
    button.dataset.action = "level";
    button.dataset.id = level.id;

    var mark = el("span", "battle-level-mark", "✓");
    mark.setAttribute("aria-hidden", "true");
    var name = el("span", "battle-level-name", level.label);
    var kanji = el("span", "battle-level-kanji");
    kanji.lang = "ja";
    kanji.setAttribute("translate", "no");
    kanji.textContent = level.kanji.map(function (group) { return group.char; }).join(" ");
    var count = wordCount(level);
    var metaText = count + (count === 1 ? " word" : " words");
    if (best) metaText += " · Best " + best;
    var meta = el("span", "battle-level-meta", metaText);
    button.append(mark, name, kanji, meta);
    if (cleared) button.append(el("span", "sr-only", "Cleared"));
    return button;
  }

  function showPreview(level) {
    stopRun();
    current = level;
    document.body.classList.remove("is-fighting");
    var record = readSave().levels[level.id] || { cleared: false, best: 0 };
    app.replaceChildren();

    var page = el("div", "battle-preview");
    var back = el("button", "battle-back", "Levels");
    back.type = "button";
    back.dataset.action = "back";
    page.append(back);

    var title = el("h1", null, level.label);
    page.append(title);
    var count = wordCount(level);
    var lead = el("p", "lede");
    lead.textContent = level.kanji.length + " kanji · " + count + (count === 1 ? " word" : " words") +
      ". Readings are shown here so you can study them. In the fight, the enemies arrive in a shuffled order.";
    page.append(lead);

    var recordLine = el("p", "battle-record");
    if (record.cleared) recordLine.append(el("span", "battle-record-clear", "Cleared"));
    if (record.best) {
      recordLine.append(el("span", null, (record.cleared ? " · " : "") + "Best " + record.best));
    }
    if (!record.cleared && !record.best) recordLine.textContent = "Not cleared yet";
    page.append(recordLine);

    level.kanji.forEach(function (group) {
      var block = el("section", "preview-kanji");
      var glyph = el("h2", "preview-char", group.char);
      glyph.lang = "ja";
      glyph.setAttribute("translate", "no");
      var list = el("ul", "preview-words");
      group.words.forEach(function (word) {
        var item = el("li", "preview-row");
        var written = el("span", "preview-word", word.word);
        written.lang = "ja";
        written.setAttribute("translate", "no");
        var reading = el("span", "preview-reading", word.reading);
        reading.lang = "ja";
        reading.setAttribute("translate", "no");
        var meaning = el("span", "preview-meaning", word.meaning);
        item.append(written, reading, meaning);
        list.append(item);
      });
      block.append(glyph, list);
      page.append(block);
    });

    var dock = el("div", "battle-dock");
    var inner = el("div", "battle-dock-inner");
    var paceGroup = el("div", "battle-pace");
    paceGroup.setAttribute("role", "group");
    paceGroup.setAttribute("aria-label", "Pace");
    [
      ["slow", "Slow"],
      ["normal", "Normal"],
      ["fast", "Fast"]
    ].forEach(function (item) {
      var button = el("button", "pace-btn", item[1]);
      button.type = "button";
      button.dataset.action = "pace";
      button.dataset.pace = item[0];
      button.setAttribute("aria-pressed", pace === item[0] ? "true" : "false");
      paceGroup.append(button);
    });
    var start = el("button", "game-next battle-start", "Start fight");
    start.type = "button";
    start.dataset.action = "start";
    inner.append(paceGroup, start);
    dock.append(inner);
    page.append(dock);
    app.append(page);
    window.scrollTo(0, 0);
    focusNode(title);
  }

  function setPace(value) {
    if (value !== "slow" && value !== "normal" && value !== "fast") return;
    pace = value;
    var data = readSave();
    data.pace = pace;
    writeSave(data);
    app.querySelectorAll("[data-action='pace']").forEach(function (button) {
      button.setAttribute("aria-pressed", button.dataset.pace === pace ? "true" : "false");
    });
  }

  function syncBattleViewport() {
    var view = window.visualViewport;
    var height = view && view.height ? view.height : window.innerHeight;
    var top = view && isFinite(view.offsetTop) ? view.offsetTop : 0;
    var rootStyle = document.documentElement.style;
    rootStyle.setProperty("--battle-height", Math.round(height) + "px");
    rootStyle.setProperty("--battle-top", Math.round(top) + "px");
  }

  function clearBattleViewport() {
    var view = window.visualViewport;
    window.removeEventListener("resize", syncBattleViewport);
    if (view) {
      view.removeEventListener("resize", syncBattleViewport);
      view.removeEventListener("scroll", syncBattleViewport);
    }
    document.documentElement.style.removeProperty("--battle-height");
    document.documentElement.style.removeProperty("--battle-top");
  }

  function watchBattleViewport() {
    clearBattleViewport();
    syncBattleViewport();
    var view = window.visualViewport;
    window.addEventListener("resize", syncBattleViewport);
    if (view) {
      view.addEventListener("resize", syncBattleViewport);
      view.addEventListener("scroll", syncBattleViewport);
    }
  }

  function startFight(level) {
    stopRun();
    current = level;
    document.body.classList.add("is-fighting");
    watchBattleViewport();
    window.scrollTo(0, 0);

    var queue = shuffle(wordsOf(level));
    var index = 0;
    var hearts = HEARTS;
    var score = 0;
    var defeated = 0;
    var missed = [];
    var phase = "spawn";
    var spawnT = 0;
    var progress = 0;
    var duration = 8000;
    var hp = 1;
    var maxHp = 1;
    var placed = [];
    var shuffled = [];
    var token = {};
    var timers = [];
    var raf = 0;
    var lastNow = 0;
    var ended = false;
    var kindOffset = levelIndex(level);

    app.replaceChildren();
    var fight = el("div", "battle-fight");

    var hud = el("div", "battle-hud");
    var heartsEl = el("div", "battle-hearts");
    heartsEl.setAttribute("role", "img");
    var nameEl = el("p", "battle-hud-level", level.label);
    var scoreEl = el("p", "battle-score", "0");
    var countEl = el("p", "battle-count");
    var quit = el("button", "battle-quit", "Quit");
    quit.type = "button";
    quit.dataset.action = "quit";
    hud.append(heartsEl, nameEl, scoreEl, countEl, quit);

    var arena = el("div", "battle-arena");
    var sun = el("div", "battle-sun");
    sun.setAttribute("aria-hidden", "true");
    var hero = el("div", "hero");
    hero.setAttribute("aria-hidden", "true");
    var heroSprite = el("div", "hero-sprite");
    mountSvg(heroSprite, SPRITES.hero);
    hero.append(heroSprite);
    var enemy = el("div", "enemy");
    var enemyBody = el("div", "enemy-body");
    var plate = el("p", "enemy-placard");
    plate.lang = "ja";
    plate.setAttribute("translate", "no");
    plate.setAttribute("aria-hidden", "true");
    var enemySprite = el("div", "enemy-sprite");
    var hpBar = el("div", "enemy-hp");
    hpBar.setAttribute("aria-hidden", "true");
    var hpFill = el("span");
    hpBar.append(hpFill);
    enemyBody.append(plate, enemySprite, hpBar);
    enemy.append(enemyBody);
    var slash = el("div", "slash");
    slash.hidden = true;
    slash.setAttribute("aria-hidden", "true");
    var banner = el("div", "battle-banner");
    banner.hidden = true;
    var bannerWord = el("p", "battle-banner-word");
    bannerWord.lang = "ja";
    bannerWord.setAttribute("translate", "no");
    var bannerRead = el("p", "battle-banner-reading");
    bannerRead.lang = "ja";
    bannerRead.setAttribute("translate", "no");
    var bannerMean = el("p", "battle-banner-meaning");
    banner.append(bannerWord, bannerRead, bannerMean);
    arena.append(sun, hero, enemy, slash, banner);

    var prompt = el("p", "battle-prompt");
    prompt.lang = "ja";
    prompt.setAttribute("translate", "no");
    var slotsEl = el("div", "battle-slots");
    slotsEl.setAttribute("role", "group");
    var tilesEl = el("div", "battle-tiles");
    var keys = el("p", "sr-only", "Number keys 1 through 9 match the syllable tiles from left to right, top row first.");
    var answers = el("div", "battle-answers");
    answers.append(prompt, slotsEl, tilesEl, keys);
    fight.append(hud, arena, answers);
    app.append(fight);

    heroSprite.addEventListener("animationend", function (event) {
      if (event.animationName === "battle-lunge") heroSprite.classList.remove("is-lunging");
    });
    enemySprite.addEventListener("animationend", function (event) {
      if (event.animationName === "battle-knock") enemySprite.classList.remove("is-hit");
    });

    function later(fn, ms) {
      var id = setTimeout(function () {
        if (!token) return;
        fn();
      }, ms);
      timers.push(id);
    }

    function halt() {
      token = null;
      document.body.classList.remove("is-fighting");
      clearBattleViewport();
      cancelAnimationFrame(raf);
      timers.forEach(function (id) { clearTimeout(id); });
      timers = [];
      pressTile = function () {};
      window.removeEventListener("resize", placeEnemy);
    }
    stopRun = halt;

    window.addEventListener("resize", placeEnemy);
    pressTile = function (button) {
      if (!token || button.disabled) return;
      if (phase !== "spawn" && phase !== "run") return;
      var item = queue[index];
      var tileIndex = Number(button.dataset.index);
      if (shuffled[tileIndex] !== item.tiles[placed.length]) {
        button.classList.remove("is-shake");
        void button.offsetWidth;
        button.classList.add("is-shake");
        announce("Wrong syllable.");
        return;
      }
      placed.push(tileIndex);
      button.disabled = true;
      paintSlots(true);
      attack();
      if (placed.length === item.tiles.length) defeat();
      else announce("Correct. " + placed.length + " of " + item.tiles.length + ".");
    };

    function attack() {
      hp = Math.max(0, hp - 1);
      updateHp();
      if (phase === "run") progress = Math.max(0, progress - 0.05);
      heroSprite.classList.remove("is-lunging");
      void heroSprite.offsetWidth;
      heroSprite.classList.add("is-lunging");
      enemySprite.classList.remove("is-hit");
      void enemySprite.offsetWidth;
      enemySprite.classList.add("is-hit");
      flySlash();
      updateHud();
    }

    function flySlash() {
      var box = arena.getBoundingClientRect();
      var heroBox = hero.getBoundingClientRect();
      var enemyBox = enemy.getBoundingClientRect();
      var dx = enemyBox.left - heroBox.right;
      if (dx < 18) dx = 18;
      slash.hidden = false;
      slash.style.left = (heroBox.right - box.left - 4) + "px";
      slash.style.top = (heroBox.top - box.top + heroBox.height * 0.36) + "px";
      slash.style.setProperty("--dx", dx + "px");
      slash.classList.remove("is-flying");
      void slash.offsetWidth;
      slash.classList.add("is-flying");
      later(function () {
        slash.hidden = true;
        slash.classList.remove("is-flying");
      }, motionMs(220));
    }

    function defeat() {
      var item = queue[index];
      var distance = phase === "spawn" ? 1 : 1 - Math.min(1, Math.max(0, progress));
      score += 50 + 25 * item.tiles.length + Math.round(distance * 50);
      defeated += 1;
      phase = "pause";
      hp = 0;
      updateHp();
      scoreEl.classList.remove("is-bump");
      void scoreEl.offsetWidth;
      scoreEl.classList.add("is-bump");
      enemy.classList.add("is-down");
      showBanner("clear", item);
      announce("Defeated. " + (item.meaning || item.word));
      updateHud();
      later(afterBanner, motionMs(1100));
    }

    function onReach() {
      var item = queue[index];
      phase = "pause";
      hearts -= 1;
      missed.push(item);
      renderHearts(true);
      showBanner("miss", item);
      announce("Reached you. " + item.word + ", " + item.reading + ", " + item.meaning + ". " + heartLabel() + ".");
      updateHud();
      later(afterBanner, motionMs(1400));
    }

    function afterBanner() {
      if (hearts <= 0) finish(false);
      else if (index + 1 >= queue.length) finish(true);
      else {
        index += 1;
        beginEnemy();
      }
    }

    function finish(cleared) {
      if (ended || !token) return;
      ended = true;
      var result = recordRun(level, score, cleared);
      var snapshot = {
        score: score,
        defeated: defeated,
        total: queue.length,
        missed: missed.slice(),
        hearts: hearts,
        cleared: cleared,
        improved: result.improved,
        best: result.best
      };
      halt();
      showSummary(level, snapshot);
    }

    function beginEnemy() {
      var item = queue[index];
      placed = [];
      phase = "spawn";
      spawnT = 0;
      progress = 0;
      hp = item.tiles.length;
      maxHp = hp;
      duration = (PACE_MS[pace] || PACE_MS.normal) * (0.72 + 0.09 * item.tiles.length);
      shuffled = root.JapaneseStudyGame.shuffleTiles(item.tiles);
      enemy.classList.remove("is-down");
      mountSvg(enemySprite, SPRITES[KINDS[(index + kindOffset) % KINDS.length]]);
      plate.textContent = item.word;
      prompt.textContent = item.word;
      updateHp();
      paintSlots(false);
      paintTiles();
      hideBanner();
      updateHud();
      placeEnemy();
      announce("Enemy " + (index + 1) + " of " + queue.length + ". " + item.word);
    }

    function paintSlots(markNew) {
      slotsEl.replaceChildren();
      var answer = placed.map(function (tileIndex) { return shuffled[tileIndex]; });
      queue[index].tiles.forEach(function (_tile, slotIndex) {
        var slot = el("span", "slot" + (answer[slotIndex] ? " filled" : ""));
        slot.textContent = answer[slotIndex] || "";
        if (markNew && slotIndex === placed.length - 1) slot.classList.add("is-new");
        slotsEl.append(slot);
      });
      slotsEl.setAttribute("aria-label", answer.length ? "Answer so far, " + answer.join(" ") : "Answer so far, empty");
    }

    function paintTiles() {
      tilesEl.replaceChildren();
      shuffled.forEach(function (text, tileIndex) {
        var button = el("button", "tile");
        button.type = "button";
        button.lang = "ja";
        button.setAttribute("translate", "no");
        button.dataset.action = "tile";
        button.dataset.index = String(tileIndex);
        button.textContent = text;
        var keyName = tileIndex < 9 ? String(tileIndex + 1) : "0";
        if (tileIndex < 10) {
          var key = el("span", "tile-key", keyName);
          key.setAttribute("aria-hidden", "true");
          button.append(key);
        }
        button.setAttribute("aria-label", "Syllable " + text + (tileIndex < 10 ? ", key " + keyName : ""));
        tilesEl.append(button);
      });
    }

    function updateHp() {
      var ratio = maxHp ? Math.max(0, hp) / maxHp : 0;
      hpFill.style.transform = "scaleX(" + ratio + ")";
      hpFill.classList.toggle("is-low", ratio > 0 && ratio <= 0.34);
    }

    function updateHud() {
      scoreEl.textContent = "Score " + score;
      countEl.textContent = (index + 1) + "/" + queue.length;
    }

    function renderHearts(justLost) {
      heartsEl.replaceChildren();
      for (var i = 0; i < HEARTS; i += 1) {
        var heart = el("span", i < hearts ? "is-on" : "is-off", "♥");
        heart.setAttribute("aria-hidden", "true");
        if (justLost && i === hearts) heart.classList.add("is-break");
        heartsEl.append(heart);
      }
      heartsEl.setAttribute("aria-label", heartLabel());
    }

    function heartLabel() {
      return hearts + (hearts === 1 ? " heart left" : " hearts left");
    }

    function showBanner(mode, item) {
      banner.hidden = false;
      banner.classList.toggle("is-miss", mode === "miss");
      banner.classList.toggle("is-clear", mode === "clear");
      bannerWord.hidden = mode !== "miss";
      bannerRead.hidden = mode !== "miss";
      bannerWord.textContent = item.word;
      bannerRead.textContent = item.reading;
      bannerMean.textContent = item.meaning || "";
    }

    function hideBanner() {
      banner.hidden = true;
      banner.classList.remove("is-miss", "is-clear");
    }

    function placeEnemy() {
      if (!token) return;
      var width = arena.clientWidth || 320;
      var half = 48;
      var start = width - half - 12;
      var end = 124;
      var off = width + half;
      var x;
      if (phase === "spawn") {
        var t = Math.min(1, spawnT);
        var ease = 1 - Math.pow(1 - t, 2);
        x = off + (start - off) * ease;
      } else {
        var p = Math.max(0, Math.min(1, progress));
        x = start + (end - start) * p;
      }
      enemy.style.left = x + "px";
    }

    function loop(now) {
      if (!token) return;
      if (!lastNow) lastNow = now;
      var dt = Math.min(48, now - lastNow);
      lastNow = now;
      if (phase === "spawn") {
        spawnT += dt / 340;
        if (spawnT >= 1) {
          spawnT = 1;
          phase = "run";
        }
      } else if (phase === "run") {
        progress += dt / duration;
        if (progress >= 1) {
          progress = 1;
          phase = "pause";
          onReach();
        }
      }
      if (!token) return;
      placeEnemy();
      raf = requestAnimationFrame(loop);
    }

    renderHearts(false);
    beginEnemy();
    focusNode(prompt);
    raf = requestAnimationFrame(loop);
  }

  function showSummary(level, snapshot) {
    document.body.classList.remove("is-fighting");
    app.replaceChildren();
    var page = el("div", "battle-summary");
    page.append(el("p", "page-kicker", snapshot.cleared ? "Level clear" : "Game over"));
    var title = el("h1", null, snapshot.cleared ? level.label : "Game over");
    page.append(title);
    if (!snapshot.cleared) page.append(el("p", "battle-record", level.label));

    var stats = el("dl", "battle-stats");
    addStat(stats, "Score", String(snapshot.score) + (snapshot.improved ? " · New best" : ""));
    addStat(stats, "Best", String(snapshot.best));
    addStat(stats, "Defeated", snapshot.defeated + " of " + snapshot.total);
    if (snapshot.cleared) addStat(stats, "Hearts left", String(snapshot.hearts));
    page.append(stats);

    var missedTitle = el("h2", "battle-missed-title", "Missed words");
    page.append(missedTitle);
    if (!snapshot.missed.length) {
      page.append(el("p", "battle-record", "Nothing got through."));
    } else {
      var list = el("ul", "battle-missed");
      snapshot.missed.forEach(function (word) {
        var item = el("li", "preview-row");
        var written = el("span", "preview-word", word.word);
        written.lang = "ja";
        written.setAttribute("translate", "no");
        var reading = el("span", "preview-reading", word.reading);
        reading.lang = "ja";
        reading.setAttribute("translate", "no");
        item.append(written, reading, el("span", "preview-meaning", word.meaning));
        list.append(item);
      });
      page.append(list);
    }

    var actions = el("div", "battle-actions");
    var next = snapshot.cleared ? nextLevel(level) : null;
    if (next) actions.append(actionButton("game-next", "Next level", "next"));
    actions.append(actionButton(next ? "game-secondary" : "game-next", "Fight again", "again"));
    actions.append(actionButton("game-secondary", "Preview", "preview"));
    actions.append(actionButton("game-secondary", "All levels", "back"));
    page.append(actions);
    app.append(page);
    focusNode(title);
    announce(snapshot.cleared
      ? "Level clear. Score " + snapshot.score + "."
      : "Game over. Score " + snapshot.score + ".");
  }

  function addStat(list, label, value) {
    var dt = el("dt", null, label);
    var dd = el("dd", null, value);
    list.append(dt, dd);
  }

  function actionButton(className, text, action) {
    var button = el("button", className, text);
    button.type = "button";
    button.dataset.action = action;
    return button;
  }

  function recordRun(level, score, cleared) {
    var data = readSave();
    var row = data.levels[level.id] || { cleared: false, best: 0 };
    var improved = score > row.best;
    if (improved) row.best = score;
    if (cleared) row.cleared = true;
    if (improved || cleared || data.levels[level.id]) data.levels[level.id] = row;
    data.pace = pace;
    writeSave(data);
    return { improved: improved, best: row.best };
  }

  function readSave() {
    var data = { pace: "normal", levels: {} };
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return data;
      if (parsed.pace === "slow" || parsed.pace === "normal" || parsed.pace === "fast") data.pace = parsed.pace;
      var stored = parsed.levels;
      if (!stored || typeof stored !== "object" || Array.isArray(stored)) return data;
      Object.keys(stored).forEach(function (id) {
        var row = stored[id];
        if (!row || typeof row !== "object") return;
        var best = Number(row.best);
        if (!isFinite(best) || best < 0) best = 0;
        data.levels[id] = { cleared: !!row.cleared, best: Math.floor(best) };
      });
    } catch (e) {}
    return data;
  }

  function writeSave(data) {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (e) {}
  }

  function shuffle(items) {
    var copy = items.slice();
    for (var i = copy.length - 1; i > 0; i -= 1) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function motionMs(ms) {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return Math.min(ms, 420);
    }
    return ms;
  }

  function announce(text) {
    if (!liveEl) return;
    liveEl.textContent = "";
    window.setTimeout(function () {
      if (liveEl) liveEl.textContent = text;
    }, 30);
  }

  function focusNode(node) {
    if (!node) return;
    node.tabIndex = -1;
    window.clearTimeout(focusTimer);
    focusTimer = window.setTimeout(function () { node.focus(); }, 0);
  }

  function mountSvg(host, markup) {
    host.replaceChildren();
    if (markup.indexOf("xmlns=") === -1) {
      markup = markup.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
    }
    var parsed = new DOMParser().parseFromString(markup, "image/svg+xml");
    if (!parsed || parsed.querySelector("parsererror")) return;
    host.append(document.importNode(parsed.documentElement, true));
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
