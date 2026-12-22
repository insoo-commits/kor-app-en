/* ---------- 녹음하고 비교하기 (RYU 2026-12-18 "진행해"; 🎙 = the same size as the 🔊, RYU). JeyCampus only.
   Under the 🔊 of every example / dialogue sentence: 🎙 → record (tap again to stop, or it stops by itself) → the model clip and my voice side by side
   as wave bars; ▶ each, ⇄ 번갈아 (model, then me), ↻ 다시, ✕ closes. One box at a time; a new lesson clears it. Nothing leaves the phone:
   the recording lives in memory only (MediaRecorder + getUserMedia, not speech recognition, which failed in the iPhone home-screen app 2026-11-25).
   Spliced into app.js's IIFE by build.js, after today.js (uses say, stopPlay, P, AP, S, ST and TODAY_TX). */
(() => {
/* RYU 2026-12-18 "한국어를 공부하는 거니까, 녹음기에 한국어만 표시": every word of the recorder is Korean, whatever the explanation language */
const KO = {"Record my voice": "내 목소리 녹음", "Stop recording": "녹음 멈추기", "Allow the microphone…": "마이크를 허용해 주세요…", "The microphone is not allowed.": "마이크가 허용되지 않았어요.",
  "Allow the microphone for this site, then press 🎙 again.": "이 사이트에 마이크를 허용한 뒤 🎙을 다시 눌러 주세요.", "Recording": "녹음 중", "When you finish, press 🎙 again (it stops by itself after {n} s)": "다 말하면 🎙을 다시 눌러요 ({n}초 뒤 저절로 끝나요)",
  "Only on this device, never uploaded": "폰에만 잠깐 남고 서버로 가지 않아요", "Voice goes to the browser maker": "단어 확인을 위해 목소리가 브라우저 회사(크롬은 구글)로 가요. 앱은 저장하지 않아요", "Nothing was recorded. Try again.": "녹음된 소리가 없어요. 다시 해 보세요.", "Close": "닫기", "Play the model": "원음 듣기", "Play my voice": "내 목소리 듣기", "s": "초",
  "Model, then me": "번갈아 듣기", "Record again": "다시 녹음", "About {n} points": "약 {n}점", "speed": "속도", "rhythm": "리듬", "intonation": "억양",
  "Raise your voice at the end, like the model.": "원음처럼 끝을 올려 보세요.", "A little slow. Try a bit faster.": "조금 느려요. 조금 더 빠르게 말해 보세요.", "A little fast. Slow down a bit.": "조금 빨라요. 조금 천천히 말해 보세요.",
  "Copy where the model pauses and stresses.": "원음이 쉬고 힘주는 곳을 따라 해 보세요.", "Follow the model's rise and fall.": "원음의 높낮이를 따라 해 보세요.", "Very close to the model!": "원음과 아주 비슷해요!", "You pause too long. Pause briefly, like the model.": "쉬는 시간이 길어요. 원음처럼 잠깐만 쉬어 보세요.", "Pause briefly where the model pauses.": "원음이 쉬는 곳에서 잠깐 쉬어 보세요.", "pause": "쉼", "Good. Listen once more and try again.": "좋아요. 한 번 더 듣고 다시 해 보세요."};
const H = document.documentElement;
const U = (s, o) => { let v = KO[s] || s; if (o) for (const k in o) v = v.split("{" + k + "}").join(o[k]); return v; };
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]));
const OK = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
const MIC = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4v16l13-8z"/></svg>';
const SEL = "#view :is(.word.wc .exs,.dlg) .line.cl[data-say]:not(.head)";
let REC = null, BOX = null, ME = null, code0 = "";   // REC = recording now; BOX = {line, url, dur, peaks, mp}; ME = <audio> for my voice
const bars = (pk, n) => { const out = []; for (let i = 0; i < n; i++){ const v = pk ? pk[Math.floor(i * pk.length / n)] || 0 : 0; out.push(`<i style="height:${Math.max(8, Math.round(v * 100))}%"></i>`); } return `<span class="rwv">${out.join("")}</span>`; };
/* loudness per slice (0–1) of an audio file, for the wave bars */
/* RYU 2026-12-18 "녹음을 1,2초 늦게 시작하면 앞쪽을 잘라 시작 포인트를 맞추기": cut = trim the silence before and after the voice
   (10 ms frames, voice = 3 frames in a row above 10% of the loudest), keep .12 s before / .25 s after; my voice is then replayed from the trimmed copy (WAV) */
/* RYU 2026-12-22 "클릭음을 잘라내고 실제 음부터 나와서 원음과 비교되도록": the click that starts / stops the recording was taken for the voice, so the silence next to it stayed.
   Loudness = the loudest level held for 80 ms. Sounds less than .15 s apart make one group; the main group = the one with the most sound. From the outside in, a group before / after the main one is cut when it is
   a short tick (no sound of .1 s), or up to .5 s long, .3 s or more away from the next group, and either at the very edge of the recording (the click and the noise of the opening microphone) or much weaker than the voice.
   Noise at the very start goes first and the rest is measured again, so a noise louder than the voice does not set the level. */
/* RYU 2026-12-22 "맨 앞쪽이 클릭인데 이런 패턴은 잘라주면 안되니?": the click and the soft noise after it (~.4 s at a tenth of the voice) ran into the first word without a gap, so it counted as part of the voice.
   Speech has vowels, a click / rustle has none: voiced() = the frames where the vocal cords sound (a pitch of 75–400 Hz repeats). What comes more than .2 s before the first vowel goes, back to the last quiet moment;
   the same after the last vowel (.35 s, room for a final s / ch / breath). Whispering (no vowel found) is left as it was. */
