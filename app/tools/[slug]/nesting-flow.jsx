"use client";
// Four large animated vector panels that tell the Nova Nesting tutorial video as a flow:
// 01 pattern + sizes -> 02 scan -> 03 nest on the fabric width -> 04 export marker files + report.
// Pure SVG driven by CSS keyframes (generated below). Every panel loops on its own clock, always plays,
// and pauses while it is off screen. Numbers are sample figures.
import { useEffect, useRef } from "react";

const INK = "#0b0b0b";
const BLUE = "#3aa0ff";
const PAPER = "#f6f6f4";
const W = 1200, H = 340;

const PIECES = {
  front: { d: "M14 0 Q32 24 50 0 L62 5 Q58 28 67 42 L67 86 L-3 86 L-3 42 Q6 28 2 5 Z", x0: -3, y0: 0, w: 70, h: 86, grain: [44, 34, 74] },
  back: { d: "M14 0 Q32 8 50 0 L62 5 Q58 28 67 42 L67 86 L-3 86 L-3 42 Q6 28 2 5 Z", x0: -3, y0: 0, w: 70, h: 86, grain: [44, 22, 76] },
  sleeve: { d: "M0 14 Q19 -8 38 14 L34 52 L4 52 Z", x0: 0, y0: 3, w: 38, h: 49, grain: [27, 18, 46] }
};

// place a piece by its top-left corner at scale s, rotated about its own centre (grow > 1 inflates around the centre)
function place(kind, x, y, s, rot = 0, grow = 1) {
  const p = PIECES[kind];
  const cx = (p.w * s) / 2, cy = (p.h * s) / 2;
  const k = s * grow, offX = (p.w * s * (grow - 1)) / 2, offY = (p.h * s * (grow - 1)) / 2;
  return `translate(${x - offX} ${y - offY}) rotate(${rot} ${cx * grow} ${cy * grow}) scale(${k}) translate(${-p.x0} ${-p.y0})`;
}

