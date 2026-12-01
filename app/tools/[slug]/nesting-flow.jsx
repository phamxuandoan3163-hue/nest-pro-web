// Animated vector storyboard of the Nova Nesting tutorial video: pattern -> order -> scan -> nest -> output.
// Pure SVG + CSS animation (no images, no JS timers). One shared 26 s loop; every scene is drawn in its final
// state by default, so with prefers-reduced-motion the animation is off and the finished picture shows.

const L = 26; // loop length in seconds
const pct = (t) => +((t / L) * 100).toFixed(2);

// ---- pattern piece geometry (local units) -------------------------------------------------------------
const PIECES = {
  front: { d: "M14 0 Q32 24 50 0 L62 5 Q58 28 67 42 L67 86 L-3 86 L-3 42 Q6 28 2 5 Z", x0: -3, y0: 0, w: 70, h: 86, grain: [44, 34, 74] },
  back: { d: "M14 0 Q32 8 50 0 L62 5 Q58 28 67 42 L67 86 L-3 86 L-3 42 Q6 28 2 5 Z", x0: -3, y0: 0, w: 70, h: 86, grain: [44, 22, 76] },
  sleeve: { d: "M0 14 Q19 -8 38 14 L34 52 L4 52 Z", x0: 0, y0: 3, w: 38, h: 49, grain: [27, 18, 46] }
};
const INK = "#0b0b0b";
const BLUE = "#3aa0ff";

// Place a piece by its top-left corner (x, y) at scale s, rotated about its own centre.
function place(kind, x, y, s, rot = 0, grow = 1) {
  const p = PIECES[kind];
  const cx = (p.w * s) / 2, cy = (p.h * s) / 2;
  const k = s * grow, off = (p.w * s * (grow - 1)) / 2, offY = (p.h * s * (grow - 1)) / 2;
  return `translate(${x - off} ${y - offY}) rotate(${rot} ${cx * grow} ${cy * grow}) scale(${k}) translate(${-p.x0} ${-p.y0})`;
}