function voiced(d, sr, r, mx, i0, i1){ const f = Math.max(1, Math.round(sr / 8000)), q = sr / f, hop = sr * .01, n = Math.round(q * .03), l0 = Math.floor(q / 400), l1 = Math.ceil(q / 75), V = [];
  const at = i => { let s = 0; for (let k = 0; k < f; k++) s += d[i * f + k] || 0; return s / f; };
  return i => { if (V[i] != null) return V[i]; if (r[i] < mx * .1) return V[i] = false; const o = Math.round(i * hop / f), x = new Float32Array(n + l1 + 1); let av = 0; for (let j = 0; j < x.length; j++){ x[j] = at(o + j); av += x[j]; } av /= x.length; for (let j = 0; j < x.length; j++) x[j] -= av;
    let best = 0; for (let l = l0; l <= l1; l++){ let c = 0, a = 1e-9, b = 1e-9; for (let j = 0; j < n; j++){ c += x[j] * x[j + l]; a += x[j] * x[j]; b += x[j + l] * x[j + l]; } best = Math.max(best, c / Math.sqrt(a * b)); } return V[i] = best > .6; }; }
function vowels(d, sr, r, mx, a, b){ const v = voiced(d, sr, r, mx), run = (i, st) => { let k = 0; while (k < 5 && i + k * st >= a && i + k * st <= b && v(i + k * st)) k++; return k >= 5; }; let s = -1, e = -1;
  for (let i = a; i <= b; i++) if (run(i, 1)){ s = i; break; } if (s < 0) return null; for (let i = b; i >= s; i--) if (run(i, -1)){ e = i; break; } return [s, e]; }
function edges(d, sr, at = 0){ const h = Math.max(1, Math.round(sr * .01)), r = [];
  for (let i = 0; i + h <= d.length; i += h){ let e = 0; for (let j = i; j < i + h; j += 2) e += d[j] * d[j]; r.push(Math.sqrt(e / (h / 2))); }
  const held = (a, b) => { let m = 0; for (let i = a; i + 8 <= b; i++) m = Math.max(m, Math.min(...r.slice(i, i + 8))); return m; }, mx = held(0, r.length); if (!mx) return [0, d.length];
  const th = mx * .12, G = []; let run = null;   // G = groups {a, b, n: sound frames, l: longest sound}
  for (let i = 0; i < r.length; i++) if (r[i] > th){ const g = G[G.length - 1]; if (g && i - g.b < 15){ run = i - g.b <= 4 ? run + i - g.b : 1; g.b = i; g.n++; g.l = Math.max(g.l, run); } else { run = 1; G.push({a: i, b: i, n: 1, l: 1}); } }
  if (!G.length) return [0, d.length];
  if (!at && G.length > 1 && G[0].a < 12 && G[0].b - G[0].a < 50 && G[1].a - G[0].b >= 30 && G.slice(1).some(g => g.l >= 10)){ const o = (G[0].b + 3) * h, x = edges(d.subarray(o), sr, 1); return [x[0] + o, x[1] + o]; }
  const m = G.reduce((k, g, i) => g.n > G[k].n ? i : k, 0); let a = 0, b = G.length - 1;
  const cut = (g, gap, edge) => g.l < 10 || (g.b - g.a < 50 && gap >= 30 && (edge || held(g.a, g.b + 1) < mx * .4));
  while (a < m && cut(G[a], G[a + 1].a - G[a].b, G[a].a < 12)) a++; while (b > m && cut(G[b], G[b].a - G[b - 1].b, r.length - G[b].b < 12)) b--;
  const vw = vowels(d, sr, r, mx, G[a].a, Math.min(r.length - 1, G[b].b)), low = i => r[i] < th * .8 && r[i + 1] < th * .8 && r[i + 2] < th * .8;
  if (vw){ const [v0, v1] = vw; let s = G[a].a, e = G[b].b; if (v0 - s > 20){ s = v0 - 18; for (let i = v0 - 3; i > s; i--) if (low(i)){ s = i + 3; break; } } if (e - v1 > 35){ e = v1 + 35; for (let i = v1 + 1; i < e; i++) if (low(i)){ e = i; break; } }
    if (s > G[a].a || e < G[b].b) return [Math.max(0, s > G[a].a ? s - 3 : s - 12) * h, Math.min(d.length, (e < G[b].b ? e + 8 : e + 26) * h)]; }
  const s = Math.max(0, G[a].a - 12, a ? G[a - 1].b + 3 : 0), e = Math.min(G[b].b + 26, b < G.length - 1 ? G[b + 1].a - 2 : 1e9);
  return [s * h, Math.min(d.length, e * h)]; }