function rng(seed) { let a = seed; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---- animation helper: one loop of L seconds, keyframes generated on demand ------------------------------------
function makeAnim(L, tag) {
  const reg = new Map();
  let n = 0;
  const pc = (t) => +((t / L) * 100).toFixed(2);
  const kf = (type, t0, t1) => {
    const key = `${type}|${t0}|${t1}`;
    if (!reg.has(key)) {
      const a = pc(t0), b = pc(t1), name = `nf${tag}${n++}`, R = 95;
      let body;
      if (type === "fade") body = `0%,${a}%{opacity:0}${b}%,94%{opacity:1}${R}%,100%{opacity:0}`;
      else if (type === "pop") body = `0%,${a}%{opacity:0;transform:scale(.3)}${b}%,94%{opacity:1;transform:scale(1)}${R}%,100%{opacity:0;transform:scale(.3)}`;
      else if (type === "draw") body = `0%,${a}%{stroke-dashoffset:1}${b}%,94%{stroke-dashoffset:0}${R}%,100%{stroke-dashoffset:1}`;
      else if (type === "grow") body = `0%,${a}%{transform:scaleX(0)}${b}%,94%{transform:scaleX(1)}${R}%,100%{transform:scaleX(0)}`;
      else if (type === "fly") body = `0%,${a}%{opacity:0;transform:translate(var(--fx),var(--fy)) rotate(var(--fr))}${+(a + 0.8).toFixed(2)}%{opacity:1}${b}%,94%{opacity:1;transform:translate(0,0) rotate(0deg)}${R}%,100%{opacity:0;transform:translate(var(--fx),var(--fy)) rotate(var(--fr))}`;
      else if (type === "sweep") body = `0%,${a}%{opacity:0;transform:translateX(0)}${+(a + 0.4).toFixed(2)}%{opacity:1}${b}%{opacity:1;transform:translateX(var(--sx))}${+(b + 0.8).toFixed(2)}%,100%{opacity:0;transform:translateX(var(--sx))}`;
      else if (type === "win") body = a <= 0 ? `0%,${b}%{opacity:1}${+(b + 0.01).toFixed(2)}%,100%{opacity:0}` : `0%,${a}%{opacity:0}${+(a + 0.01).toFixed(2)}%,${b}%{opacity:1}${+(b + 0.01).toFixed(2)}%,100%{opacity:0}`;
      reg.set(key, { name, css: `@keyframes ${name}{${body}}` });
    }
    return reg.get(key).name;
  };
  const an = (type, t0, t1) => ({ animation: `${kf(type, t0, t1)} ${L}s ${type === "fly" || type === "sweep" ? "ease-in-out" : "ease-out"} infinite` });
  const draw = (t0, t1) => ({ ...an("draw", t0, t1), strokeDasharray: 1, strokeDashoffset: 0 });
  const fly = (t0, t1, fx, fy, fr = 0) => ({ ...an("fly", t0, t1), "--fx": `${fx}px`, "--fy": `${fy}px`, "--fr": `${fr}deg`, transformBox: "fill-box", transformOrigin: "center" });
  const css = () => `@keyframes nfw${tag}{0%{opacity:0}3%,92%{opacity:1}95%,100%{opacity:0}}.nf-w${tag}{animation:nfw${tag} ${L}s ease-in-out infinite}` + [...reg.values()].map((v) => v.css).join("");
  return { L, an, draw, fly, css };
}

// a black pattern piece; with t0 its outline draws in first, then the black fill and numbering appear
function piece(A, { key, kind, x, y, s, rot = 0, num, t0 }) {
  const p = PIECES[kind];
  const animated = t0 !== undefined;
  const tx = p.x0 + p.w / 2 - (kind === "sleeve" ? 7 : 10), ty = p.y0 + p.h * 0.62;
  return (
    <g key={key} transform={place(kind, x, y, s, rot)}>
      {animated ? (
        <>
          <path d={p.d} fill="none" stroke={INK} strokeWidth={1.6 / s} pathLength="1" style={A.draw(t0, t0 + 0.8)} />
          <path d={p.d} fill={INK} style={A.an("fade", t0 + 0.6, t0 + 1.1)} />
        </>
      ) : (
        <path d={p.d} fill={INK} />
      )}
      {num !== undefined && (
        <g style={animated ? A.an("fade", t0 + 1, t0 + 1.4) : undefined}>
          <path d={`M${p.grain[0]} ${p.grain[1]} V${p.grain[2]} M${p.grain[0] - 3} ${p.grain[1] + 4} L${p.grain[0]} ${p.grain[1]} L${p.grain[0] + 3} ${p.grain[1] + 4} M${p.grain[0] - 3} ${p.grain[2] - 4} L${p.grain[0]} ${p.grain[2]} L${p.grain[0] + 3} ${p.grain[2] - 4}`} fill="none" stroke="#fff" strokeWidth={0.9 / s} />
          <text x={tx} y={ty} fill="#fff" fontSize={14 / s} fontWeight="700" textAnchor="middle" transform={`rotate(${-rot} ${tx} ${ty - 4 / s})`}>{num}</text>
        </g>
      )}
    </g>
  );
}

const SIZES = [["S", 10], ["M", 25], ["L", 35], ["XL", 20], ["2XL", 10]];

// ---- 01 pattern + sizes ------------------------------------------------------------------------------------------
function ScenePattern() {
  const A = makeAnim(10, "a");
  const scales = [0.8, 0.9, 1.0, 1.1, 1.2];
  const jsx = (
    <>
      <text x="30" y="44" fontSize="22" fontWeight="700" letterSpacing="3" fill="#8a8a86" style={A.an("fade", 0.1, 0.5)}>PATTERN FILE · 5 SIZES</text>
      <text x="1170" y="46" fontSize="30" fontWeight="800" textAnchor="end" fill={INK} style={A.an("fade", 6.2, 6.7)}>TOTAL 100 PCS</text>
      {SIZES.map(([size, qty], i) => {
        const s = scales[i], cx = 120 + i * 240, t0 = 0.5 + i * 1.0;
        const total = 178 * s + 20, x0 = cx - total / 2, base = 252;
        return (
          <g key={size}>
            {piece(A, { key: "f", kind: "front", x: x0, y: base - 86 * s, s, num: "1", t0 })}
            {piece(A, { key: "b", kind: "back", x: x0 + 70 * s + 10, y: base - 86 * s, s, num: "2", t0: t0 + 0.25 })}
            {piece(A, { key: "s1", kind: "sleeve", x: x0 + 140 * s + 20, y: base - 49 * s, s, num: "3", t0: t0 + 0.5 })}
            {piece(A, { key: "s2", kind: "sleeve", x: x0 + 140 * s + 20, y: base - 98 * s - 8, s, num: "4", t0: t0 + 0.7 })}
            <g style={A.an("fade", t0 + 1.3, t0 + 1.7)}>
              <text x={cx} y="296" fontSize="38" fontWeight="800" textAnchor="middle" fill={INK}>{size}</text>
              <text x={cx} y="326" fontSize="24" fontWeight="600" textAnchor="middle" fill="#6a6a66">× {qty}</text>
            </g>
          </g>
        );
      })}
    </>
  );
  return { jsx, css: A.css() };
}

// ---- 02 scan ---------------------------------------------------------------------------------------------------------
function SceneScan() {
  const A = makeAnim(11, "b");
  const kinds = ["front", "back", "sleeve", "front", "sleeve", "back", "sleeve"];
  const r = rng(7);
  const items = [];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 7; i++) {
    const kind = kinds[(i + row * 3) % 7];
    const s = kind === "sleeve" ? 1.15 : 1.0;
    const p = PIECES[kind];
    const cx = 100 + i * 166 + (row ? 40 : 0), cy = row ? 268 : 150;
    items.push({ kind, s, rot: Math.round((r() - 0.5) * 16), x: cx - (p.w * s) / 2, y: cy - (p.h * s) / 2, cx, w: p.w * s, h: p.h * s, size: ["S", "M", "L", "XL", "2XL"][(i * 2 + row) % 5] });
  }
  const LINE0 = 30, LINE1 = 1170, T0 = 1.2, T1 = 8.0;
  const timeAt = (x) => T0 + ((x - LINE0) / (LINE1 - LINE0)) * (T1 - T0);
  const order = [...items].sort((a, b) => timeAt(a.cx) - timeAt(b.cx));
  const jsx = (
    <>
      {items.map((it, i) => <g key={i} transform={place(it.kind, it.x, it.y, it.s, it.rot)}><path d={PIECES[it.kind].d} fill={INK} /></g>)}
      {items.map((it, i) => {
        const t = timeAt(it.cx);
        const bx = it.x - 8, by = it.y - 8, bw = it.w + 16, bh = it.h + 16;
        return (
          <g key={`b${i}`}>
            <rect x={bx} y={by} width={bw} height={bh} fill="none" stroke={BLUE} strokeWidth="2.4" strokeDasharray="9 6" style={A.an("fade", t, t + 0.35)} />
            <g style={{ ...A.an("pop", t + 0.15, t + 0.5), transformBox: "fill-box", transformOrigin: "center" }}>
              <rect x={bx} y={by - 30} width={it.size.length > 1 ? 52 : 38} height="28" rx="5" fill={BLUE} />
              <text x={bx + (it.size.length > 1 ? 26 : 19)} y={by - 10} fontSize="18" fontWeight="800" textAnchor="middle" fill="#06121f">{it.size}</text>
            </g>
          </g>
        );
      })}
      {Array.from({ length: items.length + 1 }, (_, k) => {
        const a = k === 0 ? 0 : timeAt(order[k - 1].cx);
        const b = k === items.length ? 10.3 : timeAt(order[k].cx);
        return <text key={k} x="1170" y="46" fontSize="30" fontWeight="800" textAnchor="end" fill={INK} style={A.an("win", a, b)}>{k} PIECES DETECTED</text>;
      })}
      <text x="30" y="46" fontSize="22" fontWeight="700" letterSpacing="3" fill="#8a8a86">SCAN DESIGN</text>
      <g style={{ ...A.an("sweep", T0, T1), "--sx": `${LINE1 - LINE0}px`, opacity: 0 }}>
        <defs><linearGradient id="nf-trail" x1="1" x2="0"><stop offset="0" stopColor={BLUE} stopOpacity=".34" /><stop offset="1" stopColor={BLUE} stopOpacity="0" /></linearGradient></defs>
        <rect x={LINE0 - 150} y="0" width="150" height={H} fill="url(#nf-trail)" />
        <rect x={LINE0 - 2} y="0" width="4" height={H} fill={BLUE} />
      </g>
    </>
  );
  return { jsx, css: A.css() };
}

