// Render semua aset (PNG/JPG/frame GIF + judul huruf) dari art.html dengan Playwright.
// node export.js [--only nama1,nama2] [--no-titles]
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const { titles } = require("./content");

const OUT = path.join(__dirname, "assets");
const FR = path.join(__dirname, "frames");
const args = process.argv.slice(2);
const only = args.includes("--only") ? args[args.indexOf("--only") + 1].split(",") : null;
const slug = (s) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 60);

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.mkdirSync(FR, { recursive: true });
  const browser = await chromium.launch();
  const mk = async (dsf) => {
    const page = await browser.newPage({ viewport: { width: 2000, height: 1200 }, deviceScaleFactor: dsf });
    await page.goto("file://" + path.join(__dirname, "art.html"));
    await page.waitForFunction(() => window.__ready === true);
    return page;
  };
  const p1 = await mk(1), p2 = await mk(2);
  const names = await p1.evaluate(() => window.__assets);
  for (const name of names) {
    if (only && !only.includes(name)) continue;
    const info = await p1.evaluate((n) => window.__draw(n, 0, 0), name);
    if (info.gif) {
      const dir = path.join(FR, name);
      fs.rmSync(dir, { recursive: true, force: true });
      fs.mkdirSync(dir, { recursive: true });
      for (let f = 0; f < info.frames; f++) {
        await p1.evaluate(([n, f, N]) => window.__draw(n, f, N), [name, f, info.frames]);
        await p1.locator("#stage").screenshot({ path: path.join(dir, String(f).padStart(3, "0") + ".png"), omitBackground: true });
      }
      // juga satu PNG tajam (poster / cadangan)
      await p2.evaluate((n) => window.__draw(n, 0, 0), name);
      await p2.locator("#stage").screenshot({ path: path.join(OUT, name + ".png"), omitBackground: true });
    } else if (info.jpg) {
      await p1.locator("#stage").screenshot({ path: path.join(OUT, name + ".jpg"), type: "jpeg", quality: 90 });
    } else {
      await p2.evaluate((n) => window.__draw(n, 0, 0), name);
      await p2.locator("#stage").screenshot({ path: path.join(OUT, name + ".png"), omitBackground: true });
    }
    process.stdout.write(name + " ");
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
      await p2.locator("#stage").screenshot({ path: path.join(OUT, file), omitBackground: true });
      map[t.key] = file;
    }
    fs.writeFileSync(path.join(OUT, "titles.json"), JSON.stringify(map, null, 1));
    process.stdout.write("titles:" + titles.length);
  }
  await browser.close();
  console.log("\nselesai");
})();
