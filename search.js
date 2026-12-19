// Offline name search that tolerates typing mistakes. Everything is held in memory: a few hundred names.
"use strict";
var Search = (function () {
  function fold(s) {
    s = String(s).toLowerCase().normalize("NFD");
    // Drop accents on Latin letters only. Indic vowel signs must stay.
    s = s.replace(/[\u0300-\u036f]/g, "").normalize("NFC");
    return s.replace(/[-_/.,;:()'"’“”]+/g, " ").replace(/\s+/g, " ").trim();
  }

  // Edit distance with swapped neighbours, stopping early above `max`.
  function distance(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev2 = null, prev = [], i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      var cur = [i], best = i;
      for (j = 1; j <= b.length; j++) {
        var cost = a[i - 1] === b[j - 1] ? 0 : 1;
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], prev2[j - 2] + 1);
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return max + 1;
      prev2 = prev; prev = cur;
    }
    return prev[b.length];
  }

  // Spell by sound for the typing-mistake search: afid = aphid, skale = scale.
  function sound(s) { return s.replace(/ph/g, "f").replace(/c(?=[aouklrt])|ck/g, "k").replace(/([a-z])\1/g, "$1"); }

  function allowed(n) { return n < 4 ? 0 : n < 7 ? 1 : 2; }

  // entries: [{type, id, name, sci, aliases}] -> index
  function index(entries) {
    var rows = [];
    entries.forEach(function (e) {
      var seen = {};
      [e.name, e.sci].concat(e.aliases || []).forEach(function (label, n) {
        if (!label) return;
        var key = fold(label);
        if (!key || seen[key]) return;
        seen[key] = 1;
        rows.push({ e: e, label: label, key: key, snd: sound(key), words: key.split(" "), main: n === 0 });
      });
    });
    return rows;
  }

  function scoreRow(row, q, qWords) {
    if (row.key === q) return { s: 100, how: "exact" };
    if (row.key.indexOf(q) === 0) return { s: 85 - Math.min(10, row.key.length - q.length) / 2, how: "start" };
    // every typed word starts some word of the name
    if (qWords.every(function (w) { return row.words.some(function (x) { return x.indexOf(w) === 0; }); })) return { s: 70, how: "word" };
    if (q.length >= 4 && row.key.indexOf(q) > 0) return { s: 60, how: "inside" };
    var typed = q;
    q = sound(q); qWords = q.split(" ");
    if (q === row.snd) return { s: 57, how: "fuzzy" };
    var max = allowed(typed.length);
    if (max) {
      var d = distance(q, row.snd, max);
      if (d <= max) return { s: 55 - d * 6, how: "fuzzy" };
      // typing in progress: compare with the same length of the name
      d = distance(q, row.snd.slice(0, q.length), max);
      if (d <= max) return { s: 48 - d * 6, how: "fuzzy" };
      // each typed word close to some word of the name
      var sum = 0, ok = qWords.every(function (w) {
        var m = allowed(w.length), b = 9;
        row.snd.split(" ").forEach(function (x) { var y = distance(w, x, m); if (y < b) b = y; });
        sum += b;
        return b <= m;
      });
      if (ok) return { s: 46 - sum * 5, how: "fuzzy" };
    }
    return null;
  }

  function find(rows, text, limit) {
    var q = fold(text);
    if (!q) return { list: [], level: null };
    var qWords = q.split(" "), best = {};
    rows.forEach(function (row) {
      var r = scoreRow(row, q, qWords);
      if (!r) return;
      var s = r.s + (row.main ? 2 : 0) + (row.e.type === "page" ? 3 : 0), k = row.e.type + ":" + row.e.id;
      if (!best[k] || best[k].score < s) best[k] = { entry: row.e, label: row.label, how: r.how, score: s };
    });
    var list = Object.keys(best).map(function (k) { return best[k]; });
    list.sort(function (a, b) { return b.score - a.score || (a.entry.name < b.entry.name ? -1 : 1); });
    // A spelling guess is only useful when nothing matches as typed.
    if (list.length && list[0].how !== "fuzzy") list = list.filter(function (x) { return x.how !== "fuzzy"; });
    list = list.slice(0, limit || 8);
    var level = null, exact = list.filter(function (x) { return x.how === "exact"; });
    if (exact.length === 1) level = "high";
    else if (list.length === 1) level = "medium";
    else if (list.length > 1) level = "low";
    return { list: list, level: level };
  }

  return { fold: fold, distance: distance, index: index, find: find };
})();
if (typeof module !== "undefined") module.exports = Search;