// ---- 03 nest on the fabric width ----------------------------------------------------------------------------------------
function SceneNest() {
  const A = makeAnim(12, "c");
  const r = rng(21);
  const list = [];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 17; i++) list.push({ kind: (i + row) % 2 ? "back" : "front", x: 34 + i * 66.5, y: 70 + row * 81, s: 0.9, rot: (i + row) % 2 ? 180 : 0 });
  for (let row = 0; row < 2; row++) for (let i = 0; i < 30; i++) list.push({ kind: "sleeve", x: 34 + i * 37.6, y: 236 + row * 37, s: 0.7, rot: i % 2 ? 180 : 0 });
  const steps = [[1.0, 0], [2.3, 15], [3.6, 31], [4.9, 46], [6.2, 58], [7.5, 69], [8.8, 75], [9.8, 79]];
  const jsx = (
    <>
      <text x="30" y="40" fontSize="20" fontWeight="700" letterSpacing="3" fill="#8a8a86">EFFICIENCY</text>
      <rect x="210" y="22" width="560" height="18" rx="4" fill="#dcdcd8" />
      <rect x="210" y="22" width={560 * 0.79} height="18" rx="4" fill={BLUE} style={{ ...A.an("grow", 1.0, 9.8), transformBox: "fill-box", transformOrigin: "left center" }} />
      {steps.map(([t, v], i) => <text key={v} x="796" y="40" fontSize="30" fontWeight="800" fill={INK} style={A.an("win", i === 0 ? 0 : t, i === steps.length - 1 ? 11.2 : steps[i + 1][0])}>{v}%</text>)}
      <text x="1170" y="40" fontSize="20" fontWeight="700" letterSpacing="3" textAnchor="end" fill="#8a8a86">FABRIC WIDTH</text>
      <rect x="24" y="60" width="1152" height="260" fill="#fff" stroke="#cfcfca" strokeWidth="1.5" />
      {Array.from({ length: 49 }, (_, i) => <path key={i} d={`M${24 + i * 24} 60 v${i % 5 === 0 ? 9 : 5}`} stroke="#b8b8b3" />)}
      {list.map((p, i) => {
        const t0 = 1.0 + i * 0.075;
        const dir = i % 4;
        const fx = Math.round((r() - 0.5) * 520), fy = [-170, 170, -130, 150][dir] - Math.round(r() * 60), fr = Math.round((r() - 0.5) * 220);
        return (
          <g key={i} transform={place(p.kind, p.x, p.y, p.s, p.rot)}>
            <g style={A.fly(t0, t0 + 1.0, fx, fy, fr)}><path d={PIECES[p.kind].d} fill={INK} /></g>
          </g>
        );
      })}
    </>
  );
  return { jsx, css: A.css() };
}