export default function NestingFlow() {
  // keyframe registry (rebuilt on every render so server and client markup match)
  const reg = new Map();
  let n = 0;
  const kf = (type, t0, t1) => {
    const key = `${type}|${t0}|${t1}`;
    if (!reg.has(key)) {
      const a = pct(t0), b = pct(t1), name = `nf${n++}`;
      const R = 95; // everything resets while the wrapper is invisible
      let body;
      if (type === "fade") body = `0%,${a}%{opacity:0}${b}%,94%{opacity:1}${R}%,100%{opacity:0}`;
      else if (type === "pop") body = `0%,${a}%{opacity:0;transform:scale(.3)}${b}%,94%{opacity:1;transform:scale(1)}${R}%,100%{opacity:0;transform:scale(.3)}`;
      else if (type === "draw") body = `0%,${a}%{stroke-dashoffset:1}${b}%,94%{stroke-dashoffset:0}${R}%,100%{stroke-dashoffset:1}`;
      else if (type === "grow") body = `0%,${a}%{transform:scaleX(0)}${b}%,94%{transform:scaleX(1)}${R}%,100%{transform:scaleX(0)}`;
      else if (type === "fly") body = `0%,${a}%{opacity:0;transform:translate(var(--fx),var(--fy)) rotate(var(--fr))}${+(a + 1.2).toFixed(2)}%{opacity:1}${b}%,94%{opacity:1;transform:translate(0,0) rotate(0deg)}${R}%,100%{opacity:0;transform:translate(var(--fx),var(--fy)) rotate(var(--fr))}`;
      else if (type === "sweep") body = `0%,${a}%{opacity:0;transform:translateX(0)}${+(a + .6).toFixed(2)}%{opacity:1}${b}%{opacity:1;transform:translateX(var(--sx))}${+(b + 1).toFixed(2)}%,100%{opacity:0;transform:translateX(var(--sx))}`;
      reg.set(key, { name, css: `@keyframes ${name}{${body}}` });
    }
    return reg.get(key).name;
  };
  const an = (type, t0, t1) => ({ animation: `${kf(type, t0, t1)} ${L}s ${type === "fly" || type === "sweep" ? "ease-in-out" : "ease-out"} infinite` });
  const draw = (t0, t1) => ({ ...an("draw", t0, t1), strokeDasharray: 1, strokeDashoffset: 0 });
  const fly = (t0, t1, fx, fy, fr = 0) => ({ ...an("fly", t0, t1), "--fx": `${fx}px`, "--fy": `${fy}px`, "--fr": `${fr}deg` });

  // a black pattern piece, optionally with its outline drawing in first, then the black fill
  const Piece = ({ key, kind, x, y, s, rot = 0, num, t0, grainline = true }) => {
    const p = PIECES[kind];
    const t = place(kind, x, y, s, rot);
    return (
      <g key={key} transform={t}>
        {t0 !== undefined ? (
          <>
            <path d={p.d} fill="none" stroke={INK} strokeWidth={1.4 / s} pathLength="1" style={draw(t0, t0 + 0.9)} />
            <path d={p.d} fill={INK} style={an("fade", t0 + 0.7, t0 + 1.3)} />
          </>
        ) : (
          <path d={p.d} fill={INK} />
        )}
        {grainline && num !== undefined && (
          <g style={t0 !== undefined ? an("fade", t0 + 1.2, t0 + 1.6) : undefined}>
            <path d={`M${p.grain[0]} ${p.grain[1]} V${p.grain[2]} M${p.grain[0] - 3} ${p.grain[1] + 4} L${p.grain[0]} ${p.grain[1]} L${p.grain[0] + 3} ${p.grain[1] + 4} M${p.grain[0] - 3} ${p.grain[2] - 4} L${p.grain[0]} ${p.grain[2]} L${p.grain[0] + 3} ${p.grain[2] - 4}`} fill="none" stroke="#fff" strokeWidth={0.9 / s} />
            <text x={p.x0 + p.w / 2 - (kind === "sleeve" ? 7 : 10)} y={p.y0 + p.h * 0.62} fill="#fff" fontSize={13 / s} fontWeight="700" textAnchor="middle" transform={`rotate(${-rot} ${p.x0 + p.w / 2 - (kind === "sleeve" ? 7 : 10)} ${p.y0 + p.h * 0.62 - 4 / s})`}>{num}</text>
          </g>
        )}
      </g>
    );
  };

  const Canvas = ({ children, artboard = true }) => (
    <>
      <rect width="280" height="220" rx="10" fill="#2a2d2f" />
      {artboard && <rect x="14" y="14" width="252" height="192" fill="#f5f5f3" />}
      {children}
    </>
  );

  // ---- 01 pattern ----------------------------------------------------------------------------------------
  const s1 = (
    <Canvas>
      {Piece({ kind: "front", x: 28, y: 34, s: 1.12, num: "1", t0: 0.4 })}
      {Piece({ kind: "back", x: 120, y: 34, s: 1.12, num: "2", t0: 0.9 })}
      {Piece({ kind: "sleeve", x: 214, y: 34, s: 1.12, num: "3", t0: 1.4 })}
      {Piece({ kind: "sleeve", x: 214, y: 100, s: 1.12, num: "4", t0: 1.9 })}
      <g style={an("fade", 2.8, 3.4)}>
        <line x1="28" y1="168" x2="258" y2="168" stroke="#bdbdb8" strokeWidth="1" />
        <path d="M28 164 V172 M258 164 V172" stroke="#bdbdb8" />
        <text x="143" y="188" fontSize="10" fill="#4a4a48" textAnchor="middle" fontWeight="600">PATTERN FILE · 4 PIECES</text>
      </g>
    </Canvas>
  );

  // ---- 02 order ------------------------------------------------------------------------------------------
  const ORDER = [["S", 10], ["M", 25], ["L", 35], ["XL", 20], ["2XL", 10]];
  const s2 = (
    <>
      <rect width="280" height="220" rx="10" fill="#2a2d2f" />
      <g style={an("fade", 4.2, 4.7)}>
        <rect x="14" y="14" width="252" height="192" fill="#f5f5f3" />
        <rect x="14" y="14" width="252" height="26" fill={INK} />
        <g fill="#fff" fontSize="10" fontWeight="700"><text x="26" y="31">SIZE</text><text x="84" y="31">QTY</text><text x="132" y="31">SHARE</text></g>
      </g>
      {ORDER.map(([size, qty], i) => {
        const y = 40 + i * 25, t = 4.8 + i * 0.45;
        return (
          <g key={size}>
            <g style={an("fade", t, t + 0.4)}>
              <line x1="14" x2="266" y1={y + 25} y2={y + 25} stroke="#dcdcd8" />
              <text x="26" y={y + 17} fontSize="11" fontWeight="700" fill={INK}>{size}</text>
              <text x="84" y={y + 17} fontSize="11" fill={INK}>{qty}</text>
              <text x="254" y={y + 17} fontSize="10" fill="#6a6a66" textAnchor="end">{qty}%</text>
            </g>
            <rect x="132" y={y + 8} width={qty * 2.5} height="9" fill={INK} style={{ ...an("grow", t + 0.1, t + 0.8), transformBox: "fill-box", transformOrigin: "left center" }} />
          </g>
        );
      })}
      <g style={an("fade", 7.2, 7.7)}>
        <rect x="14" y="165" width="252" height="41" fill="#e8e8e4" />
        <text x="26" y="190" fontSize="12" fontWeight="800" fill={INK}>TOTAL</text>
        <text x="84" y="190" fontSize="12" fontWeight="800" fill={INK}>100 pcs</text>
        <text x="254" y="190" fontSize="11" fontWeight="700" fill={INK} textAnchor="end">100%</text>
      </g>
    </>
  );

  // ---- 03 scan -------------------------------------------------------------------------------------------
  const BOX = [[24, 36, 70, 86, 9.0], [104, 36, 70, 86, 9.8], [184, 36, 40, 48, 10.5], [184, 92, 40, 48, 10.9]];
  const s3 = (
    <Canvas>
      {Piece({ kind: "front", x: 28, y: 40, s: 0.92 })}
      {Piece({ kind: "back", x: 108, y: 40, s: 0.92 })}
      {Piece({ kind: "sleeve", x: 188, y: 40, s: 0.92 })}
      {Piece({ kind: "sleeve", x: 188, y: 96, s: 0.92 })}
      {BOX.map(([x, y, w, h, t], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill="none" stroke={BLUE} strokeWidth="1.3" strokeDasharray="4 3" style={an("fade", t, t + 0.4)} />
      ))}
      <g style={an("fade", 11.1, 11.5)}>
        <text x="143" y="154" fontSize="9" fontWeight="700" fill="#2a6fb4" textAnchor="middle" letterSpacing="1">4 PIECES DETECTED</text>
      </g>
      {["S", "M", "L", "XL", "2XL"].map((sz, i) => (
        <g key={sz} transform={`translate(${24 + i * 48} 168)`}>
          <rect width="40" height="24" rx="4" fill="none" stroke="#9a9a96" />
          <text x="20" y="16" fontSize="10" fontWeight="700" textAnchor="middle" fill="#4a4a48">{sz}</text>
          {sz === "L" && (
            <g style={an("fade", 11.4, 11.8)}>
              <rect width="40" height="24" rx="4" fill={INK} />
              <text x="20" y="16" fontSize="10" fontWeight="700" textAnchor="middle" fill="#fff">{sz}</text>
            </g>
          )}
        </g>
      ))}
      <g style={{ ...an("sweep", 8.4, 10.8), "--sx": "236px", opacity: 0 }}>
        <defs>
          <linearGradient id="nf-trail" x1="1" x2="0"><stop offset="0" stopColor={BLUE} stopOpacity=".38" /><stop offset="1" stopColor={BLUE} stopOpacity="0" /></linearGradient>
        </defs>
        <rect x="-34" y="14" width="34" height="192" fill="url(#nf-trail)" transform="translate(14 0)" />
        <rect x="12.5" y="14" width="3" height="192" fill={BLUE} />
      </g>
    </Canvas>
  );

  // ---- 04 nest (wide scene: a long marker) -----------------------------------------------------------------
  const W2 = 440;
  const NEST = [];
  const cols = Array.from({ length: 8 }, (_, i) => 18 + i * 49.5);
  cols.forEach((x, i) => NEST.push({ kind: i % 2 ? "back" : "front", x, y: 44, rot: i % 2 ? 180 : 0 }));
  cols.forEach((x, i) => NEST.push({ kind: i % 2 ? "front" : "back", x, y: 100, rot: i % 2 ? 0 : 180 }));
  for (let i = 0; i < 16; i++) NEST.push({ kind: "sleeve", x: 17 + i * 25.2, y: 158, rot: i % 2 ? 180 : 0, sleeve: true });
  const s4 = (
    <>
      <rect width={W2} height="220" rx="10" fill="#2a2d2f" />
      <text x="16" y="27" fontSize="9" fill="#cfd3d3" letterSpacing="1" fontWeight="700">EFFICIENCY</text>
      <rect x="86" y="19" width="250" height="9" rx="2" fill="#3b3f41" />
      <rect x="86" y="19" width="197" height="9" rx="2" fill={BLUE} style={{ ...an("grow", 13.2, 16.4), transformBox: "fill-box", transformOrigin: "left center" }} />
      <text x={W2 - 16} y="28" fontSize="12" fontWeight="800" fill="#fff" textAnchor="end" style={an("fade", 16.2, 16.7)}>79%</text>
      <rect x="14" y="38" width={W2 - 28} height="160" fill="#f5f5f3" />
      {Array.from({ length: 35 }, (_, i) => <path key={i} d={`M${14 + i * 12} 38 v${i % 5 === 0 ? 7 : 4}`} stroke="#9a9a96" />)}
      <text x={W2 - 20} y="207" fontSize="8" fill="#8f9597" textAnchor="end" letterSpacing="1">FABRIC WIDTH</text>
      {NEST.map((pc, i) => {
        const sc = pc.sleeve ? 0.5 : 0.62;
        const t0 = 12.4 + i * 0.1;
        const dir = i % 4;
        const fx = [-170, 170, -100, 130][dir], fy = [-70, -90, 120, 100][dir], fr = [-50, 40, 70, -35][dir];
        return (
          <g key={i} transform={place(pc.kind, pc.x, pc.y, sc, pc.rot)}>
            <g style={{ ...fly(t0, t0 + 1.1, fx, fy, fr), transformBox: "fill-box", transformOrigin: "center" }}>
              <path d={PIECES[pc.kind].d} fill={INK} />
            </g>
          </g>
        );
      })}
    </>
  );

  // ---- 05 output (wide scene) ------------------------------------------------------------------------------
  const OUT = [];
  [24, 76, 128, 180].forEach((x, i) => OUT.push(["front", x, 26, 0.62, 0], ["back", x, 84, 0.62, 180]));
  for (let i = 0; i < 7; i++) { OUT.push(["sleeve", 24 + i * 34, 146, 0.56, i % 2 ? 180 : 0]); OUT.push(["sleeve", 24 + i * 34, 176, 0.56, i % 2 ? 0 : 180]); }
  const files = [[302, 28, "AI"], [352, 28, "AI"], [302, 82, "AI"], [352, 82, "AI"], [327, 136, "CSV"]];
  const s5 = (
    <>
      <rect width={W2} height="220" rx="10" fill="#2a2d2f" />
      <rect x="14" y="14" width="262" height="192" fill="#f5f5f3" />
      {OUT.map(([k, x, y, sc, r], i) => Piece({ key: `p${i}`, kind: k, x, y, s: sc, rot: r }))}
      {OUT.map(([k, x, y, sc, r], i) => (
        <path key={`o${i}`} d={PIECES[k].d} transform={place(k, x, y, sc, r, 1.1)} fill="none" stroke={BLUE} strokeWidth={1.6 / (sc * 1.1)} strokeLinejoin="round" pathLength="1" style={draw(17.3 + i * 0.1, 18.4 + i * 0.1)} />
      ))}
      <rect x="284" y="14" width="142" height="192" fill="#202426" />
      {files.map(([x, y, label], i) => {
        const t = 19.8 + i * 0.35;
        const csv = label === "CSV";
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <g style={{ ...fly(t, t + 0.6, 0, -26), transformBox: "fill-box", transformOrigin: "center" }}>
              <rect width="36" height="46" rx="4" fill={csv ? "#f5f5f3" : INK} stroke={csv ? INK : "#5b6063"} strokeWidth="1.2" />
              <text x="18" y="29" fontSize="11" fontWeight="800" textAnchor="middle" fill={csv ? INK : "#fff"}>{label}</text>
              <g style={an("pop", t + 0.55, t + 0.95)}>
                <circle cx="33" cy="43" r="7" fill={BLUE} />
                <path d="M29.5 43 l2.5 2.6 l4.5 -5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
          </g>
        );
      })}
      <text x="355" y="201" fontSize="8.5" fill="#cfd3d3" textAnchor="middle" fontWeight="600" style={an("fade", 21.6, 22.1)}>MARKER FILES + REPORT</text>
    </>
  );

  const STAGES = [
    ["01", "Pattern", "Pattern pieces ready in Illustrator, one file per garment.", s1, [0, 4]],
    ["02", "Order", "Quantity per size comes straight from your order sheet.", s2, [4, 8]],
    ["03", "Scan", "Scan the design and detect every piece and size.", s3, [8, 12]],
    ["04", "Nest", "Pieces are packed tightly across the fabric width.", s4, [12, 17], true],
    ["05", "Output", "Marker files and a fabric report, with optional laser strokes.", s5, [17, 23], true]
  ];

  const actCss = STAGES.map(([, , , , [a, b]], i) => {
    const pa = pct(a), pb = pct(b);
    const on = "border-color:#3aa0ff;box-shadow:0 0 0 1px #3aa0ff55,0 0 36px #3aa0ff22";
    const off = "border-color:#2a2f31;box-shadow:none";
    const head = pa === 0 ? `0%{${on}}` : `0%,${pa}%{${off}}${+(pa + 0.4).toFixed(2)}%{${on}}`;
    return `@keyframes nfact${i}{${head}${pb}%{${on}}${+(pb + 0.4).toFixed(2)}%,100%{${off}}}`;
  }).join("");
  const numCss = STAGES.map(([, , , , [a, b]], i) => {
    const pa = pct(a), pb = pct(b);
    const on = "background:#3aa0ff;color:#06121f";
    const off = "background:#1d2123;color:#9aa1a3";
    const head = pa === 0 ? `0%{${on}}` : `0%,${pa}%{${off}}${+(pa + 0.4).toFixed(2)}%{${on}}`;
    return `@keyframes nfnum${i}{${head}${pb}%{${on}}${+(pb + 0.4).toFixed(2)}%,100%{${off}}}`;
  }).join("");

  const css = `
.nf{width:min(1480px,calc(100% - 64px));margin:0 auto;padding:60px 0 30px}
.nf-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:26px 22px}.nf-card:nth-child(-n+3){grid-column:span 2}.nf-card:nth-child(n+4){grid-column:span 3}
.nf-card{position:relative;display:flex;flex-direction:column;gap:12px;background:#121516;border:1px solid #2a2f31;border-radius:18px;padding:16px 16px 18px}
.nf-card:not(:last-child):not(:nth-child(3))::after{content:"";position:absolute;right:-17px;top:50%;width:14px;height:14px;margin-top:-7px;border-top:2px solid #5b6366;border-right:2px solid #5b6366;transform:rotate(45deg);opacity:.8}
.nf-head{display:flex;align-items:center;gap:10px}
.nf-num{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;font-size:11px;font-weight:800;letter-spacing:.5px;background:#1d2123;color:#9aa1a3}
.nf-head h3{margin:0;font-size:21px;letter-spacing:-.4px;color:#f2f2ef}
.nf-svg{display:block;width:100%;height:auto;border-radius:10px}
.nf-card p{margin:0;font-size:14px;line-height:1.6;color:#9aa1a3}
.nf-wrap{animation:nfwrap ${L}s ease-in-out infinite}
.nf-bar{height:3px;margin-top:22px;border-radius:2px;background:#202426;overflow:hidden}
.nf-bar i{display:block;height:100%;background:#3aa0ff;transform-origin:left;animation:nfbar ${L}s linear infinite}
.nf-note{margin:12px 0 0;font-size:11px;color:#6f777a}
@keyframes nfwrap{0%{opacity:0}1.5%,92%{opacity:1}95%,100%{opacity:0}}
@keyframes nfbar{0%{transform:scaleX(0)}${pct(23)}%{transform:scaleX(1)}95%,100%{transform:scaleX(1)}}
${STAGES.map((_, i) => `.nf-card:nth-child(${i + 1}){animation:nfact${i} ${L}s linear infinite}.nf-card:nth-child(${i + 1}) .nf-num{animation:nfnum${i} ${L}s linear infinite}`).join("")}
${actCss}${numCss}
${[...reg.values()].map((v) => v.css).join("")}
@media(max-width:1100px){.nf{width:min(640px,calc(100% - 32px));overflow:hidden}.nf-card{min-width:0}.nf-grid{grid-template-columns:minmax(0,1fr);gap:26px}.nf-card:nth-child(n){grid-column:auto}.nf-card:not(:last-child):not(.nf-x)::after{content:"";right:50%;top:auto;bottom:-19px;margin:0 -7px 0 0;transform:rotate(135deg)}}
@media(prefers-reduced-motion:reduce){.nf *{animation:none!important}}
`;

  return (
    <section className="nf" aria-label="Nova Nesting flow, from pattern file to marker output">
      <style>{css}</style>
      <div className="nf-grid" role="img" aria-label="Animated storyboard of the Nova Nesting tutorial: pattern file, order quantities, design scan, nesting on the fabric width, and marker file output.">
        {STAGES.map(([num, title, text, scene, , wide]) => (
          <div className="nf-card" key={num}>
            <div className="nf-head"><span className="nf-num">{num}</span><h3>{title}</h3></div>
            <svg className="nf-svg" viewBox={wide ? "0 0 440 220" : "0 0 280 220"} aria-hidden="true" focusable="false"><g className="nf-wrap">{scene}</g></svg>
            <p>{text}</p>
          </div>
        ))}
      </div>
      <div className="nf-bar" aria-hidden="true"><i /></div>
      <p className="nf-note">Illustration of the workflow shown in the video. Sizes, quantities and efficiency are sample figures.</p>
    </section>
  );
}