function wav(d, sr){ const n = d.length, v = new DataView(new ArrayBuffer(44 + n * 2)), w = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  w(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++){ const x = Math.max(-1, Math.min(1, d[i])); v.setInt16(44 + i * 2, x < 0 ? x * 0x8000 : x * 0x7FFF, true); } return new Blob([v], {type: "audio/wav"}); }
async function peaksOf(buf, n, cut){ try { const C = window.AudioContext || window.webkitAudioContext, c = new C(), ab = await new Promise((res, rej) => { const p = c.decodeAudioData(buf, res, rej); if (p && p.then) p.then(res, rej); });
  let d = ab.getChannelData(0); const sr0 = ab.sampleRate; let wv = null;
  if (cut){ const [a, b] = edges(d, sr0); if (b - a > sr0 * .3 && (a > 0 || b < d.length)){ d = d.slice(a, b); wv = wav(d, sr0); } }
  const step = Math.max(1, Math.floor(d.length / n)), pk = []; let mx = 0;
  for (let i = 0; i < n; i++){ let m = 0; for (let j = i * step, e = Math.min(d.length, j + step); j < e; j += 4) m = Math.max(m, Math.abs(d[j])); pk.push(m); mx = Math.max(mx, m); }
  const f = Math.max(1, Math.round(sr0 / 12000)), x = new Float32Array(Math.floor(d.length / f)); for (let i = 0; i < x.length; i++) x[i] = d[i * f];
  try { c.close(); } catch (e) {} return {pk: pk.map(v => mx ? Math.pow(v / mx, .7) : 0), dur: d.length / sr0, x, sr: sr0 / f, wv}; } catch (e) { return null; } }
/* RYU 2026-12-18 "원음과 내 음성의 유사성을 점수로, 대략적으로": no speech recognition, so it compares the SOUND only —
   speed (spoken length), rhythm (loud/soft flow incl. pauses) and intonation (pitch rise and fall, e.g. a question's end). Rough on purpose: stars + ~score + one tip. */
function feat(a){ const sr = a.sr, x = a.x, hop = Math.round(sr * .02), win = hop * 2, rms = [];
  for (let i = 0; i + win <= x.length; i += hop){ let e = 0; for (let j = i; j < i + win; j++) e += x[j] * x[j]; rms.push(Math.sqrt(e / win)); }
  const mx = Math.max(...rms, 1e-9), on = rms.map(v => v > mx * .12); let s0 = on.indexOf(true), s1 = on.lastIndexOf(true); if (s0 < 0) return null;
  const env0 = rms.slice(s0, s1 + 1).map(v => v / mx), f00 = [];
  for (let k = s0; k <= s1; k++){ const i = k * hop, n = Math.round(sr * .04); if (i + n + 200 > x.length || rms[k] < mx * .25){ f00.push(null); continue; }
    let best = 0, bl = 0; for (let l = Math.floor(sr / 400); l <= Math.ceil(sr / 75); l++){ let c = 0, e1 = 0, e2 = 0; for (let j = 0; j < n; j++){ const p = x[i + j], q = x[i + j + l]; c += p * q; e1 += p * p; e2 += q * q; } const r = c / Math.sqrt(e1 * e2 + 1e-12); if (r > best){ best = r; bl = l; } }
    f00.push(best > .55 && bl ? 12 * Math.log2(sr / bl) : null); }
  /* RYU 2026-12-18 "두 문장이나 쉼표에서 쉬는 시간이 길고 짧음이 평가에 영향": a pause inside the sentence (≥ .16 s under 8% of the loudest) is shortened to .06 s
     before speed / rhythm / intonation are compared, so the parts are matched with each other; the pause difference only takes a few points (score() pz) */
  const env = [], f0 = []; let pause = 0, np = 0;
  for (let k = 0; k < env0.length;){ if (env0[k] < .08){ let e = k; while (e < env0.length && env0[e] < .08) e++; if (e - k >= 8 && k > 0 && e < env0.length){ pause += (e - k) * .02; np++; for (let j = k; j < k + 3; j++){ env.push(env0[j]); f0.push(null); } k = e; continue; } }
    env.push(env0[k]); f0.push(f00[k]); k++; }
  return {env, len: env.length * .02, f0, pause, np}; }
const rs = (a, n) => Array.from({length: n}, (_, i) => a[Math.min(a.length - 1, Math.floor(i * a.length / n))]);
function corr(a, b){ const n = a.length, ma = a.reduce((s, v) => s + v, 0) / n, mb = b.reduce((s, v) => s + v, 0) / n; let c = 0, va = 0, vb = 0; for (let i = 0; i < n; i++){ c += (a[i] - ma) * (b[i] - mb); va += (a[i] - ma) ** 2; vb += (b[i] - mb) ** 2; } return va && vb ? c / Math.sqrt(va * vb) : 0; }
const fill = a => { const v = a.filter(x => x != null); if (v.length < 4) return null; const med = v.slice().sort((p, q) => p - q)[v.length >> 1]; let last = med; return a.map(x => x == null ? last : (last = x)).map(x => x - med); };
const end = c => { const n = c.length, t = c.slice(Math.floor(n * .7)); return t[t.length - 1] - Math.min(...t); };   // rise at the end (semitones)
/* RYU 2026-12-18 "한국 사람이 말해도 80점을 넘기 어렵다, 사기를 꺾지 않도록, 하지만 발전은 보이게": the model is a machine voice, so a person never matches it exactly.
   Gentler: speed counts only beyond ±11% (band .15 in log2), rhythm / pitch lines are smoothed and may slide a little (best of ±2 steps), the 0–100 maps start lower,
   and the total is lifted by a curve (raw^.8: 50 → 57, 70 → 75) that keeps the order, so getting better still shows. Calibrated on the Lao female vs male clips of the
   same sentence (avg 96, was 82) against different sentences (avg 59, was 38). Pauses: at most −10. */