// ---- 04 output ---------------------------------------------------------------------------------------------------------------
function SceneOutput() {
  const A = makeAnim(11, "d");
  const list = [];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 11; i++) list.push(["front", 34 + i * 61, 56 + row * 76, 0.82, (i + row) % 2 ? 180 : 0]);
  for (let row = 0; row < 2; row++) for (let i = 0; i < 17; i++) list.push(["sleeve", 34 + i * 40.2, 212 + row * 40, 0.66, i % 2 ? 180 : 0]);
  const rep = [["S", 78.9], ["M", 76.9], ["L", 81.2], ["XL", 79.4], ["2XL", 77.8]];
  const lane = "M30 52 H730 V132 H30 V210 H730 V250 H30 V290 H730";
  return {
    jsx: (
      <>
        <rect x="24" y="24" width="716" height="292" fill="#fff" stroke="#cfcfca" strokeWidth="1.5" />
        {list.map(([k, x, y, s, r], i) => <g key={i} transform={place(k, x, y, s, r)}><path d={PIECES[k].d} fill={INK} /></g>)}
        {list.map(([k, x, y, s, r], i) => (
          <path key={`o${i}`} d={PIECES[k].d} transform={place(k, x, y, s, r, 1.1)} fill="none" stroke={BLUE} strokeWidth={2 / (s * 1.1)} strokeLinejoin="round" pathLength="1" style={A.draw(0.8 + i * 0.07, 1.8 + i * 0.07)} />
        ))}
        <g style={A.an("fade", 0.8, 1.2)}>
          <circle r="16" fill={BLUE} opacity=".25"><animateMotion dur="5.5s" repeatCount="indefinite" path={lane} /></circle>
          <circle r="6" fill={BLUE}><animateMotion dur="5.5s" repeatCount="indefinite" path={lane} /></circle>
        </g>
        <rect x="756" y="24" width="420" height="292" fill="#202426" />
        <text x="780" y="62" fontSize="22" fontWeight="800" letterSpacing="3" fill="#cfd3d3" style={A.an("fade", 4.6, 5.0)}>MARKER REPORT</text>
        {rep.map(([size, v], i) => {
          const y = 84 + i * 34, t = 5.0 + i * 0.4;
          return (
            <g key={size}>
              <g style={A.an("fade", t, t + 0.3)}>
                <text x="780" y={y + 20} fontSize="22" fontWeight="800" fill="#fff">{size}</text>
                <text x="1152" y={y + 20} fontSize="22" fontWeight="700" textAnchor="end" fill="#fff">{v}%</text>
              </g>
              <rect x="850" y={y + 6} width={(v / 100) * 230} height="14" rx="3" fill={BLUE} style={{ ...A.an("grow", t + 0.1, t + 0.9), transformBox: "fill-box", transformOrigin: "left center" }} />
            </g>
          );
        })}
        {["AI", "AI", "AI", "AI", "CSV"].map((label, i) => {
          const t = 7.6 + i * 0.35, csv = label === "CSV";
          return (
            <g key={i} transform={`translate(${782 + i * 76} 254)`}>
              <g style={A.fly(t, t + 0.6, 0, -30)}>
                <rect width="52" height="56" rx="6" fill={csv ? "#f6f6f4" : INK} stroke={csv ? INK : "#6b7174"} strokeWidth="1.5" />
                <text x="26" y="35" fontSize="17" fontWeight="800" textAnchor="middle" fill={csv ? INK : "#fff"}>{label}</text>
                <g style={{ ...A.an("pop", t + 0.55, t + 0.95), transformBox: "fill-box", transformOrigin: "center" }}>
                  <circle cx="48" cy="52" r="10" fill={BLUE} />
                  <path d="M43 52 l3.5 3.6 l6.2 -7" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </g>
              </g>
            </g>
          );
        })}
      </>
    ),
    css: A.css()
  };
}

