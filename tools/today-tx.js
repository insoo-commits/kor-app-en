/* tools/today-tx.txt → src/today-tx.js (v1.183.0): 오늘 할 일 words per explanation language (src/today.js reads window.TODAY_TX) */
const fs = require("fs"), path = require("path"), L = ["zh", "vi", "my", "uz", "bn", "ne", "mn", "hi", "lo"], O = {};
L.forEach(l => O[l] = {});
fs.readFileSync(path.join(__dirname, "today-tx.txt"), "utf8").split("\n").forEach((ln, i) => { if (!ln.trim() || ln.startsWith("#")) return;
  const c = ln.split(" | "); if (c.length !== 10) throw new Error("line " + (i + 1) + ": " + c.length + " columns");
  const ph = s => (s.match(/\{[^}]+\}/g) || []).sort().join();
  L.forEach((l, j) => { if (ph(c[j + 1]) !== ph(c[0])) throw new Error("line " + (i + 1) + " " + l + ": placeholders"); O[l][c[0].trim()] = c[j + 1].trim(); }); });
fs.writeFileSync(path.join(__dirname, "../src/today-tx.js"), "/* made by tools/today-tx.js from tools/today-tx.txt — edit the .txt */\nwindow.TODAY_TX=" + JSON.stringify(O) + ";\n");
console.log("today-tx:", Object.keys(O.zh).length, "keys");