const sm = a => a.map((v, i) => (a[i - 1] ?? v) * .25 + v * .5 + (a[i + 1] ?? v) * .25);
const bestc = (a, b, sh) => { let m = -1; for (let s = -sh; s <= sh; s++){ const x = [], y = []; for (let i = 0; i < a.length; i++){ const j = i + s; if (j >= 0 && j < b.length){ x.push(a[i]); y.push(b[j]); } } m = Math.max(m, corr(x, y)); } return m; };
function score(M, Me){ const A = feat(M), B = feat(Me); if (!A || !B) return null;
  const ratio = B.len / A.len, sp = Math.max(0, 100 - Math.max(0, Math.abs(Math.log2(ratio)) - .15) * 110);
  const rh = Math.max(0, Math.min(100, (bestc(sm(rs(A.env, 60)), sm(rs(B.env, 60)), 2) - .05) / .6 * 100));
  const ca = fill(A.f0), cb = fill(B.f0); let it = null, tip = "";
  if (ca && cb){ const a = rs(ca, 40), b = rs(cb, 40); it = Math.max(0, Math.min(100, bestc(sm(a), sm(b), 1) / .65 * 100)); if (end(a) > 2.5 && end(b) < 1.2) tip = "Raise your voice at the end, like the model."; }
  const pd = B.pause - A.pause, pz = Math.round(Math.min(10, Math.max(0, Math.abs(pd) - .2) * 15 + (A.np !== B.np ? 3 : 0)));
  if (pz >= 6 && !tip && ratio <= 1.25 && ratio >= .8) tip = pd > 0 ? "You pause too long. Pause briefly, like the model." : "Pause briefly where the model pauses.";
  const raw = it == null ? sp * .45 + rh * .55 : sp * .3 + rh * .4 + it * .3, tot = Math.max(0, Math.round(100 * Math.pow(raw / 100, .8) - pz));
  if (!tip) tip = ratio > 1.25 ? "A little slow. Try a bit faster." : ratio < .8 ? "A little fast. Slow down a bit." : rh < 45 ? "Copy where the model pauses and stresses." : it != null && it < 40 ? "Follow the model's rise and fall." : tot >= 85 ? "Very close to the model!" : "Good. Listen once more and try again.";
  return {tot, stars: Math.max(1, Math.min(5, Math.round(tot / 20))), sp: Math.round(sp), rh: Math.round(rh), it: it == null ? null : Math.round(it), pz, tip}; }
/* word check (RYU 2026-12-22 chose "B 단어까지 확인"): the sound comparison alone gave 75+ to a quarter of WRONG sentences, so the browser's speech recognition (ko-KR) also listens.
   Total = words 60 % + sound 40 %. Not on iPhone / iPad (recognition mutes the recording there and failed in the home-screen app 2026-11-25); Android may give the microphone to only one of the two,
   so whichever is missing is left out: no words → sound only, silent recording → words only. */
const RSR = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ? null : window.SpeechRecognition || window.webkitSpeechRecognition;
/* jamo without what sounds the same (ㅐ=ㅔ, ㅙ=ㅞ=ㅚ, ㅒ=ㅖ; silent first ㅇ) */
const rpJ = t => [...t].flatMap(c => { const k = c.charCodeAt(0) - 0xAC00; if (k < 0 || k > 11171) return [c]; const a = Math.floor(k / 588), v = Math.floor(k % 588 / 28), f = k % 28, w = {1: 5, 3: 7, 10: 15, 11: 15}[v]; return (a === 11 ? [] : ["c" + a]).concat("v" + (w == null ? v : w), f ? ["f" + f] : []); });
/* the recogniser may write 3시 for 세 시: digits as Sino-Korean and as native numbers */
const rpSino = n => { if (n === "0") return "영"; const D = ["", "일", "이", "삼", "사", "오", "육", "칠", "팔", "구"], one = m => [...m.padStart(4, "0")].map((d, i) => +d ? (d === "1" && i < 3 ? "" : D[+d]) + ["천", "백", "십", ""][i] : "").join(""), g = []; let m = String(+n); if (m.length > 8) return n; while (m){ g.unshift(m.slice(-4)); m = m.slice(0, -4); }
  return g.map((x, i) => { const w = one(x), u = g.length - 1 - i; return !w ? "" : u ? (w === "일" ? "" : w) + "만" : w; }).join(""); };
const rpNat = n => +n > 0 && +n < 100 ? ["", "열", n === "20" ? "스무" : "스물", "서른", "마흔", "쉰", "예순", "일흔", "여든", "아흔"][Math.floor(n / 10)] + ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"][n % 10] : rpSino(n);
const rpNorm = (t, nat) => t.replace(/(\d),(?=\d{3})/g, "$1").replace(/\d+/g, n => (nat ? rpNat : rpSino)(n)).replace(/[^가-힣]/g, "");
/* which words of the sentence were heard: the sentence and the heard text are laid side by side sound by sound (edit distance), then counted word by word; a word may miss one sound in eight */
function rpWords(ko, alts){ const W = ko.split(/\s+/).filter(w => /[가-힣0-9]/.test(w)); let best = null;
  for (const h of alts) for (const hn of [0, 1]) for (const tn of /\d/.test(ko) ? [0, 1] : [0]){ const own = [], T = []; W.forEach((w, i) => rpJ(rpNorm(w, tn)).forEach(j => { T.push(j); own.push(i); })); const Hd = rpJ(rpNorm(h, hn)), n = T.length, m = Hd.length, d = Array.from({length: n + 1}, (_, i) => { const x = new Array(m + 1).fill(0); x[0] = i; return x; }); /* what comes before / after the sentence costs little (extra) */
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (T[i - 1] === Hd[j - 1] ? 0 : 1));
    const err = W.map(() => 0), len = W.map(() => 0); own.forEach(i => len[i]++); let i = n, j = d[n].indexOf(Math.min(...d[n])); const z = j; while (i > 0){ if (j && d[i][j] === d[i - 1][j - 1] + (T[i - 1] === Hd[j - 1] ? 0 : 1)){ if (T[i - 1] !== Hd[j - 1]) err[own[i - 1]]++; i--; j--; } else if (d[i][j] === d[i - 1][j] + 1){ err[own[i - 1]]++; i--; } else { if (i < n && own[i - 1] === own[i]) err[own[i - 1]]++; j--; } }
    const ok = err.map((e, k) => e <= Math.floor(len[k] / 8)), pts = ok.reduce((a, o, k) => a + len[k] * (o ? 1 : .5 * Math.max(0, 1 - 2 * err[k] / len[k])), 0), extra = Math.min(.4, (m - z + j) / n * .2), pc = Math.max(0, Math.round(100 * (pts / n - extra)));
    if (!best || pc > best.pc) best = {W, ok, pc, h}; }
  return best; }