const STEPS = [
  ["01", "Load your pattern and sizes", "Open the pattern file in Illustrator and set the quantity for each size from your order sheet.", ScenePattern],
  ["02", "Scan the design", "Nova Nesting detects every pattern piece and design silhouette, then matches them size by size.", SceneScan],
  ["03", "Nest on the fabric width", "Pieces are packed tightly across the fabric width, with the efficiency shown for the marker.", SceneNest],
  ["04", "Export marker files and report", "Get one marker file per size and a CSV report. Laser strokes are optional.", SceneOutput]
];

const BASE_CSS = `
.nf{width:min(1480px,calc(100% - 64px));margin:0 auto;padding:60px 0 30px;display:grid;gap:30px}
.nf-panel{border:1px solid #2a2f31;border-radius:22px;background:#121516;overflow:hidden}
.nf-head{display:flex;align-items:flex-end;justify-content:space-between;gap:30px;padding:26px 30px 22px;background:linear-gradient(110deg,#17202b 0%,#131718 55%)}
.nf-head h3{margin:10px 0 0;font-size:clamp(26px,3vw,38px);line-height:1.08;letter-spacing:-1.2px;color:#f2f2ef}
.nf-chip{display:inline-block;padding:5px 11px;border:1px solid #2b6aa8;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:1.6px;color:#6db8ff;background:#0f2234}
.nf-head p{margin:0;max-width:430px;font-size:14px;line-height:1.65;color:#a3abae}
.nf-stage{display:block;width:calc(100% - 32px);height:auto;margin:0 16px 16px;border-radius:14px;background:${PAPER}}
.nf-note{margin:2px 0 0;font-size:11px;color:#6f777a}
.nf-panel[data-paused="true"] *{animation-play-state:paused!important}
@media(max-width:1100px){.nf{width:min(760px,calc(100% - 32px))}.nf-head{flex-direction:column;align-items:flex-start;gap:12px;padding:20px 20px 16px}.nf-head p{max-width:none}}
`;

export default function NestingFlow() {
  const ref = useRef(null);
  const scenes = STEPS.map(([, , , Scene]) => Scene());
  const css = BASE_CSS + scenes.map((s) => s.css).join("");

  // pause the loops of panels that are scrolled out of view
  useEffect(() => {
    const root = ref.current;
    if (!root || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { e.target.dataset.paused = e.isIntersecting ? "false" : "true"; }), { rootMargin: "160px" });
    root.querySelectorAll(".nf-panel").forEach((p) => io.observe(p));
    return () => io.disconnect();
  }, []);

  return (
    <section className="nf" ref={ref} aria-label="Nova Nesting flow: pattern and sizes, scan, nest, export">
      <style>{css}</style>
      {STEPS.map(([num, title, text], i) => (
        <article className="nf-panel" key={num}>
          <header className="nf-head">
            <div><span className="nf-chip">STEP {num}</span><h3>{title}</h3></div>
            <p>{text}</p>
          </header>
          <svg className="nf-stage" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}. ${text}`} focusable="false">
            <g className={`nf-w${"abcd"[i]}`}>{scenes[i].jsx}</g>
          </svg>
        </article>
      ))}
      <p className="nf-note">Illustration of the workflow shown in the video. Sizes, quantities and efficiency are sample figures.</p>
    </section>
  );
}
