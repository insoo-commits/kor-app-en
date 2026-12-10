/* tools/side-tx.txt → src/side-tx.js (v1.137.0): words of the side panels and 기기 연결 per explanation language (src/side.js reads window.SIDE_TX) */
const fs = require("fs"), path = require("path"), L = ["zh", "vi", "my", "uz", "bn", "ne", "mn", "hi", "lo"], O = {};
L.forEach(l => O[l] = {});
fs.readFileSync(path.join(__dirname, "side-tx.txt"), "utf8").split("\n").forEach((ln, i) => { if (!ln.trim() || ln.startsWith("#")) return;
  const c = ln.split(" | "); if (c.length !== 10) throw new Error("line " + (i + 1) + ": " + c.length + " columns");
  const ph = s => (s.match(/\{[^}]+\}/g) || []).sort().join();
  L.forEach((l, j) => { if (ph(c[j + 1]) !== ph(c[0])) throw new Error("line " + (i + 1) + " " + l + ": placeholders"); O[l][c[0].trim()] = c[j + 1].trim(); }); });
fs.writeFileSync(path.join(__dirname, "../src/side-tx.js"), "/* made by tools/side-tx.js from tools/side-tx.txt — edit the .txt */\nwindow.SIDE_TX=" + JSON.stringify(O) + ";\n");
console.log("side-tx:", Object.keys(O.zh).length, "keys");
