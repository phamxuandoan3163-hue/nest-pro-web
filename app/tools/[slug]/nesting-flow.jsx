"use client";
// Four animated cards that tell the Nova Nesting tutorial as a flow:
// 01 load pattern + sizes -> 02 scan the design -> 03 nest on the fabric width -> 04 export marker files + report.
// Each card is one <canvas> drawn from a function of time, so counters, sweeps and packing stay in sync.
// Every scene always shows something meaningful (no empty start), loops by itself, and pauses while off screen.
// All numbers (quantities, efficiency) are sample figures, as the note under the cards says.
import { useEffect, useRef } from "react";

const W = 800, H = 450;
const INK = "#0b0b0b", CY = "#22B8F0", PAPER = "#f6f6f4", GRAY = "#8a8a86", LINE = "#cfcfca";
const FONT = "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif";

// Garment pieces (same outlines as before). x0/y0/w/h describe the unrotated bounding box.
const SHAPES = {
  front: { d: "M14 0 Q32 24 50 0 L62 5 Q58 28 67 42 L67 86 L-3 86 L-3 42 Q6 28 2 5 Z", x0: -3, y0: 0, w: 70, h: 86 },
  back: { d: "M14 0 Q32 8 50 0 L62 5 Q58 28 67 42 L67 86 L-3 86 L-3 42 Q6 28 2 5 Z", x0: -3, y0: 0, w: 70, h: 86 },
  sleeve: { d: "M0 14 Q19 -8 38 14 L34 52 L4 52 Z", x0: 0, y0: 3, w: 38, h: 49 }
};
let PATHS = null;
const paths = () => PATHS || (PATHS = Object.fromEntries(Object.entries(SHAPES).map(([k, v]) => [k, new Path2D(v.d)])));

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const seg = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
function rng(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---- drawing helpers -------------------------------------------------------------------------------------------
// Draw a piece by the top-left corner of its unrotated box. mode: fill | ghost | outline.
function piece(g, kind, x, y, s, rot, o = {}) {
  const sh = SHAPES[kind], p = paths()[kind];
  const grow = o.grow || 1;
  g.save();
  g.globalAlpha *= o.alpha === undefined ? 1 : o.alpha;
  g.translate(x + (sh.w * s) / 2, y + (sh.h * s) / 2);
  g.rotate((rot * Math.PI) / 180);
  g.scale(s * grow, s * grow);
  g.translate(-(sh.x0 + sh.w / 2), -(sh.y0 + sh.h / 2));
  if (o.fill !== false) { g.fillStyle = o.color || INK; g.fill(p); }
  if (o.stroke) {
    g.lineWidth = (o.lw || 2) / (s * grow); g.strokeStyle = o.stroke; g.lineJoin = "round";
    g.setLineDash(o.dash ? o.dash.map((d) => d / (s * grow)) : []);
    g.stroke(p);
  }
  g.restore();
}
function text(g, str, x, y, size, weight, color, align = "left", spacing = 0) {
  g.save();
  g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = "alphabetic";
  if (spacing && "letterSpacing" in g) g.letterSpacing = `${spacing}px`;
  g.fillText(str, x, y);
  g.restore();
}
function rrect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
// the white artboard every scene sits on
function artboard(g, x = 20, y = 20, w = W - 40, h = H - 40) {
  g.save(); g.fillStyle = PAPER; rrect(g, x, y, w, h, 14); g.fill(); g.restore();
}

// ---- 01 pattern + sizes ------------------------------------------------------------------------------------------
const SIZES = [["S", 10, 0.58], ["M", 25, 0.67], ["L", 35, 0.76], ["XL", 20, 0.85], ["2XL", 10, 0.94]];
function scene1(g, t) {
  artboard(g);
  text(g, "PATTERN FILE · 5 SIZES", 44, 62, 17, 700, GRAY, "left", 2.4);
  let total = 0;
  SIZES.forEach(([, qty], i) => { total += qty * easeOut(seg(t, 0.8 + i * 1.05 + 1.1, 0.8 + i * 1.05 + 1.6)); });
  text(g, `TOTAL ${Math.round(total)} PCS`, W - 44, 64, 26, 800, INK, "right");
  SIZES.forEach(([size, qty, s], i) => {
    const t0 = 0.8 + i * 1.05, cx = 116 + i * 142;
    const fw = SHAPES.front.w * s, fh = SHAPES.front.h * s, sw = SHAPES.sleeve.w * s, sh = SHAPES.sleeve.h * s;
    const x0 = cx - (2 * fw + 8) / 2, top = 150 + (0.94 - s) * 40;
    const parts = [
      ["front", x0, top, 0], ["back", x0 + fw + 8, top, 0.22],
      ["sleeve", cx - sw - 5, top + fh + 14, 0.44], ["sleeve", cx + 5, top + fh + 14, 0.62]
    ];
    parts.forEach(([kind, x, y, d]) => {
      // dashed ghost first so the card is never empty, then the solid piece pops in
      piece(g, kind, x, y, s, 0, { fill: false, stroke: "#b9b9b4", lw: 1.6, dash: [5, 4] });
      const a = easeOut(seg(t, t0 + d, t0 + d + 0.5));
      if (a > 0) piece(g, kind, x, y, s * (0.9 + 0.1 * a), 0, { alpha: a });
    });
    const la = easeOut(seg(t, t0 + 1.0, t0 + 1.4));
    g.save(); g.globalAlpha *= la;
    text(g, size, cx, 336, 34, 800, INK, "center");
    text(g, `× ${qty}`, cx, 366, 22, 600, "#6a6a66", "center");
    g.fillStyle = CY; g.fillRect(cx - 22 * la, 380, 44 * la, 4);
    g.restore();
  });
}

// ---- 02 scan ------------------------------------------------------------------------------------------------------
const SCAN = (() => {
  const kinds = ["front", "back", "sleeve", "front", "sleeve", "back", "sleeve"], r = rng(7), out = [];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 7; i++) {
    const kind = kinds[(i + row * 3) % 7], s = kind === "sleeve" ? 0.95 : 0.8, sh = SHAPES[kind];
    const cx = 100 + i * 100 + (row ? 40 : 0), cy = row ? 330 : 190;
    out.push({ kind, s, rot: Math.round((r() - 0.5) * 18), x: cx - (sh.w * s) / 2, y: cy - (sh.h * s) / 2, cx, w: sh.w * s, h: sh.h * s, size: ["S", "M", "L", "XL", "2XL"][(i * 2 + row) % 5] });
  }
  return out;
})();
function scene2(g, t) {
  artboard(g);
  const X0 = 44, X1 = W - 44, T0 = 1.0, T1 = 6.6;
  const at = (cx) => T0 + ((cx - X0) / (X1 - X0)) * (T1 - T0);
  text(g, "SCAN DESIGN", 44, 62, 17, 700, GRAY, "left", 2.4);
  const n = SCAN.filter((p) => at(p.cx) <= t).length;
  text(g, `${n} PIECES DETECTED`, W - 44, 64, 26, 800, INK, "right");
  SCAN.forEach((p) => piece(g, p.kind, p.x, p.y, p.s, p.rot));
  SCAN.forEach((p) => {
    const a = easeOut(seg(t, at(p.cx), at(p.cx) + 0.35));
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a;
    g.strokeStyle = CY; g.lineWidth = 2.2; g.setLineDash([7, 5]);
    g.strokeRect(p.x - 7, p.y - 7, p.w + 14, p.h + 14);
    g.setLineDash([]);
    const tw = p.size.length > 1 ? 40 : 30;
    g.fillStyle = CY; rrect(g, p.x - 7, p.y - 31, tw, 22, 5); g.fill();
    text(g, p.size, p.x - 7 + tw / 2, p.y - 15, 14, 800, "#06121f", "center");
    g.restore();
  });
  const sx = X0 + (X1 - X0) * easeInOut(seg(t, T0, T1));
  const la = seg(t, T0 - 0.1, T0 + 0.2) * (1 - seg(t, T1, T1 + 0.5));
  if (la > 0) {
    g.save(); g.globalAlpha *= la;
    const gr = g.createLinearGradient(sx - 130, 0, sx, 0);
    gr.addColorStop(0, "rgba(34,184,240,0)"); gr.addColorStop(1, "rgba(34,184,240,.35)");
    g.fillStyle = gr; g.fillRect(sx - 130, 26, 130, H - 52);
    g.fillStyle = CY; g.fillRect(sx - 2, 26, 4, H - 52);
    g.restore();
  }
}

