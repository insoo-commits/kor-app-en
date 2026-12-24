/* 교재 PDF (textbook PDF) — keeps one PDF per sub-group and explanation language up to date.

     node tools/book/make.js [--lang en vi …] [--sub K2-A …] [--out DIR] [--index DIR] [--jobs N] [--force] [--dry]

   For every language and sub: fingerprint = hash of GENERATOR_VERSION + book.css + the HTML that would be printed.
   A sub is printed again only when its fingerprint differs from the index, or its PDF is missing in the out folder (or is not the
   file the index describes). PDFs and index entries of subs that no longer exist are removed.
     PDFs   <out>/<lang>/<sub>.pdf            (default out: book/ — not committed to main; the workflow keeps it on branch `textbooks`)
     index  data/book/<lang>.json             {"books":{"K2-A":{"p":pages,"b":bytes,"h":"sha1 of the PDF, 8 hex","f":"fingerprint","at":{"K2-A-01":3,…}}}}
            (read by the app: /book/<lang>/<sub>.pdf?h=<h>; `at` = 1-based start page of each lesson, in book order)
   No dates anywhere: a run that changes nothing leaves every file byte for byte as it was.
   Exit code 1 if any book could not be printed (its old index entry, if any, is kept only while the old PDF is still there).
   Needs: playwright + Chromium, python3 with pypdf and segno, Pretendard TTFs (see print.js). Run by .github/workflows/textbook-pdf.yml. */
"use strict";
const fs = require("fs"), path = require("path"), os = require("os"), crypto = require("crypto"), {fork, execFileSync} = require("child_process");
const B = require("./book.js");
const GENERATOR_VERSION = "1";   // raise this to print every book again (e.g. after a change in print.js, places.py or the fonts)
const HERE = __dirname, ROOT = path.join(HERE, "../.."), PY = process.env.PYTHON || "python3";
const LIMIT = 25 * 1024 * 1024;   // Cloudflare Pages does not take a file over 25 MiB

/* --- arguments --- */
const A = {lang: [], sub: [], out: path.join(ROOT, "book"), index: path.join(ROOT, "data/book"), jobs: Math.max(1, Math.min(4, os.cpus().length)), force: false, dry: false};
{ let cur = null;
  for (const a of process.argv.slice(2)){
    if (a === "--force" || a === "--dry"){ A[a.slice(2)] = true; cur = null; }
    else if (["--lang", "--sub", "--out", "--index", "--jobs"].includes(a)) cur = a.slice(2);
    else if (a.startsWith("--") || !cur){ console.error("unknown argument: " + a + "\nusage: node tools/book/make.js [--lang xx …] [--sub K2-A …] [--out DIR] [--index DIR] [--jobs N] [--force] [--dry]"); process.exit(2); }
    else if (cur === "lang" || cur === "sub") A[cur].push(a);
    else { A[cur] = cur === "jobs" ? Math.max(1, parseInt(a, 10) || 1) : path.resolve(a); cur = null; }
  }
}
const sha = (alg, ...parts) => { const h = crypto.createHash(alg); for (const p of parts){ h.update(p); h.update("\0"); } return h.digest("hex"); };
const fileHash = f => crypto.createHash("sha1").update(fs.readFileSync(f)).digest("hex").slice(0, 8);
const readIndex = f => { try { const j = JSON.parse(fs.readFileSync(f, "utf8")); return j && j.books && typeof j.books === "object" ? j.books : {}; } catch (e){ return {}; } };

