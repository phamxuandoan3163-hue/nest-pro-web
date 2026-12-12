"use client";
// One large animation that walks through the whole Nova Nesting flow in a single continuous scene:
// 01 load pattern + sizes -> 02 scan the design -> 03 nest on the fabric width -> 04 export marker files + report.
// The SAME pieces travel from step to step: grouped by size, spread out and tagged by the scan, packed onto the
// fabric, then outlined for export. It is one <canvas> drawn from a function of time, loops by itself and pauses
// while it is off screen. The four steps are also written below the canvas as text. All numbers are sample figures.
import { useEffect, useRef, useState } from "react";

const W = 1280, H = 600;
const INK = "#0b0b0b", CY = "#22B8F0", PAPER = "#f6f6f4", GRAY = "#8a8a86", LINE = "#cfcfca";
const FONT = "Inter, system-ui, -apple-system, 'Segoe UI', sans-serif";
const L = 37; // length of the story in its own time (seconds)
const RUN = 19; // real loop length in seconds: the story is played ~2x faster

// Garment pieces. x0/y0/w/h describe the unrotated bounding box.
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
const lerp = (a, b, k) => a + (b - a) * k;
function rng(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---- drawing helpers ------------------------------------------------------------------------------------------------
function piece(g, kind, x, y, s, rot, o = {}) {
  const sh = SHAPES[kind], p = paths()[kind], grow = o.grow || 1;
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
function text(g, str, x, y, size, weight, color, align = "left", spacing = 0, alpha = 1) {
  g.save();
  g.globalAlpha *= alpha;
  g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = "alphabetic";
  if (spacing && "letterSpacing" in g) g.letterSpacing = `${spacing}px`;
  g.fillText(str, x, y);
  g.restore();
}
function rrect(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// ---- the story ---------------------------------------------------------------------------------------------------------------
const STEPS = [
  ["01", "Load your pattern and sizes", "Select the pieces of each size in Illustrator, scan them and enter the quantity for each size.", "Load pattern and sizes"],
  ["02", "Scan and pair the sizes", "Nova Nesting reads every pattern piece and its design, then pairs the sizes into the fewest markers.", "Scan and pair sizes"],
  ["03", "Nest on the fabric width", "Sparrow nests each marker across your fabric width and shows its length and efficiency.", "Nest on the fabric"],
  ["04", "Check and export", "Review the markers in Illustrator, check them, then export the .ai files with a CSV report.", "Check + export"]
];
// phase boundaries (seconds): each step owns a time window; the pieces glide between them
const PH = [0, 9.6, 17.6, 27.4, L];
const phaseOf = (t) => (t < PH[1] ? 0 : t < PH[2] ? 1 : t < PH[3] ? 2 : 3);

const AB = { x: 24, y: 88, w: 1232, h: 488 }; // the white artboard
const SIZES = [["S", 10, 0.58], ["M", 25, 0.67], ["L", 35, 0.76], ["XL", 20, 0.85], ["2XL", 10, 0.94]];
const FAB = { x: 40, y: 168, w: 1190, h: 276 }; // fabric strip (packing area)
const T_SCAN0 = 10.4, T_SCAN1 = 15.8, SCAN_X0 = 60, SCAN_X1 = AB.x + AB.w - 40;
const scanAt = (cx) => T_SCAN0 + ((cx - SCAN_X0) / (SCAN_X1 - SCAN_X0)) * (T_SCAN1 - T_SCAN0);
const T_COPY = 18.6, COPY_GAP = 0.075;

// 20 real pieces: 5 sizes x (front, back, 2 sleeves). Each has a position in the three layouts.
const REAL = (() => {
  const r = rng(11), list = [];
  SIZES.forEach(([, qty, s], i) => {
    const cx = AB.x + AB.w / 2 + (i - 2) * 236, fw = SHAPES.front.w * s, fh = SHAPES.front.h * s, sw = SHAPES.sleeve.w * s;
    const x0 = cx - (2 * fw + 8) / 2, top = 218 + (0.94 - s) * 40;
    [["front", x0, top], ["back", x0 + fw + 8, top], ["sleeve", cx - sw - 5, top + fh + 14], ["sleeve", cx + 5, top + fh + 14]].forEach(([kind, gx, gy], j) => {
      list.push({ size: i, kind, s, qty, gx, gy, j });
    });
  });
  // scattered layout for the scan: 2 rows x 10 columns, shuffled
  const cells = [];
  for (let row = 0; row < 2; row++) for (let c = 0; c < 10; c++) cells.push([row, c]);
  for (let i = cells.length - 1; i > 0; i--) { const k = Math.floor(r() * (i + 1)); [cells[i], cells[k]] = [cells[k], cells[i]]; }
  list.forEach((p, i) => {
    const [row, c] = cells[i], sh = SHAPES[p.kind];
    const cx = 100 + c * 120 + (row ? 30 : 0), cy = row ? 420 : 270;
    p.sx = cx - (sh.w * p.s) / 2; p.sy = cy - (sh.h * p.s) / 2; p.sr = Math.round((r() - 0.5) * 18);
    p.scx = cx; p.sw = sh.w * p.s; p.sh = sh.h * p.s;
  });
  return list;
})();

// packing slots on the fabric: 2 rows of torsos + 2 rows of sleeves
const SLOTS = (() => {
  const a = [];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 18; i++) a.push({ kind: (i + row) % 2 ? "back" : "front", x: 56 + i * 64.5, y: 184 + row * 76, s: 0.78, rot: (i + row) % 2 ? 180 : 0 });
  for (let row = 0; row < 2; row++) for (let i = 0; i < 30; i++) a.push({ kind: "sleeve", x: 56 + i * 38.6, y: 346 + row * 40, s: 0.62, rot: i % 2 ? 180 : 0 });
  const used = { front: 0, back: 0, sleeve: 0 };
  let c = 0;
  a.forEach((sl) => {
    const real = REAL.filter((p) => p.kind === sl.kind), n = used[sl.kind]++;
    if (n < real.length) { sl.real = real[n]; real[n].slot = sl; } else { sl.src = real[n % real.length]; sl.order = c++; }
  });
  return a;
})();
const COPIES = SLOTS.filter((s) => s.src);
const REPORT = [["S", 78.9], ["M", 76.9], ["L", 81.2], ["XL", 79.4], ["2XL", 77.8]];

function draw(g, t) {
  const ph = phaseOf(t);
  g.fillStyle = PAPER; rrect(g, AB.x, AB.y, AB.w, AB.h, 16); g.fill();

  // ---- stepper along the top: done = outlined, current = filled, next = grey
  STEPS.forEach(([num, , , short], i) => {
    const x = 24 + i * 313, w = 295, cur = i === ph, done = i < ph;
    g.save();
    g.fillStyle = cur ? CY : "#161b1d"; rrect(g, x, 22, w, 46, 23); g.fill();
    g.strokeStyle = cur ? CY : done ? "#1d6f93" : "#2a3033"; g.lineWidth = 1.5; rrect(g, x, 22, w, 46, 23); g.stroke();
    g.restore();
    text(g, num, x + 22, 52, 17, 800, cur ? "#06121f" : done ? "#5fd0ff" : "#7a8386", "left", 1);
    text(g, short, x + 56, 51, 16, 700, cur ? "#06121f" : done ? "#cfd3d3" : "#7a8386");
  });
  g.fillStyle = CY; g.fillRect(24 + ph * 313 + 20, 72, 255 * seg(t, PH[ph], PH[ph + 1]), 3);

  // ---- step 01: header, counter, size labels
  const a1 = 1 - seg(t, PH[1] - 1.4, PH[1] - 0.8);
  if (a1 > 0) {
    text(g, "PATTERN FILE · 5 SIZES", 54, 138, 20, 700, GRAY, "left", 2.6, a1);
    let total = 0; SIZES.forEach(([, q], i) => { total += q * easeOut(seg(t, 0.8 + i * 1.1 + 1.1, 0.8 + i * 1.1 + 1.6)); });
    text(g, `TOTAL ${Math.round(total)} PCS`, AB.x + AB.w - 30, 142, 32, 800, INK, "right", 0, a1);
    SIZES.forEach(([size, qty], i) => {
      const t0 = 0.8 + i * 1.1, cx = AB.x + AB.w / 2 + (i - 2) * 236, la = easeOut(seg(t, t0 + 1.0, t0 + 1.4)) * a1;
      if (la <= 0) return;
      g.save(); g.globalAlpha *= la;
      text(g, size, cx, 442, 38, 800, INK, "center");
      text(g, `× ${qty}`, cx, 474, 24, 600, "#6a6a66", "center");
      g.fillStyle = CY; g.fillRect(cx - 24 * la, 490, 48 * la, 4);
      g.restore();
    });
  }

  // ---- step 02: header + live counter
  const a2 = seg(t, PH[1] - 0.2, PH[1] + 0.4) * (1 - seg(t, PH[2] - 0.8, PH[2] - 0.2));
  if (a2 > 0) {
    text(g, "SCAN DESIGN", 54, 138, 20, 700, GRAY, "left", 2.6, a2);
    text(g, `${REAL.filter((p) => scanAt(p.scx) <= t).length} PIECES DETECTED`, AB.x + AB.w - 30, 142, 32, 800, INK, "right", 0, a2);
  }

  // ---- step 03: header + efficiency
  const a3 = seg(t, PH[2], PH[2] + 0.6) * (1 - seg(t, PH[3] - 0.5, PH[3]));
  const placed = (REAL.length * easeOut(seg(t, PH[2], PH[2] + 1.6)) + COPIES.reduce((s, c) => s + easeOut(seg(t, T_COPY + c.order * COPY_GAP, T_COPY + c.order * COPY_GAP + 0.9)), 0)) / SLOTS.length;
  if (a3 > 0) {
    text(g, "EFFICIENCY", 54, 138, 20, 700, GRAY, "left", 2.6, a3);
    g.save(); g.globalAlpha *= a3;
    g.fillStyle = "#dcdcd8"; rrect(g, 210, 120, 330, 20, 10); g.fill();
    g.fillStyle = CY; if (placed > 0.01) { rrect(g, 210, 120, Math.max(20, 330 * 0.79 * placed), 20, 10); g.fill(); }
    g.restore();
    text(g, `${Math.round(79 * placed)}%`, 562, 142, 32, 800, INK, "left", 0, a3);
    text(g, "FABRIC WIDTH", AB.x + AB.w - 30, 138, 20, 700, GRAY, "right", 2.6, a3);
  }

  // ---- the marker (fabric + pieces). In step 04 it shrinks to the left to make room for the report.
  const m = easeInOut(seg(t, PH[3] - 0.9, PH[3] + 1.2)), sc = 1 - 0.34 * m;
  g.save();
  g.translate(FAB.x, FAB.y); g.scale(sc, sc); g.translate(-FAB.x, -FAB.y + (80 * m) / sc);
  const fa = easeOut(seg(t, PH[2] - 0.6, PH[2] + 0.4));
  if (fa > 0) {
    g.save(); g.globalAlpha *= fa;
    g.fillStyle = "#fff"; g.fillRect(FAB.x, FAB.y, FAB.w, FAB.h);
    g.strokeStyle = LINE; g.lineWidth = 1.5; g.strokeRect(FAB.x, FAB.y, FAB.w, FAB.h);
    g.strokeStyle = "#b8b8b3"; g.lineWidth = 1;
    for (let i = 0; i <= 40; i++) { const x = FAB.x + i * (FAB.w / 40); g.beginPath(); g.moveTo(x, FAB.y); g.lineTo(x, FAB.y + (i % 5 === 0 ? 10 : 6)); g.stroke(); }
    g.restore();
  }
  // copies fly out of the scanned pieces into their slots (the quantities from step 01)
  COPIES.forEach((c) => {
    const t0 = T_COPY + c.order * COPY_GAP, k = easeOut(seg(t, t0, t0 + 0.9));
    if (k <= 0) return;
    const s = c.src;
    piece(g, c.kind, lerp(s.sx, c.x, k), lerp(s.sy, c.y, k), lerp(s.s, c.s, k), lerp(s.sr, c.rot, k), { alpha: Math.min(1, k * 2.5) });
  });
  // the real pieces: grouped (01) -> scattered (02) -> packed (03)
  REAL.forEach((p, i) => {
    const t0 = 0.8 + p.size * 1.1 + [0, 0.22, 0.44, 0.62][p.j], reveal = easeOut(seg(t, t0, t0 + 0.5));
    const toScatter = easeInOut(seg(t, PH[1] - 1.2 + i * 0.03, PH[1] + 0.4 + i * 0.03));
    const toSlot = easeInOut(seg(t, PH[2] + i * 0.07, PH[2] + 1.5 + i * 0.07));
    let x = lerp(p.gx, p.sx, toScatter), y = lerp(p.gy, p.sy, toScatter), s = p.s, rot = p.sr * toScatter;
    if (toSlot > 0) { const sl = p.slot; x = lerp(p.sx, sl.x, toSlot); y = lerp(p.sy, sl.y, toSlot); s = lerp(p.s, sl.s, toSlot); rot = lerp(p.sr, sl.rot, toSlot); }
    if (reveal < 1 && t < PH[1]) piece(g, p.kind, x, y, s, rot, { fill: false, stroke: "#b9b9b4", lw: 1.8, dash: [6, 5] });
    if (reveal > 0) piece(g, p.kind, x, y, s * (0.9 + 0.1 * reveal), rot, { alpha: reveal });
  });
  // step 04: cyan cutting outlines
  SLOTS.forEach((sl, i) => {
    const a = easeOut(seg(t, PH[3] + 0.8 + i * 0.045, PH[3] + 1.6 + i * 0.045));
    if (a > 0) piece(g, sl.kind, sl.x, sl.y, sl.s, sl.rot, { fill: false, stroke: CY, lw: 2.4, grow: 1.05, alpha: a });
  });
  g.restore();

  // ---- scan tags + sweep (page space)
  REAL.forEach((p) => {
    const a = easeOut(seg(t, scanAt(p.scx), scanAt(p.scx) + 0.35)) * (1 - seg(t, PH[2] - 0.6, PH[2] - 0.1));
    if (a <= 0) return;
    g.save(); g.globalAlpha *= a;
    g.strokeStyle = CY; g.lineWidth = 2.4; g.setLineDash([8, 6]);
    g.strokeRect(p.sx - 8, p.sy - 8, p.sw + 16, p.sh + 16);
    g.setLineDash([]);
    const label = SIZES[p.size][0], tw = label.length > 1 ? 46 : 34;
    g.fillStyle = CY; rrect(g, p.sx - 8, p.sy - 36, tw, 26, 6); g.fill();
    text(g, label, p.sx - 8 + tw / 2, p.sy - 17, 16, 800, "#06121f", "center");
    g.restore();
  });
  const sx = SCAN_X0 + (SCAN_X1 - SCAN_X0) * easeInOut(seg(t, T_SCAN0, T_SCAN1));
  const la = seg(t, T_SCAN0 - 0.1, T_SCAN0 + 0.2) * (1 - seg(t, T_SCAN1, T_SCAN1 + 0.5));
  if (la > 0) {
    g.save(); g.globalAlpha *= la;
    const gr = g.createLinearGradient(sx - 160, 0, sx, 0);
    gr.addColorStop(0, "rgba(34,184,240,0)"); gr.addColorStop(1, "rgba(34,184,240,.35)");
    g.fillStyle = gr; g.fillRect(sx - 160, AB.y + 8, 160, AB.h - 16);
    g.fillStyle = CY; g.fillRect(sx - 2, AB.y + 8, 4, AB.h - 16);
    g.restore();
  }

  // ---- step 04: report panel + exported files
  const a4 = seg(t, PH[3] - 0.2, PH[3] + 0.8);
  if (a4 > 0) {
    const px = 850 + 40 * (1 - easeOut(a4));
    text(g, "MARKER · SIZE M", 54, 138, 20, 700, GRAY, "left", 2.6, a4);
    g.save(); g.globalAlpha *= a4; g.fillStyle = "#202426"; rrect(g, px, 120, 386, 440, 14); g.fill(); g.restore();
    text(g, "MARKER REPORT", px + 26, 164, 18, 800, "#cfd3d3", "left", 2.4, a4);
    REPORT.forEach(([size, v], i) => {
      const t0 = PH[3] + 1.6 + i * 0.35, a = easeOut(seg(t, t0, t0 + 0.4)), y = 190 + i * 50;
      if (a <= 0) return;
      g.save(); g.globalAlpha *= a;
      text(g, size, px + 26, y + 26, 22, 800, "#fff", "left");
      g.fillStyle = "#3a4043"; rrect(g, px + 86, y + 12, 160, 12, 6); g.fill();
      g.fillStyle = CY; rrect(g, px + 86, y + 12, Math.max(12, 160 * (v / 100) * easeOut(seg(t, t0 + 0.1, t0 + 0.9))), 12, 6); g.fill();
      text(g, `${v}%`, px + 360, y + 26, 21, 700, "#fff", "right");
      g.restore();
    });
    ["AI", "AI", "AI", "AI", "CSV"].forEach((label, i) => {
      const t0 = PH[3] + 4.0 + i * 0.3, a = easeOut(seg(t, t0, t0 + 0.5)), csv = label === "CSV";
      if (a <= 0) return;
      const x = px + 26 + i * 70, y = 466 - 14 * (1 - a);
      g.save(); g.globalAlpha *= a;
      g.fillStyle = csv ? PAPER : INK; g.strokeStyle = csv ? INK : "#6b7174"; g.lineWidth = 1.4;
      rrect(g, x, y, 58, 72, 7); g.fill(); g.stroke();
      text(g, label, x + 29, y + 44, 17, 800, csv ? INK : "#fff", "center");
      g.fillStyle = CY; g.beginPath(); g.arc(x + 50, y + 64, 11, 0, 7); g.fill();
      g.strokeStyle = "#fff"; g.lineWidth = 2.6; g.lineCap = "round"; g.beginPath(); g.moveTo(x + 44, y + 64); g.lineTo(x + 48, y + 68); g.lineTo(x + 56, y + 59); g.stroke();
      g.restore();
    });
  }
}

function Stage({ onPhase }) {
  const ref = useRef(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const g = cv.getContext("2d");
    let raf = 0, visible = false, last = -1;
    const start = performance.now();
    const fit = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1), cw = cv.clientWidth || W;
      cv.width = Math.round(cw * dpr); cv.height = Math.round((cw * H / W) * dpr);
    };
    const frame = (now) => {
      raf = 0;
      if (!visible) return;
      const t = (((now - start) / 1000) % RUN) * (L / RUN), k = cv.width / W;
      g.setTransform(k, 0, 0, k, 0, 0);
      g.clearRect(0, 0, W, H);
      g.fillStyle = "#101416"; g.fillRect(0, 0, W, H);
      g.save();
      g.globalAlpha = seg(t, 0, 0.35) * (1 - seg(t, L - 0.5, L));
      draw(g, t);
      g.restore();
      const p = phaseOf(t); if (p !== last) { last = p; onPhase(p); }
      raf = requestAnimationFrame(frame);
    };
    const go = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
    fit();
    const ro = new ResizeObserver(() => { fit(); go(); });
    ro.observe(cv);
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) go(); }, { rootMargin: "120px" });
    io.observe(cv);
    return () => { ro.disconnect(); io.disconnect(); cancelAnimationFrame(raf); };
  }, [onPhase]);
  return <canvas ref={ref} className="nf-stage" role="img" aria-label="Animation of the Nova Nesting flow: pieces are loaded by size, scanned, nested on the fabric width and exported with a marker report." />;
}

