/* Cloudflare Pages build (kor4et.pages.dev): copies the site into cf/ without the single mp3 clips, which the app no longer
   loads (it plays from the lesson packs in audio/p/). Keeps the site far under the free plan's 20,000 files (RYU 2026-11-25).
   Cloudflare settings: Build command  node tools/cf-build.js   ·  Build output directory  cf
   The mp3 files stay in the repository: tools/tts_gen.py makes them there and build.js joins them into packs.
   교재 PDF (2026-12-24): the textbook PDFs are not on main. .github/workflows/textbook-pdf.yml keeps them on the branch `textbooks`
   (one commit, <lang>/<sub>.pdf) and their lists in data/book/<lang>.json on main. When a list exists, this build fetches that branch
   and puts its files in cf/book/. If the lists are there but the PDFs cannot be fetched, the build fails on purpose:
   Cloudflare then keeps the last good site instead of one with dead PDF links. */
const fs = require("fs"), path = require("path"), {execFileSync, execSync} = require("child_process");
const BRANCH = "textbooks", REPO = process.env.BOOK_REPO || "https://github.com/insoo-commits/kor-app-en.git";

/* the files of branch `textbooks` → dest (cf/book). Returns the number of files; 0 without touching anything when main has no list. */
function books(root, dest){
  const idir = path.join(root, "data/book");
  const lists = fs.existsSync(idir) ? fs.readdirSync(idir).filter(f => f.endsWith(".json")).sort() : [];
  if (!lists.length) return 0;
  const git = (...a) => execFileSync("git", a, {cwd: root, stdio: ["ignore", "pipe", "pipe"]}).toString().trim();
  /* Cloudflare's clone may be shallow, detached and without a refspec for other branches: ask for the branch by name,
     from `origin` first, then from its address (as plain https too: the repository is public) */
  const from = ["origin"];
  try { const u = git("remote", "get-url", "origin"), m = u.match(/^(?:git@|ssh:\/\/git@)([^:/]+)[:/](.+?)(?:\.git)?$/); for (const x of [u, m && "https://" + m[1] + "/" + m[2] + ".git"]) if (x && !from.includes(x)) from.push(x); } catch (e){}
  if (!from.includes(REPO)) from.push(REPO);   // last: the public address itself (a clone without a remote called origin)
  let got = false, why = "";
  for (let i = 0; i < 3 && !got; i++){
    for (const r of from){
      try { git("fetch", "--depth", "1", "--no-tags", r, BRANCH); got = true; break; }
      catch (e){ why = r + ": " + String(e.stderr || e.message).trim().replace(/\s*\n\s*/g, " ").slice(-200); console.log("book: fetch try " + (i + 1) + " failed — " + why); }
    }
    if (!got && i < 2) execSync("sleep " + 5 * (i + 1));
  }
  if (!got) throw new Error("data/book/ lists textbook PDFs, but branch `" + BRANCH + "` could not be fetched (" + why + ")");
  const sha = git("rev-parse", "FETCH_HEAD");
  fs.rmSync(dest, {recursive: true, force: true}); fs.mkdirSync(dest, {recursive: true});
  execFileSync("bash", ["-o", "pipefail", "-c", 'git archive --format=tar "$1" | tar -x -C "$2"', "book", sha, dest], {cwd: root, stdio: ["ignore", "inherit", "inherit"]});
  /* every PDF a list names must be there; a different file than listed (the branch moved on before this commit's list) is only reported */
  let n = 0, miss = [], diff = 0;
  (function count(d){ for (const e of fs.readdirSync(d, {withFileTypes: true})) e.isDirectory() ? count(path.join(d, e.name)) : n++; })(dest);
  for (const f of lists){
    const lang = f.slice(0, -5), b = (JSON.parse(fs.readFileSync(path.join(idir, f), "utf8")).books) || {};
    for (const k of Object.keys(b)){
      const p = path.join(dest, lang, k + ".pdf");
      if (!fs.existsSync(p)){ miss.push(lang + "/" + k); continue; }
      if (require("crypto").createHash("sha1").update(fs.readFileSync(p)).digest("hex").slice(0, 8) !== b[k].h) diff++;
    }
  }
  if (miss.length) throw new Error("textbook PDFs listed in data/book/ but not on branch `" + BRANCH + "`: " + miss.slice(0, 8).join(", ") + (miss.length > 8 ? " … (" + miss.length + ")" : ""));
  if (diff) console.log("book: " + diff + " PDFs are newer or older than data/book/ says (the list on main follows with the next commit)");
  console.log("cf/book: " + n + " files from " + BRANCH + "@" + sha.slice(0, 7));
  return n;
}

function build(){
  const root = path.join(__dirname, ".."), out = path.join(root, "cf");
  const skip = new Set([".git", ".github", "cf", "tools", "preview", "src", "node_modules", "book"]);   // book: PDFs printed on this computer (tools/book/make.js); the site takes them from the branch
  fs.rmSync(out, {recursive: true, force: true});
  let n = 0;
  (function copy(rel){
    for (const e of fs.readdirSync(path.join(root, rel), {withFileTypes: true})){
      const r = path.join(rel, e.name);
      if (!rel && skip.has(e.name)) continue;
      if (e.isDirectory()){ copy(r); continue; }
      if (rel === "audio" && (e.name.endsWith(".mp3") || e.name.endsWith(".json"))) continue;
      if (!rel && /\.(md|py)$/.test(e.name)) continue;
      fs.mkdirSync(path.join(out, rel), {recursive: true}); fs.copyFileSync(path.join(root, r), path.join(out, r)); n++;
    }
  })("");
  n += books(root, path.join(out, "book"));
  /* packs and textbook PDFs carry their hash in the link (?h=), so they can be kept long; app files are checked every time */
  fs.writeFileSync(path.join(out, "_headers"), "/audio/p/*\n  Cache-Control: public, max-age=31536000, immutable\n/book/*\n  Cache-Control: public, max-age=31536000, immutable\n/sw.js\n  Cache-Control: no-cache\n");
  console.log("cf/: " + (n + 1) + " files");
  if (n + 1 > 20000) throw new Error("over the Cloudflare free plan limit of 20,000 files");
}
if (require.main === module) build(); else module.exports = {books};