// ---- 03 nest on the fabric width ------------------------------------------------------------------------------------------
const NEST = (() => {
  const list = [], r = rng(21);
  for (let row = 0; row < 2; row++) for (let i = 0; i < 12; i++) list.push({ kind: (i + row) % 2 ? "back" : "front", x: 40 + i * 58, y: 112 + row * 76, s: 0.78, rot: (i + row) % 2 ? 180 : 0 });
  for (let row = 0; row < 2; row++) for (let i = 0; i < 25; i++) list.push({ kind: "sleeve", x: 40 + i * 28.2, y: 274 + row * 36, s: 0.6, rot: i % 2 ? 180 : 0 });
  list.forEach((p, i) => { p.fx = (r() - 0.5) * 700; p.fy = (i % 2 ? 1 : -1) * (220 + r() * 120); p.fr = (r() - 0.5) * 240; });
  return list;
})();
function scene3(g, t) {
  artboard(g);
  const per = 0.1, T0 = 0.9, dur = 0.9;
  const placed = NEST.reduce((s, p, i) => s + easeOut(seg(t, T0 + i * per, T0 + i * per + dur)), 0) / NEST.length;
  text(g, "EFFICIENCY", 44, 62, 17, 700, GRAY, "left", 2.4);
  g.fillStyle = "#dcdcd8"; rrect(g, 176, 46, 270, 16, 8); g.fill();
  g.fillStyle = CY; if (placed > 0.01) { rrect(g, 176, 46, Math.max(16, 270 * 0.79 * placed), 16, 8); g.fill(); }
  text(g, `${Math.round(79 * placed)}%`, 464, 64, 26, 800, INK, "left");
  text(g, "FABRIC WIDTH", W - 44, 62, 17, 700, GRAY, "right", 2.4);
  // the fabric strip with a ruler along the top edge
  g.fillStyle = "#fff"; g.fillRect(34, 84, W - 68, 330);
  g.strokeStyle = LINE; g.lineWidth = 1.5; g.strokeRect(34, 84, W - 68, 330);
  g.strokeStyle = "#b8b8b3"; g.lineWidth = 1;
  for (let i = 0; i <= 30; i++) { g.beginPath(); g.moveTo(34 + i * ((W - 68) / 30), 84); g.lineTo(34 + i * ((W - 68) / 30), 84 + (i % 5 === 0 ? 9 : 5)); g.stroke(); }
  NEST.forEach((p, i) => {
    const a = easeOut(seg(t, T0 + i * per, T0 + i * per + dur));
    if (a <= 0) return;
    piece(g, p.kind, p.x + p.fx * (1 - a), p.y + p.fy * (1 - a), p.s, p.rot + p.fr * (1 - a), { alpha: Math.min(1, a * 2.2) });
  });
}

