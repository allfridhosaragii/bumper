// Tema warna. ?theme=red -> semua warna dingin (navy/teal/biru es) dipetakan ke merah bumper
// (latar #a8232b, tinta #45090f, salju krem-merah muda #fff8ee/#f1cfc0). Emas, hijau, mint, kulit tetap.
(function () {
  if (!/theme=red/.test(location.search)) { window.__recolor = () => {}; return; }
  const hex2hsl = (h) => {
    const r = parseInt(h.slice(1, 3), 16) / 255, g = parseInt(h.slice(3, 5), 16) / 255, b = parseInt(h.slice(5, 7), 16) / 255;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    let hh = 0, s = 0;
    if (d) {
      s = d / (1 - Math.abs(2 * l - 1));
      hh = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      hh *= 60; if (hh < 0) hh += 360;
    }
    return [hh, s, l];
  };
  const hsl2hex = (h, s, l) => {
    const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
    const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return "#" + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("");
  };
  const map = (col) => {
    let h = col.trim().toLowerCase();
    if (/^#[0-9a-f]{3}$/.test(h)) h = "#" + h[1] + h[1] + h[2] + h[2] + h[3] + h[3];
    if (!/^#[0-9a-f]{6}$/.test(h)) return col;
    const [hh, s, l] = hex2hsl(h);
    if (s < 0.06 || hh < 165 || hh > 265) return col;
    if (l > 0.78) return hsl2hex(16, Math.min(0.78, 0.45 + s * 0.5), Math.min(0.96, l + 0.02)); // salju/es -> krem merah muda
    const ns = l < 0.16 ? 0.72 : Math.min(0.78, Math.max(0.5, s + 0.25));
    return hsl2hex(354, ns, l * 1.08);
  };
  const ATTR = ["fill", "stroke", "stop-color", "flood-color", "lighting-color", "color"];
  window.__recolor = () => {
    document.querySelectorAll("svg *").forEach((n) => {
      for (const a of ATTR) { const v = n.getAttribute(a); if (v && v[0] === "#") n.setAttribute(a, map(v)); }
      const st = n.getAttribute("style");
      if (st && st.includes("#")) n.setAttribute("style", st.replace(/#[0-9a-fA-F]{3,6}\b/g, map));
    });
  };
})();