/* words + sound → what the card shows */
function rpTotal(sc, wd){ if (!sc && !wd) return null; const t = !wd ? sc.tot : !sc ? wd.pc : Math.round(wd.pc * .6 + sc.tot * .4), bad = wd ? wd.W.filter((_, i) => !wd.ok[i]) : [];
  return {...(sc || {}), tot: t, stars: Math.max(1, Math.min(5, Math.round(t / 20))), wd, snd: !!sc, tip: bad.length ? (bad.length > 2 || bad.length === wd.W.length ? "원음을 다시 듣고 천천히 또박또박 말해 보세요." : bad.map(w => "‘" + w.replace(/[.,?!]/g, "") + "’").join(", ") + " — 한 번 더 듣고 말해 보세요.") : !sc ? "모든 단어가 잘 들렸어요!" : sc.tot >= 95 ? "원음과 아주 비슷해요!" : U(sc.tip)}; }
/* listen beside the recorder; done() = up to 3 readings of what was said, [] when nothing came */
function rpListen(track){ if (!RSR) return null; let sr; const fin = {}; let over = 0, wake = null; const vc = window.JC_VC && JC_VC.on(); if (vc) JC_VC.set(false);
  const end = () => { if (over) return; over = 1; if (vc) JC_VC.set(true); if (wake) wake(); };
  try { sr = new RSR(); sr.lang = "ko-KR"; sr.continuous = true; sr.interimResults = true; sr.maxAlternatives = 3; sr.onresult = e => { for (let i = 0; i < e.results.length; i++) fin[i] = [...e.results[i]].map(a => a.transcript); }; sr.onerror = e => { if (!/no-speech/.test(e.error)) end(); }; sr.onend = end;
    try { sr.start(track); } catch (e) { sr.start(); } } catch (e) { end(); return null; }
  return {stop: () => { try { sr.stop(); } catch (e) { end(); } }, kill: () => { try { sr.abort(); } catch (e) {} end(); },
    done: async () => { if (!over) await new Promise(r => { wake = r; setTimeout(r, 2500); }); try { sr.abort(); } catch (e) {} end(); const L = Object.values(fin); return L.length ? [0, 1, 2].map(k => L.map(a => a[k] || a[0]).join(" ")).filter((x, i, a) => x.trim() && a.indexOf(x) === i) : []; }}; }
/* what the learner sees of it: the sentence word by word, green = heard, red = not heard */
const rpHTML = wd => `<small>단어 확인</small>${wd.W.map((w, i) => `<${wd.ok[i] ? "u" : "s"} class="ko">${esc(w)}</${wd.ok[i] ? "u" : "s"}>`).join(" ")}<small>${wd.ok.filter(Boolean).length}/${wd.W.length}</small>${wd.ok.every(Boolean) ? "" : `<small class="rphr">이렇게 들렸어요: <span class="ko">${esc(wd.h)}</span></small>`}`;
/* first 🎙 on a browser that can check words: say where the voice goes, then record (RYU 2026-12-22: the same word check for the lesson sentences) */
const RCK = "kolearn-en-recweb", rcOk = () => { try { return localStorage.getItem(RCK) === "1"; } catch (e) { return true; } };
const priv = () => U(RSR ? "Voice goes to the browser maker" : "Only on this device, never uploaded");
const GT = s => ((window.GAME_TX || {})[(window.JC && JC.LG) || "en"] || {})[s] || s;
/* RYU 2026-12-18 "발전되는 모습은 평가가 되어야": the last score of each sentence stays on this device (number only), the box shows 지난번 n점 → ▲/▼ */
const SCK = "kolearn-en-recsc", lastSc = t => { try { return (JSON.parse(localStorage.getItem(SCK) || "{}"))[t]; } catch (e) { return null; } };
const keepSc = (t, n) => { try { const o = JSON.parse(localStorage.getItem(SCK) || "{}"); delete o[t]; o[t] = n; const k = Object.keys(o); k.slice(0, Math.max(0, k.length - 300)).forEach(x => delete o[x]); localStorage.setItem(SCK, JSON.stringify(o)); } catch (e) {} };
async function model(ko){ try { const t = cleanKo(ko), key = clipKey("ko", t); if (!AP.has(key)) return null; const u = AP.now(key) || await AP.url(key); if (!u) return null; const r = await fetch(u); return await peaksOf(await r.arrayBuffer(), 40, 1); } catch (e) { return null; } }
/* the 🎙 buttons: same box as the line's 🔊, right under it (absolute, so the sentence layout never moves) */
function place(){ document.querySelectorAll(SEL).forEach(ln => { const sp = ln.querySelector(":scope>.spk"); if (!sp) return;
    let b = ln.querySelector(":scope>.rmic"); if (!OK){ if (b) b.remove(); return; }
    if (!b){ b = document.createElement("button"); b.type = "button"; b.className = "rmic"; b.setAttribute("aria-label", U("Record my voice")); b.title = U("Record my voice"); b.innerHTML = MIC; ln.appendChild(b); ln.classList.add("hasrmic"); }
    const w = sp.offsetWidth, h = sp.offsetHeight; if (!w) return;
    b.style.width = w + "px"; b.style.height = h + "px"; b.style.left = sp.offsetLeft + "px"; b.style.top = (sp.offsetTop + h + 8) + "px";
    const need = sp.offsetTop + 2 * h + 12; if (ln.offsetHeight < need) ln.style.minHeight = need + "px"; }); }