// ---- 04 export ------------------------------------------------------------------------------------------------------------------
const OUT = (() => {
  const list = [];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 7; i++) list.push(["front", 44 + i * 63, 62 + row * 76, 0.78, (i + row) % 2 ? 180 : 0]);
  for (let row = 0; row < 2; row++) for (let i = 0; i < 11; i++) list.push(["sleeve", 44 + i * 40, 232 + row * 44, 0.66, i % 2 ? 180 : 0]);
  return list;
})();
const REPORT = [["S", 78.9], ["M", 76.9], ["L", 81.2], ["XL", 79.4], ["2XL", 77.8]];
function scene4(g, t) {
  artboard(g);
  g.save(); g.fillStyle = "#fff"; g.fillRect(34, 34, 472, 382); g.strokeStyle = LINE; g.lineWidth = 1.5; g.strokeRect(34, 34, 472, 382); g.restore();
  text(g, "MARKER · SIZE M", 46, 52, 12, 700, GRAY, "left", 1.6);
  OUT.forEach(([k, x, y, s, r]) => piece(g, k, x, y + 6, s, r));
  OUT.forEach(([k, x, y, s, r], i) => {
    const a = easeOut(seg(t, 0.6 + i * 0.07, 1.4 + i * 0.07));
    if (a > 0) piece(g, k, x, y + 6, s, r, { fill: false, stroke: CY, lw: 2.2, grow: 1.05, alpha: a });
  });
  // report panel
  g.save(); g.fillStyle = "#202426"; rrect(g, 522, 34, 244, 382, 12); g.fill(); g.restore();
  g.save(); g.globalAlpha *= easeOut(seg(t, 3.6, 4.0));
  text(g, "MARKER REPORT", 542, 66, 15, 800, "#cfd3d3", "left", 2);
  g.restore();
  REPORT.forEach(([size, v], i) => {
    const t0 = 4.0 + i * 0.35, a = easeOut(seg(t, t0, t0 + 0.4)), y = 92 + i * 42;
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a;
    text(g, size, 542, y + 22, 17, 800, "#fff", "left");
    g.fillStyle = "#3a4043"; rrect(g, 590, y + 10, 92, 10, 5); g.fill();
    g.fillStyle = CY; rrect(g, 590, y + 10, Math.max(10, 92 * (v / 100) * easeOut(seg(t, t0 + 0.1, t0 + 0.9))), 10, 5); g.fill();
    text(g, `${v}%`, 748, y + 22, 16, 700, "#fff", "right");
    g.restore();
  });
  ["AI", "AI", "AI", "AI", "CSV"].forEach((label, i) => {
    const t0 = 6.6 + i * 0.3, a = easeOut(seg(t, t0, t0 + 0.5)), csv = label === "CSV";
    if (a <= 0) return;
    const x = 540 + i * 43, y = 340 - 12 * (1 - a);
    g.save(); g.globalAlpha *= a;
    g.fillStyle = csv ? PAPER : INK; g.strokeStyle = csv ? INK : "#6b7174"; g.lineWidth = 1.2;
    rrect(g, x, y, 37, 46, 5); g.fill(); g.stroke();
    text(g, label, x + 18, y + 28, 12, 800, csv ? INK : "#fff", "center");
    g.fillStyle = CY; g.beginPath(); g.arc(x + 32, y + 42, 8, 0, 7); g.fill();
    g.strokeStyle = "#fff"; g.lineWidth = 2; g.lineCap = "round"; g.beginPath(); g.moveTo(x + 28, y + 42); g.lineTo(x + 31, y + 45); g.lineTo(x + 36, y + 39); g.stroke();
    g.restore();
  });
}

