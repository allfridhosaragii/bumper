// Render semua aset dari art.html (+ rigs.js, scenes.js) dengan Playwright.
// node export.js [--only a,b] [--no-titles] [--no-rigs] [--no-assets]
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const { titles } = require("./content");

const RED = process.env.THEME === "red";
const OUT = path.join(__dirname, RED ? "assets_red" : "assets");
const args = process.argv.slice(2);
const only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;
const slug = (s) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 60);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const mk = async (dsf) => {
    const page = await browser.newPage({ viewport: { width: 2400, height: 1400 }, deviceScaleFactor: dsf });
    page.on("pageerror", (e) => console.error("PAGE ERROR", e.message));
    await page.goto("file://" + path.join(__dirname, "art.html") + (RED ? "?theme=red" : ""));
    await page.waitForFunction(() => window.__ready === true);
    return page;
  };
  const p1 = await mk(1), p2 = await mk(2);
  if (!args.includes("--no-assets")) {
    const names = await p1.evaluate(() => window.__assets);
    for (const name of names) {
      if (only && !only.includes(name)) continue;
      if (name.startsWith("prop_")) continue;
      const info = await p1.evaluate((n) => window.__draw(n, 0, 0), name);
      if (info.jpg) {
        await p1.evaluate(() => window.__recolor());
        await p1.locator("#stage").screenshot({ path: path.join(OUT, name + ".jpg"), type: "jpeg", quality: 90 });
      } else {
        await p2.evaluate((n) => window.__draw(n, 0, 0), name);
        await p2.evaluate(() => window.__recolor());
        await p2.locator("#stage").screenshot({ path: path.join(OUT, name + ".png"), omitBackground: true });
      }
      process.stdout.write(name + " ");
    }
  }
  if (!args.includes("--no-rigs")) {
    const manF = path.join(OUT, "rigs.json");
    const man = fs.existsSync(manF) ? JSON.parse(fs.readFileSync(manF, "utf8")) : {};
    const rigs = await p2.evaluate(() => window.__rigs);
    for (const r of rigs) {
      if (only && !only.includes(r)) continue;
      const info = await p2.evaluate((n) => window.__rigInfo(n), r);
      const parts = [];
      for (const pn of info.parts) {
        const pi = await p2.evaluate(([n, p]) => window.__rigPart(n, p), [r, pn]);
        const file = `r_${r}_${pn}.png`;
        await p2.evaluate(() => window.__recolor());
        await p2.locator("#stage").screenshot({ path: path.join(OUT, file), omitBackground: true });
        parts.push({ name: pn, file, vb: pi.vb.map((v) => +v.toFixed(2)) });
      }
      man[r] = { bbox: info.bbox.map((v) => +v.toFixed(2)), parts };
      process.stdout.write("[" + r + "] ");
    }
    fs.writeFileSync(manF, JSON.stringify(man, null, 1));
  }
  if (!args.includes("--no-titles")) {
    const map = {};
    for (const t of titles) {
      const o = { size: 150, seed: 3 + t.lines.join("").length };
      if (t.kind === "cover") Object.assign(o, { size: 190, capAll: true });
      if (t.kind === "event") Object.assign(o, { size: 150, fill: "#fbf3e4" });
      if (t.kind === "xmas") Object.assign(o, { size: 120, sizes: [130, 96], lineH: 140 });
      if (t.kind === "song") Object.assign(o, { fill: "#fff0b8", shadow: "#2f6f74" });
      await p2.evaluate(([l, o]) => window.__letter(l, o), [t.lines, o]);
      const file = "t_" + t.kind + "_" + slug(t.lines.join(" ")) + ".png";
      await p2.evaluate(() => window.__recolor());
        await p2.locator("#stage").screenshot({ path: path.join(OUT, file), omitBackground: true });
      map[t.key] = file;
    }
    fs.writeFileSync(path.join(OUT, "titles.json"), JSON.stringify(map, null, 1));
    process.stdout.write("titles:" + titles.length);
  }
  await browser.close();
  console.log("\nselesai");
})();