(async () => {
  const P = B.plan(ROOT);
  if (P.subs.length < 10) throw new Error("only " + P.subs.length + " subs found in app.js: stopping before anything is removed");
  for (const l of A.lang) if (!B.LANGS.includes(l)) throw new Error("unknown language: " + l + " (" + B.LANGS.join(" ") + ")");
  for (const k of A.sub) if (!P.subs.includes(k)) throw new Error("no such sub (or an area without a book): " + k);
  const langs = (A.lang.length ? A.lang : B.LANGS).filter(l => { const ok = l === "en" || fs.existsSync(path.join(ROOT, "data", l)); if (!ok) console.log(l + ": no data/" + l + "/ — skipped"); return ok; });
  const subs = A.sub.length ? P.subs.filter(k => A.sub.includes(k)) : P.subs;

  /* QR codes of every lesson link, in one python call */
  const urls = [...new Set(subs.flatMap(k => P.codes[k].map(B.url)))];
  const QR = JSON.parse(execFileSync(PY, ["-I", path.join(HERE, "qr.py")], {input: JSON.stringify(urls), maxBuffer: 1 << 28}).toString());
  const qr = u => { if (!QR[u]) throw new Error("no QR code for " + u); return QR[u]; };
  const CSS = fs.readFileSync(path.join(HERE, "book.css"), "utf8");

  /* --- 1. what has to be printed --- */
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "book-")), jobs = [], state = {};
  let failed = 0, removed = 0;
  for (const lang of langs){
    const dir = path.join(A.out, lang), old = readIndex(path.join(A.index, lang + ".json")), mk = B.book(ROOT, lang, qr);
    const st = state[lang] = {dir, old, done: {}, keep: {}, same: 0};
    /* subs that are gone: their PDFs (index entries go when the index is written) */
    if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (f.endsWith(".pdf") && !P.subs.includes(f.slice(0, -4))){ removed++; console.log(lang + " " + f.slice(0, -4) + ": no longer a sub — PDF removed"); if (!A.dry) fs.rmSync(path.join(dir, f)); }
    for (const k of Object.keys(old)) if (!P.subs.includes(k)) removed++;
    for (const k of subs){
      let html; try { html = mk.html(k); } catch (e){ failed++; console.error("FAIL " + lang + " " + k + ": " + e.message); continue; }
      const f = sha("sha256", GENERATOR_VERSION, CSS, html).slice(0, 16), pdf = path.join(dir, k + ".pdf"), o = old[k], there = fs.existsSync(pdf);
      const why = A.force ? "forced" : !o ? "new" : o.f !== f ? "changed" : !there ? "PDF missing" : fileHash(pdf) !== o.h ? "PDF is not the indexed file" : "";
      if (!why){ st.same++; continue; }
      const h = path.join(tmp, lang + "-" + k + ".html");
      if (!A.dry) fs.writeFileSync(h, html);
      jobs.push({id: jobs.length, lang, sub: k, f, why, html: h, pdf: path.join(tmp, lang + "-" + k + ".pdf"), dest: pdf, n: P.codes[k].length, last99: P.codes[k].map(c => c.endsWith("-99")), title: (html.match(/<title>(.*?)<\/title>/) || [])[1] || k});
    }
  }
  console.log(langs.map(l => l + ": " + state[l].same + " up to date, " + jobs.filter(j => j.lang === l).length + " to print").join("\n"));
  if (A.dry){ for (const j of jobs) console.log("would print " + j.lang + " " + j.sub + " (" + j.why + ")"); fs.rmSync(tmp, {recursive: true, force: true}); return; }

  /* --- 2. print (a few Chromium processes side by side) --- */
  let printed = 0;
  if (jobs.length){
    const t0 = Date.now(), queue = jobs.slice(), n = Math.min(A.jobs, jobs.length);
    const finish = (j, r) => {
      fs.rmSync(j.html, {force: true});
      try {
        if (!r.ok) throw new Error(r.err);
        const size = fs.statSync(j.pdf).size; if (size > LIMIT) throw new Error((size / 1048576).toFixed(1) + " MiB: over Cloudflare's 25 MiB a file");
        if (r.at.length !== j.n) throw new Error("lesson places do not match the lessons");
        fs.mkdirSync(path.dirname(j.dest), {recursive: true}); fs.copyFileSync(j.pdf, j.dest);
        const at = {}; P.codes[j.sub].forEach((c, i) => at[c] = r.at[i]);
        state[j.lang].done[j.sub] = {p: r.pages, b: size, h: fileHash(j.dest), f: j.f, at};
        printed++; console.log(j.lang + " " + j.sub + ": " + r.pages + "쪽 " + Math.round(size / 1024) + "KB (" + j.why + ")");
      } catch (e){
        failed++; console.error("FAIL " + j.lang + " " + j.sub + ": " + e.message);
        /* the old PDF, if it is still the indexed one, stays with its old entry (old fingerprint → tried again next run) */
        const o = state[j.lang].old[j.sub]; if (o && fs.existsSync(j.dest) && fileHash(j.dest) === o.h) state[j.lang].keep[j.sub] = true;
      }
      fs.rmSync(j.pdf, {force: true});
    };
    await Promise.all(Array.from({length: n}, () => new Promise(done => {
      const w = fork(path.join(HERE, "print.js")); let cur = null, over = false;
      const next = () => { cur = queue.shift() || null; if (cur) w.send(cur); else { over = true; w.send("end"); } };
      w.on("message", m => { if (m.ready) return next(); const j = cur; cur = null; finish(j, m); next(); });
      w.on("exit", code => { if (cur){ finish(cur, {ok: false, err: "the printing process stopped (exit " + code + ")"}); cur = null; } else if (!over) console.error("a printing process stopped early (exit " + code + ")"); done(); });
    })));
    for (const j of queue){ failed++; console.error("FAIL " + j.lang + " " + j.sub + ": no printing process left"); const o = state[j.lang].old[j.sub]; if (o && fs.existsSync(j.dest) && fileHash(j.dest) === o.h) state[j.lang].keep[j.sub] = true; }
    console.log("printed " + printed + " of " + jobs.length + " in " + Math.round((Date.now() - t0) / 1000) + "s with " + n + " processes");
  }
  fs.rmSync(tmp, {recursive: true, force: true});

  /* --- 3. the index: subs in menu order, fixed key order, no dates --- */
  const mine = new Set(jobs.map(j => j.lang + " " + j.sub));
  let lists = 0;
  for (const lang of langs){
    const st = state[lang], books = {};
    for (const k of P.subs){
      const e = st.done[k] || (mine.has(lang + " " + k) ? (st.keep[k] ? st.old[k] : null) : st.old[k]);
      if (!e) continue;
      const at = {}; for (const c of Object.keys(e.at || {})) at[c] = e.at[c];
      books[k] = {p: e.p, b: e.b, h: e.h, f: e.f, at};
    }
    const f = path.join(A.index, lang + ".json"), text = JSON.stringify({books}) + "\n";
    if (!Object.keys(books).length){ if (fs.existsSync(f)){ fs.rmSync(f); lists++; } continue; }
    if (!fs.existsSync(f) || fs.readFileSync(f, "utf8") !== text){ fs.mkdirSync(A.index, {recursive: true}); fs.writeFileSync(f, text); lists++; }
  }
  const changed = printed > 0 || removed > 0 || lists > 0;
  console.log((changed ? "changed" : "nothing changed") + ": " + printed + " printed, " + removed + " removed, " + failed + " failed");
  if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, "changed=" + changed + "\nprinted=" + printed + "\nremoved=" + removed + "\nfailed=" + failed + "\n");
  if (failed) process.exit(1);
})().catch(e => { console.error(e && e.stack || e); process.exit(1); });
