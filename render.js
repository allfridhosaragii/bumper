// Render bumper ke MP4 (1920x1080, 30fps, loop mulus).
// Pakai:  node render.js            -> output/bumper-natal-naposo-remaja.mp4
//         node render.js --stills 0.5,3,6   -> output/still-*.png (cek cepat)
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");

const FPS = 30;
const OUT_DIR = path.join(__dirname, "output");
const LOOPS_LONG = 3; // versi panjang = 3x loop (72 detik)

(async () => {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const stillsArg = process.argv.indexOf("--stills");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto("file://" + path.join(__dirname, "index.html") + "?render");
  await page.waitForFunction(() => window.__ready === true);
  await page.waitForTimeout(300);
  const L = await page.evaluate(() => window.__LOOP);

  if (stillsArg > -1) {
    for (const t of process.argv[stillsArg + 1].split(",").map(Number)) {
      await page.evaluate((t) => window.__render(t), t);
      await page.screenshot({ path: path.join(OUT_DIR, `still-${t}.png`) });
    }
    await browser.close();
    return;
  }

  const frames = Math.round(L * FPS);
  const loopFile = path.join(OUT_DIR, "bumper-natal-naposo-remaja-loop.mp4");
  const ff = spawn("ffmpeg", [
    "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart", loopFile,
  ], { stdio: ["pipe", "inherit", "inherit"] });

  for (let i = 0; i < frames; i++) {
    await page.evaluate((t) => window.__render(t), i / FPS);
    const buf = await page.screenshot({ type: "png" });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % 30 === 0) process.stdout.write(`frame ${i}/${frames}\n`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on("close", r));
  await browser.close();

  // versi panjang (~1 menit) dengan mengulang loop
  const longFile = path.join(OUT_DIR, "bumper-natal-naposo-remaja-panjang.mp4");
  await new Promise((r) => spawn("ffmpeg", [
    "-y", "-stream_loop", String(LOOPS_LONG - 1), "-i", loopFile, "-c", "copy", "-movflags", "+faststart", longFile,
  ], { stdio: "inherit" }).on("close", r));
  console.log("Selesai:", loopFile, longFile);
})();