const CSS = `
.nf{width:min(1240px,calc(100% - 64px));margin:0 auto;padding:56px 0 30px}
.nf-frame{border:1px solid #2a2f31;border-radius:22px;background:#121516;padding:14px;overflow:hidden}
.nf-stage{display:block;width:100%;aspect-ratio:${W}/${H};height:auto;border-radius:14px;background:#101416}
.nf-legend{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;margin:14px 0 4px;padding:0 4px 6px;list-style:none}
.nf-legend li{border:1px solid #262b2d;border-radius:14px;padding:14px 16px;background:#14181a;transition:border-color .3s,background .3s}
.nf-legend li[data-on="true"]{border-color:#1d6f93;background:#0f1d27}
.nf-chip{display:inline-block;padding:4px 10px;border:1px solid #1d6f93;border-radius:999px;font-size:12px;font-weight:800;letter-spacing:1.4px;color:#5fd0ff;background:#0d2230}
.nf-legend h3{margin:10px 0 6px;font-size:17px;line-height:1.2;letter-spacing:-.3px;color:#f2f2ef}
.nf-legend p{margin:0;font-size:13px;line-height:1.55;color:#a3abae}
.nf-note{margin:14px 4px 0;font-size:12px;color:#8a9294}
@media(max-width:900px){.nf{width:calc(100% - 32px)}.nf-legend{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:520px){.nf-legend{grid-template-columns:1fr}}
`;

export default function NestingFlow() {
  const [phase, setPhase] = useState(0);
  return (
    <section className="nf" aria-label="Nova Nesting flow: pattern and sizes, scan, nest, export">
      <style>{CSS}</style>
      <h2 style={{margin:"0 4px 14px",fontSize:"1.35rem",lineHeight:1.2,color:"#f2f2ef"}}>Four steps in marker making</h2><div className="nf-frame">
        <Stage onPhase={setPhase} />
        <ol className="nf-legend">
          {STEPS.map(([num, title, copy], i) => (
            <li key={num} data-on={i === phase}>
              <span className="nf-chip">STEP {num}</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </li>
          ))}
        </ol>
      </div>
      <p className="nf-note">Illustration of the workflow shown in the video. Sizes, quantities and efficiency are sample figures.</p>
    </section>
  );
}