let pt = 0; const placeSoon = () => { clearTimeout(pt); pt = setTimeout(() => { if (S.code !== code0){ code0 = S.code; drop(); } place(); align(); }, 60); };
function drop(){ stopRec(true); if (BOX){ try { URL.revokeObjectURL(BOX.url); } catch (e) {} } BOX = null; if (ME){ try { ME.pause(); } catch (e) {} } document.querySelectorAll(".rbox").forEach(x => x.remove()); document.querySelectorAll(".rmic.on").forEach(x => x.classList.remove("on")); }
/* RYU 2026-12-18: on phones the box starts where the word-note paper tape starts (less empty room on the left) */
function align(){ document.querySelectorAll("#view .rbox").forEach(b => { b.style.marginLeft = ""; if (innerWidth > 600) return; const ln = b.closest(".line"), g = ln && ln.querySelector(".gl.chips"); if (!g) return;
  const dx = g.getBoundingClientRect().left - b.getBoundingClientRect().left; if (dx < 0) b.style.marginLeft = Math.round(dx) + "px"; }); }
function boxOf(ln){ let b = ln.querySelector(".rbox"); if (!b){ document.querySelectorAll(".rbox").forEach(x => x.remove()); b = document.createElement("div"); b.className = "rbox"; (innerWidth > 600 ? ln : ln.querySelector(".lm") || ln).appendChild(b); requestAnimationFrame(align); }   /* PC/pad: under the sentence and its notes, full width */ return b; }
/* RYU 2026-12-22 "녹음 버튼을 누르면 화면이 올라가서 원래 문장이 안 보여": opening a box closes the one under an earlier sentence, which pulled the page up by its height.
   keepAt = the sentence stays exactly where it was; fitBox = then move only as much as needed to show the box, never pushing the sentence's first line under the pinned menu bar.
   Once the reader moves the page by hand (RH) it is left alone. */
let RH = 0; ["touchmove", "wheel"].forEach(n => addEventListener(n, () => { RH = Date.now(); }, {passive: true, capture: true}));
function keepAt(ln, y){ window.scrollTo({top: scrollY + ln.getBoundingClientRect().top - y, behavior: "instant"}); }   // always, so a smooth scroll still running stops too
function barH(){ const k = $("stick"); if (!k) return 0; const h = k.hidden; if (h) k.hidden = false; const b = k.getBoundingClientRect().bottom; if (h) k.hidden = true; return Math.max(0, b); }
function fitBox(ln, t0){ requestAnimationFrame(() => { const b = ln.querySelector(".rbox"); if (!b || !ln.isConnected || RH > t0) return; const k = $("dock"), kr = k && k.getBoundingClientRect(), H = kr && kr.height && kr.top > innerHeight / 2 ? Math.min(innerHeight, kr.top) : innerHeight;
  const room = ln.getBoundingClientRect().top - barH() - 12, d = Math.min(room, Math.max(0, b.getBoundingClientRect().bottom - H + 12)); if (Math.abs(d) > 2) window.scrollTo({top: scrollY + d, behavior: "smooth"}); }); }   // absolute: scrollBy would add to a smooth scroll still running
/* RYU 2026-12-22 "다음 문장 스피커를 클릭하는 등 녹음 문장을 지나면 녹음기를 닫기 → 닫고 다음 문장 위치 잡기": called by the player before another line plays.
   The box under any other line closes and the new line stays where it is; true = the player then puts it at its height */
function passed(el){ const b = document.querySelector("#view .rbox"); if (!b || !el || !el.isConnected) return false; const ln = b.closest(".line"); if (ln && (ln === el || ln.contains(el) || (el.classList.contains("line") && el.contains(ln)))) return false;
  const y = el.getBoundingClientRect().top; drop(); keepAt(el, y); return true; }