const STEPS = [
  ["01", "Load your pattern and sizes", "Open the pattern file in Illustrator and set the quantity for each size from your order sheet.", scene1, 9],
  ["02", "Scan the design", "Nova Nesting detects every pattern piece and design silhouette, then matches them size by size.", scene2, 9],
  ["03", "Nest on the fabric width", "Pieces are packed tightly across the fabric width, with the efficiency shown for the marker.", scene3, 11],
  ["04", "Export marker files and report", "Get one marker file per size and a CSV report. Laser strokes are optional.", scene4, 10]
];

function Stage({ scene, L, label }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const g = cv.getContext("2d");
    let raf = 0, visible = false, start = performance.now();
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1), cw = cv.clientWidth || W;
      cv.width = Math.round(cw * dpr); cv.height = Math.round((cw * H / W) * dpr);
    };
    const frame = (now) => {
      raf = 0;
      if (!visible) return;
      const t = ((now - start) / 1000) % L;
      const k = cv.width / W;
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, W, H);
      g.fillStyle = "#101416"; g.fillRect(0, 0, W, H);
      g.save();
      g.globalAlpha = seg(t, 0, 0.35) * (1 - seg(t, L - 0.45, L));
      scene(g, t);
      g.restore();
      raf = requestAnimationFrame(frame);
    };
    const go = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
    fit();
    const ro = new ResizeObserver(() => { fit(); go(); });
    ro.observe(cv);
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) go(); }, { rootMargin: "120px" });
    io.observe(cv);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
  }, [scene, L]);
  return <canvas ref={ref} className="nf-stage" role="img" aria-label={label} />;
}

const CSS = `
.nf{width:min(1240px,calc(100% - 64px));margin:0 auto;padding:56px 0 30px}
.nf-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px}
.nf-card{border:1px solid #2a2f31;border-radius:22px;background:#121516;overflow:hidden;display:flex;flex-direction:column}
.nf-head{padding:22px 24px 16px}
.nf-chip{display:inline-block;padding:5px 11px;border:1px solid #1d6f93;border-radius:999px;font-size:12px;font-weight:800;letter-spacing:1.4px;color:#5fd0ff;background:#0d2230}
.nf-head h3{margin:12px 0 6px;font-size:clamp(22px,2.2vw,28px);line-height:1.12;letter-spacing:-.8px;color:#f2f2ef}
.nf-head p{margin:0;font-size:14px;line-height:1.6;color:#a3abae}
.nf-stage{display:block;width:calc(100% - 24px);aspect-ratio:16/9;height:auto;margin:auto 12px 12px;border-radius:14px;background:#101416}
.nf-note{margin:16px 0 0;font-size:12px;color:#8a9294}
@media(max-width:900px){.nf{width:calc(100% - 32px)}.nf-grid{grid-template-columns:1fr}}
`;

export default function NestingFlow() {
  return (
    <section className="nf" aria-label="Nova Nesting flow: pattern and sizes, scan, nest, export">
      <style>{CSS}</style>
      <div className="nf-grid">
        {STEPS.map(([num, title, copy, scene, L]) => (
          <article className="nf-card" key={num}>
            <header className="nf-head">
              <span className="nf-chip">STEP {num}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </header>
            <Stage scene={scene} L={L} label={`${title}. ${copy}`} />
          </article>
        ))}
      </div>
      <p className="nf-note">Illustration of the workflow shown in the video. Sizes, quantities and efficiency are sample figures.</p>
    </section>
  );
}
