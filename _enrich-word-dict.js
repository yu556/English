/**
 * Enrich WORD_DICT with Youdao-style entries for clickable review words.
 * Run: node _enrich-word-dict.js
 */
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const SKIP = new Set([
  "a", "an", "the", "and", "or", "but", "of", "to", "in", "on", "at", "for", "with",
  "from", "by", "as", "is", "are", "was", "were", "be", "been", "am", "do", "does",
  "did", "not", "no", "yes", "i", "you", "he", "she", "it", "we", "they", "my",
  "your", "his", "her", "its", "our", "their", "me", "him", "them", "us",
  "this", "that", "these", "those", "adj", "adv", "noun", "verb", "pos", "zh",
  "en", "simple", "sentences", "each", "word", "one", "bi", "ee", "er", "ess",
  "ian", "ist", "ity", "ence", "sion", "ment", "ness", "ful", "less", "able",
  "ible", "ous", "ive", "al", "ic", "ize", "ise", "tion", "ship", "hood", "dom",
  "mono", "multi", "tri", "pre", "pro", "ex", "un", "in", "im", "dis", "re",
  "per", "ward", "ling", "nbe",
]);

function loadDict() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync("word-dict.js", "utf8"), ctx);
  return ctx.window.WORD_DICT;
}

function loadReviewWords() {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync("affix-reviews.js", "utf8"), ctx);
  const reviews = ctx.window.AFFIX_REVIEWS || {};
  const words = new Set();
  const re = /[A-Za-z]+(?:'[A-Za-z]+)?(?:-[A-Za-z]+)*/g;
  for (const id of Object.keys(reviews)) {
    const r = reviews[id] || {};
    for (const line of String(r.en || "").split(/\n/)) {
      const t = line.trim();
      if (!t || /^\[.+\]$/.test(t) || /^Simple sentences/i.test(t) || /^「/.test(t)) continue;
      if (/one sentence for each word/i.test(t)) continue;
      let m;
      while ((m = re.exec(t))) {
        const w = m[0].toLowerCase();
        if (w.length < 2 || SKIP.has(w)) continue;
        words.add(w);
      }
    }
  }
  return words;
}

function parseYoudao(q, data) {
  const ecWord = data && data.ec && Array.isArray(data.ec.word) ? data.ec.word[0] : null;
  if (!ecWord) return null;
  const trs = [];
  for (const block of ecWord.trs || []) {
    for (const tr of block.tr || []) {
      const items = (((tr || {}).l || {}).i) || [];
      for (const item of items) {
        const s = String(item || "").trim();
        if (s) trs.push(s);
      }
    }
  }
  if (!trs.length) return null;
  const forms = (ecWord.wfs || [])
    .map((x) => x && x.wf)
    .filter(Boolean)
    .map((wf) => ({ name: String(wf.name || ""), value: String(wf.value || "") }))
    .filter((f) => f.name && f.value);
  const examples = [];
  const pairs = (data.blng_sents_part && data.blng_sents_part["sentence-pair"]) || [];
  for (const p of pairs) {
    if (examples.length >= 2) break;
    const en = String(p.sentence || "").replace(/<\/?b>/g, "").trim();
    const zh = String(p["sentence-translation"] || "").trim();
    if (en && zh) examples.push({ en, zh });
  }
  const exam = Array.isArray(data.ec.exam_type) ? data.ec.exam_type.slice() : [];
  return {
    word: q,
    uk: String(ecWord.ukphone || "").trim(),
    us: String(ecWord.usphone || "").trim(),
    trs,
    forms,
    examples,
    exam,
  };
}

async function fetchEntry(word) {
  const url = "https://dict.youdao.com/jsonapi?q=" + encodeURIComponent(word);
  const res = await fetch(url);
  if (!res.ok) return null;
  const data = await res.json();
  return parseYoudao(word, data);
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  const dict = loadDict();
  const reviewWords = loadReviewWords();
  const missing = [...reviewWords].filter((w) => !dict[w]).sort();
  console.log("review words:", reviewWords.size);
  console.log("dict size:", Object.keys(dict).length);
  console.log("missing:", missing.length);

  let added = 0;
  let failed = 0;
  for (let i = 0; i < missing.length; i++) {
    const w = missing[i];
    process.stdout.write(`[${i + 1}/${missing.length}] ${w} ... `);
    try {
      const entry = await fetchEntry(w);
      if (entry && entry.trs && entry.trs.length) {
        dict[w] = entry;
        added++;
        console.log("ok");
      } else {
        failed++;
        console.log("no ec");
      }
    } catch (e) {
      failed++;
      console.log("err", e.message || e);
    }
    await sleep(120);
  }

  // Stable key order: existing style is roughly alphabetical
  const keys = Object.keys(dict).sort((a, b) => a.localeCompare(b));
  const ordered = {};
  for (const k of keys) ordered[k] = dict[k];

  const out =
    "/** Youdao-style offline gloss cache */\n" +
    "window.WORD_DICT = " +
    JSON.stringify(ordered) +
    ";\n";
  fs.writeFileSync("word-dict.js", out, "utf8");
  console.log("done. added:", added, "failed:", failed, "new size:", keys.length);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