/* record */
async function startRec(ln){ const T0 = Date.now(), y0 = ln.getBoundingClientRect().top; drop(); stopPlay(); const mic = ln.querySelector(".rmic"), box = boxOf(ln);
  if (RSR && !rcOk()){ box.className = "rbox rask"; box.innerHTML = `<b>말한 단어까지 확인해 드려요</b><span>${esc(priv())}.</span><span class="rlg">${esc(GT("To check the words, your voice is sent to the browser maker (Chrome = Google)."))} ${esc(GT("The app keeps no recording"))}.</span><div class="rbt"><button type="button" class="ra" data-rec="ok">🎙 알겠어요, 녹음하기</button></div><button type="button" class="rx" data-rec="x" aria-label="${esc(U("Close"))}">✕</button>`; keepAt(ln, y0); fitBox(ln, T0); return; }
  box.className = "rbox rwait"; box.innerHTML = `<span class="rdot"></span><b>${esc(U("Allow the microphone…"))}</b>`; keepAt(ln, y0); fitBox(ln, T0);
  let stream; try { try { if (navigator.audioSession) navigator.audioSession.type = "play-and-record"; } catch (e) {} stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true}}); }
  catch (e) { box.className = "rbox rerr"; box.innerHTML = `<b>${esc(U("The microphone is not allowed."))}</b> <span>${esc(U("Allow the microphone for this site, then press 🎙 again."))}</span><button type="button" class="rx" data-rec="x" aria-label="${esc(U("Close"))}">✕</button>`; fitBox(ln, T0); restore(); return; }
  await new Promise(r => setTimeout(r, 200)); if (!box.isConnected || REC){ stream.getTracks().forEach(t => t.stop()); return; }   // the click and the noise of the opening microphone stay out
  const ko = ln.dataset.say, mt = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm"].find(t => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || "";
  const mr = new MediaRecorder(stream, mt ? {mimeType: mt} : undefined), parts = [], mp = model(ko);
  const C = window.AudioContext || window.webkitAudioContext; let ac = null, an = null, raf = 0; try { ac = new C(); an = ac.createAnalyser(); an.fftSize = 512; ac.createMediaStreamSource(stream).connect(an); } catch (e) {}
  let top = 0; const ls = rpListen(stream.getAudioTracks()[0]); REC = {ln, mr, stream, ac, ls, t0: Date.now()}; mic.classList.add("on"); mic.setAttribute("aria-label", U("Stop recording"));
  const lim = Math.min(12, Math.max(4, Math.ceil(ko.length / 4) + 3));   // about 4 syllables a second, plus room
  box.className = "rbox ron"; box.innerHTML = `<span class="rdot"></span><b>${esc(U("Recording"))} <span class="rt">0:00</span></b><small>${esc(U("When you finish, press 🎙 again (it stops by itself after {n} s)", {n: lim}))} · ${esc(priv())}</small><span class="rwv live">${"<i></i>".repeat(40)}</span>`; fitBox(ln, T0);
  const lv = box.querySelector(".live"), lvl = []; const tickL = () => { if (!REC || REC.mr !== mr) return; let v = 0; if (an){ const a = new Uint8Array(an.fftSize); an.getByteTimeDomainData(a); for (const x of a) v = Math.max(v, Math.abs(x - 128) / 128); }
      top = Math.max(top, v); lvl.push(Math.min(1, v * 1.6)); if (lvl.length > 40) lvl.shift(); /* RYU 2026-12-18 "녹음 중에 패드 화면이 조금씩 아래로": rebuilding the bars 12×/s fired every #view observer (notes re-align etc.) → only heights and the clock's text change now, no new elements */
      const ib = lv.children, o = 40 - lvl.length; for (let i = 0; i < 40; i++) ib[i].style.height = Math.max(8, Math.round((i < o ? 0 : lvl[i - o]) * 100)) + "%"; const s = Math.floor((Date.now() - REC.t0) / 1000), t = box.querySelector(".rt"), ts = "0:" + String(s).padStart(2, "0"); if (t && t.firstChild && t.firstChild.data !== ts) t.firstChild.data = ts;
      if (s >= lim) return stopRec(); raf = setTimeout(tickL, 80); }; tickL();
  mr.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
  mr.onstop = async () => { clearTimeout(raf); const R0 = REC; if (!R0 || R0.mr !== mr || R0.cancel) return; const bl = new Blob(parts, {type: mr.mimeType || mt || "audio/webm"}); if (!bl.size && !ls) return fail(ln);
    if (ls){ box.className = "rbox rwait"; box.innerHTML = `<span class="rdot"></span><b>점수를 매기고 있어요…</b>`; }
    const me = an && top < .01 ? null : await peaksOf(await bl.arrayBuffer(), 40, 1), url = URL.createObjectURL(me && me.wv || bl), md = await mp, hd = ls ? await ls.done() : []; if (R0.cancel){ URL.revokeObjectURL(url); return; } REC = null;   // closed meanwhile (another line plays): no box
    let sc = null; try { if (md && me) sc = score(md, me); } catch (e) {}
    const wd = hd.length ? rpWords(cleanKo(ko), hd) : null; if (!wd && !me && ls) return fail(ln); sc = rpTotal(sc, wd);
    const tx = ln.dataset.say + (wd ? "#w" : ""), prev = lastSc(tx); if (sc) keepSc(tx, sc.tot);
    BOX = {line: ln, url, me, md, sc, prev}; try { ST.log("rec", S.code, sc ? sc.tot : 0); } catch (e) {} draw(); fitBox(ln, T0); };
  mr.start(); }
function restore(){ try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {} }
function stopRec(cancel){ if (!REC) return; const r = REC; if (r.ls) cancel ? r.ls.kill() : r.ls.stop(); if (cancel){ r.cancel = 1; REC = null; } try { if (r.mr.state !== "inactive") r.mr.stop(); } catch (e) {} r.stream.getTracks().forEach(t => t.stop()); try { r.ac && r.ac.state !== "closed" && r.ac.close(); } catch (e) {} restore();
  const m = r.ln.querySelector(".rmic"); if (m){ m.classList.remove("on"); m.setAttribute("aria-label", U("Record my voice")); } }
function fail(ln){ REC = null; const b = boxOf(ln); b.className = "rbox rerr"; b.innerHTML = `<b>${esc(U("Nothing was recorded. Try again."))}</b><button type="button" class="rx" data-rec="x" aria-label="${esc(U("Close"))}">✕</button>`; }
const sec = d => d ? (Math.round(d * 10) / 10).toFixed(1) : "";
function draw(){ if (!BOX || !BOX.line.isConnected) return; const b = boxOf(BOX.line), M = BOX.md, Me = BOX.me;
  const scH = BOX.sc ? `<div class="rsc"><span class="st" aria-label="${BOX.sc.stars} / 5">${"★".repeat(BOX.sc.stars)}<i>${"★".repeat(5 - BOX.sc.stars)}</i></span><b>${esc(U("About {n} points", {n: BOX.sc.tot}))}</b>${BOX.prev != null ? `<em class="rpv${BOX.sc.tot > BOX.prev ? " up" : ""}">지난번 ${BOX.prev}점${BOX.sc.tot !== BOX.prev ? ` ${BOX.sc.tot > BOX.prev ? "▲" : "▼"}${Math.abs(BOX.sc.tot - BOX.prev)}` : ""}</em>` : ""}${BOX.sc.wd ? `<div class="rwd">${rpHTML(BOX.sc.wd)}</div>` : ""}${!BOX.sc.snd ? "" : `<small>${esc(U("speed"))} ${BOX.sc.sp} · ${esc(U("rhythm"))} ${BOX.sc.rh}${BOX.sc.it != null ? ` · ${esc(U("intonation"))} ${BOX.sc.it}` : ""}${BOX.sc.pz ? ` · ${esc(U("pause"))} −${BOX.sc.pz}` : ""}</small>`}<span class="rtip">💡 ${esc(U(BOX.sc.tip))}</span></div>` : `<div class="rsc"><small>${esc(priv())}</small></div>`;
  /* RYU 2026-12-18: PC/pad = one full row, the two voices on the left, score + buttons on the right (phone: one column) */
  b.className = "rbox rcmp"; b.innerHTML = `<button type="button" class="rx" data-rec="x" aria-label="${esc(U("Close"))}">✕</button>
    <div class="rl"><div class="rr ro"><button type="button" class="rpb" data-rec="m" aria-label="${esc(U("Play the model"))}">${PLAY}</button>${bars(M && M.pk, 40)}<span class="rtm"><b class="ko">원음</b> ${sec(M && M.dur)}${M ? esc(U("s")) : ""}</span></div>
    <div class="rr rme"><button type="button" class="rpb" data-rec="me" aria-label="${esc(U("Play my voice"))}">${PLAY}</button>${bars(Me && Me.pk, 40)}<span class="rtm"><b class="ko">나</b> ${sec(Me && Me.dur)}${Me ? esc(U("s")) : ""}</span></div></div>
    <div class="rs">${scH}<div class="rbt"><button type="button" class="ra" data-rec="ab">${esc(U("Model, then me"))}</button><button type="button" data-rec="again">↻ ${esc(U("Record again"))}</button></div></div>`; }
const playMe = () => new Promise(res => { if (!BOX) return res(); if (ME) try { ME.pause(); } catch (e) {} ME = new Audio(BOX.url); ME.setAttribute("playsinline", ""); ME.onended = ME.onerror = () => res(); const p = ME.play(); if (p && p.catch) p.catch(() => res()); });
const on = (k, v) => { const b = BOX && BOX.line.querySelector(`.rbox [data-rec="${k}"]`); if (b) b.classList.toggle("now", v); };
async function act(k, ln){
  if (k === "x"){ drop(); return; }
  if (k === "ok"){ try { localStorage.setItem(RCK, "1"); } catch (e) {} startRec(ln); return; }
  if (k === "again"){ startRec(BOX ? BOX.line : ln); return; }
  if (!BOX) return; if (ME) try { ME.pause(); } catch (e) {} stopPlay();
  const tok = ++P.tok, ko = BOX.line.dataset.say;
  if (k === "m"){ on("m", 1); await say(tok, ko); on("m", 0); }
  else if (k === "me"){ on("me", 1); await playMe(); on("me", 0); }
  else if (k === "ab"){ on("ab", 1); on("m", 1); await say(tok, ko); on("m", 0); if (tok !== P.tok) return on("ab", 0); await new Promise(r => setTimeout(r, 350)); on("me", 1); await playMe(); on("me", 0); on("ab", 0); }
}
document.addEventListener("click", e => { const t = e.target.closest && e.target.closest(".rmic,[data-rec]"); if (!t) return; e.preventDefault(); e.stopPropagation();
  const ln = t.closest(".line"); if (t.classList.contains("rmic")){ if (REC && REC.ln === ln) stopRec(); else startRec(ln); return; } act(t.dataset.rec, ln); }, true);
const mo = new MutationObserver(placeSoon); const v = $("view"); if (v) mo.observe(v, {childList: true, subtree: true});
addEventListener("resize", placeSoon); document.addEventListener("visibilitychange", () => { if (document.hidden) stopRec(); });
placeSoon();
window.JC_REC = {W: {SR: RSR, listen: rpListen, words: rpWords, total: rpTotal, html: rpHTML}, place, drop, passed, state: () => ({REC, BOX}), _t: {peaksOf, score, model, draw}};
})();
