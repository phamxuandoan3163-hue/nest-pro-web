import NavLinks from "../../nav-links";
import HeroVideo from "../../hero-video";
import JsonLd from "../../json-ld";
import data from "../styles.json";
import SignupForm from "../../signup-form";

// Vietnamese version of the NOVA Trame page. Content mirrors the English page (/trame-preview);
// checkout stays on the English page, where Paddle is loaded.
const SITE = "https://www.ainovanesting.pro";
const ZIP = "/trame/NOVA-NESTING-TRAME-SET_UP.zip";

export const metadata = {
  title: "NOVA Trame: plugin tách trame in DTF cho Photoshop",
  description: "180 kiểu trame cho in DTF áo đen và áo trắng trong Photoshop. LPI tự tính theo khổ in, xem trước trực tiếp, lớp lót trắng. Dùng thử miễn phí 7 ngày.",
  alternates: { canonical: "/trame-preview/vi", languages: { en: "/trame-preview", vi: "/trame-preview/vi", "x-default": "/trame-preview" } },
  openGraph: {
    title: "NOVA Trame: plugin tách trame in DTF cho Photoshop",
    description: "180 kiểu trame cho in DTF áo đen và áo trắng, LPI theo khổ in, xem trước trực tiếp.",
    type: "website", url: "/trame-preview/vi", locale: "vi_VN",
    images: [{ url: "/media/og-home.png", width: 1200, height: 630, alt: "NOVA Trame, plugin tách trame DTF cho Photoshop" }]
  }
};

const FEATURES = [
  ["180 kiểu trame", "Chấm, nét, hình, hoa văn, grunge, vintage và màu, mỗi kiểu có biểu tượng và mô tả riêng."],
  ["LPI theo khổ in", "Tần số trame tính theo cạnh dài nhất của tài liệu, nên chấm hợp với khổ bạn in."],
  ["Áo đen và áo trắng", "Hai chế độ riêng cho in DTF trên áo đen và áo trắng, mỗi chế độ có cách xử lý mực phù hợp."],
  ["Lớp lót trắng", "Tự tạo lớp trắng với độ co (choke) chỉnh được, để màu vẫn tươi trên vải tối."],
  ["Xem trước trực tiếp", "Bảng xem trước riêng cập nhật kết quả khi bạn chỉnh thông số."],
  ["Layer sẵn sàng in", "Kết quả mở ở tài liệu mới, có layer nền xem trước để tắt trước khi xuất file."]
];
const STEPS = [
  "Mở thiết kế trong Photoshop và chọn màu áo: đen hoặc trắng.",
  "Chọn một kiểu trame trong thư viện. LPI tự đặt theo khổ in.",
  "Chỉnh thông số và xem trước cho đến khi kết quả ưng ý.",
  "Bấm áp dụng trame, rồi xuất PNG trong suốt cho phần mềm RIP."
];
const PLANS = [
  { name: "Dùng thử", price: "$0", period: "trong 7 ngày", text: "Thử NOVA Trame với 21 kiểu trame cơ bản trên chính thiết kế của bạn.", features: ["21 kiểu trame", "Trame chấm và hạt cổ điển", "7 ngày dùng thử", "Xem trước trực tiếp"], trial: true },
  { name: "Tháng", price: "$5", period: "mỗi tháng", billing: "Thuê bao — tự gia hạn mỗi tháng với giá 5 US$/tháng cộng thuế (nếu có) cho đến khi hủy. Hủy bất cứ lúc nào; bạn vẫn dùng đến hết kỳ đã trả.", text: "96 kiểu cho một đợt sản xuất hoặc tháng nhiều đơn.", features: ["96 kiểu trame", "Thêm streetwear, chấm đặc biệt, nét", "Tính tiền theo tháng, hủy bất cứ lúc nào", "LPI theo khổ in", "Cập nhật phiên bản mới"] },
  { name: "Năm", price: "$50", period: "mỗi năm", billing: "Thuê bao — tự gia hạn mỗi năm với giá 50 US$/năm cộng thuế (nếu có) cho đến khi hủy. Hủy bất cứ lúc nào; bạn vẫn dùng đến hết kỳ đã trả.", text: "128 kiểu cho công việc hằng ngày, rẻ hơn trả theo tháng.", features: ["128 kiểu trame", "Thêm hiệu ứng áo thun xu hướng", "Tính tiền theo năm, hủy bất cứ lúc nào", "LPI theo khổ in", "Cập nhật phiên bản mới"] },
  { name: "Năm Pro", price: "$60", period: "mỗi năm", billing: "Thuê bao — tự gia hạn mỗi năm với giá 60 US$/năm cộng thuế (nếu có) cho đến khi hủy. Hủy bất cứ lúc nào; bạn vẫn dùng đến hết kỳ đã trả.", text: "Đủ 180 kiểu cho sản xuất đòi hỏi cao.", features: ["180 kiểu trame", "Thêm vintage, hiệu ứng cũ, màu CMYK / spot", "Mọi thứ của gói Năm", "Cập nhật phiên bản mới"], pro: true }
];
const FAQ = [
  ["NOVA Trame chạy trên Photoshop bản nào?", "Photoshop CC 2015 trở lên, trên Windows và macOS, cài không cần Creative Cloud."],
  ["Dùng thử có cần thanh toán không?", "Không. Bản dùng thử 7 ngày bắt đầu ngay trong plugin, không cần nhập thẻ."],
  ["Mua xong nhận key thế nào?", "Key bản quyền được gửi qua email sau khi thanh toán. Dán key vào panel NOVA Trame trong Photoshop để kích hoạt."],
  ["Thanh toán bằng gì?", "Thanh toán qua Paddle bằng thẻ quốc tế. Giá tính bằng USD, chưa gồm VAT; thuế được tính theo quốc gia của bạn và hiện ở bước thanh toán trước khi trả tiền."],
  ["Gói trả phí có tự gia hạn không?", "Có. Gói Tháng tự gia hạn mỗi tháng, gói Năm và Năm Pro tự gia hạn mỗi năm, cùng mức giá, cho đến khi bạn hủy."],
  ["Hủy gia hạn thế nào?", "Bấm link quản lý thuê bao trong email biên nhận của Paddle, hoặc email support@ainovanesting.pro. Bạn vẫn dùng được đến hết kỳ đã trả tiền."]
];

const SCHEMA = { "@context": "https://schema.org", "@graph": [
  { "@type": "SoftwareApplication", name: "NOVA Trame", applicationCategory: "DesignApplication", operatingSystem: "Windows, macOS", inLanguage: "vi", url: SITE + "/trame-preview/vi",
    description: metadata.description, publisher: { "@id": SITE + "/#org" },
    offers: [{ "@type": "Offer", price: "5", priceCurrency: "USD" }, { "@type": "Offer", price: "50", priceCurrency: "USD" }, { "@type": "Offer", price: "60", priceCurrency: "USD" }] },
  { "@type": "FAQPage", mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }
] };

export default function TrameVi() {
  return <main className="tool-page trame-page" lang="vi"><JsonLd data={SCHEMA}/>
    <header className="nav-wrap"><nav className="nav shell"><a href="/" className="brand brand-mark-link" aria-label="Trang chủ Nova Nesting"><img src="/media/nova-nesting-logo-200.webp" className="brand-mark-img" alt="Logo Nova Nesting" width={120} height={100}/></a><NavLinks/></nav></header>
    <div className="tool-breadcrumb shell"><a href="/">Trang chủ</a><span>/</span><a href="/trame-preview" hrefLang="en">NOVA Trame (English)</a><span>/</span><span>Tiếng Việt</span></div>

    <section className="tool-hero shell">
      <div className="tool-hero-copy">
        <span className="status-label status-label-active"><i/> ĐANG BÁN</span>
        <p className="eyebrow">PLUGIN PHOTOSHOP · TRAME DTF</p>
        <h1>NOVA Trame<span className="h1-sub">Plugin tách trame in DTF cho Photoshop</span></h1>
        <p className="tool-intro">Thư viện kiểu trame làm riêng cho in DTF trên áo đen và áo trắng.</p>
        <p className="tool-description">Chọn trong {data.styles.length} kiểu trame, LPI tự tính theo khổ in, xem trước trực tiếp rồi mới áp dụng.</p>
        <div className="tool-hero-actions"><a className="button dark" href={ZIP} download>Tải về và dùng thử miễn phí</a><a className="button outline" href="#bang-gia">Từ $5/tháng — Xem bảng giá</a></div>
      </div>
      <div className="tool-preview tool-video-preview trame-video"><div className="tool-video-frame"><HeroVideo poster="/trame/nova-trame-video-poster.webp" src="/trame/nova-trame-video.mp4" label="Video giới thiệu NOVA Trame"/></div></div>
    </section>

    <SignupForm product="trame" lang="vi"/>

    <section className="tool-features shell">
      <div className="tool-section-head"><p className="eyebrow">TÍNH NĂNG</p><h2>Làm cho những chiếc áo bạn in mỗi ngày.</h2><p>Mọi phần của plugin xoay quanh bản in DTF trên vải tối và vải sáng.</p></div>
      <div className="tool-feature-grid">{FEATURES.map(([t, d], i) => <article key={t} className="tool-feature-card"><span>{String(i + 1).padStart(2, "0")}</span><h3>{t}</h3><p>{d}</p></article>)}</div>
    </section>

    <section className="tool-workflow"><div className="shell">
      <div className="tool-section-head"><p className="eyebrow">CÁCH DÙNG</p><h2>Từ thiết kế đến file in.</h2><p>Bốn bước từ mở file đến xuất file cho RIP.</p></div>
      <div className="tool-steps">{STEPS.map((s, i) => <div key={s}><b>{String(i + 1).padStart(2, "0")}</b><p>{s}</p></div>)}</div>
      <aside className="tool-workflow-note"><strong>Trước khi xuất file</strong><p>Tắt layer nền xem trước. Layer đó chỉ để bạn thấy màu áo khi làm việc.</p></aside>
    </div></section>

    <section id="bang-gia" className="trame-pricing shell">
      <div className="tool-section-head"><p className="eyebrow">BẢNG GIÁ</p><h2>Giá NOVA Trame.</h2><p>Giá tính bằng USD, chưa gồm VAT. Gói trả phí là thuê bao tự gia hạn cho đến khi bạn hủy. Thanh toán qua Paddle trên trang tiếng Anh.</p></div>
      <div className="trame-plans">{PLANS.map(p => <article key={p.name} className={"trame-plan" + (p.pro ? " trame-plan-pro" : "")}>
        {p.pro && <span className="trame-badge">NÊN CHỌN</span>}
        <h3>{p.name}</h3>
        <p className="trame-price"><b>{p.price}</b><span>{p.period}</span></p>
        {p.billing && <p className="trame-billing">{p.billing}</p>}
        <p className="trame-plan-text">{p.text}</p>
        <ul>{p.features.map(f => <li key={f}>✓ {f}</li>)}</ul>
        {p.trial ? <a className="trame-cta" href={ZIP} download>Dùng thử miễn phí</a> : <a className="trame-cta" href="/trame-preview#pricing">Mua gói {p.name}</a>}
      </article>)}</div>
      <ul className="trame-terms">
        <li><b>Thanh toán:</b> qua Paddle. Key bản quyền được gửi qua email ngay sau khi thanh toán.</li>
        <li><b>Gia hạn:</b> gói Tháng tự gia hạn mỗi tháng, gói Năm / Năm Pro tự gia hạn mỗi năm, cùng mức giá, cho đến khi bạn hủy. Hủy bằng link trong email biên nhận Paddle hoặc email <a href="mailto:support@ainovanesting.pro">support@ainovanesting.pro</a>; bạn vẫn dùng đến hết kỳ đã trả.</li>
        <li><b>Thuế:</b> giá chưa gồm VAT và thuế địa phương. Thuế được tính theo quốc gia của bạn và hiện ở bước thanh toán trước khi trả tiền.</li>
        <li><b>Dùng thử:</b> 7 ngày, bắt đầu ngay trong plugin, không cần thẻ và không cần email.</li>
      </ul>
      <p className="trame-note"><a href="/policies#license">Điều khoản thuê bao (tiếng Anh)</a> · <a href="/policies#refunds">Hoàn tiền</a> · <a href="/support">Hỗ trợ</a></p>
    </section>

    <section className="tool-resources shell">
      <div className="tool-section-head"><p className="eyebrow">HỎI ĐÁP</p><h2>Câu hỏi thường gặp.</h2></div>
      {FAQ.map(([q, a]) => <div key={q} className="article-section"><div><h3>{q}</h3><p>{a}</p></div></div>)}
    </section>

    <section className="shell tool-resources"><h2>Hướng dẫn</h2><ul>
      <li><a href="/guides/tach-trame-dtf-ao-den-photoshop">Tách trame DTF áo đen bằng Photoshop</a></li>
      <li><a href="/trame-preview/install" hrefLang="en">Cài NOVA Trame (tiếng Anh)</a></li>
      <li><a href="/trame-preview/guide" hrefLang="en">Hướng dẫn dùng NOVA Trame (tiếng Anh)</a></li>
      <li><a href="/trame-preview/styles" hrefLang="en">Danh sách 180 kiểu trame</a></li>
    </ul></section>

    <footer className="footer shell"><a href="/">Nova Nesting</a><nav className="footer-legal" aria-label="Chân trang"><a href="/trame-preview" hrefLang="en">English</a><a href="/faq">FAQ</a><a href="/policies#privacy">Quyền riêng tư</a><a href="/policies#refunds">Hoàn tiền</a><a href="/support">Hỗ trợ</a></nav><a href="/guides">Hướng dẫn</a></footer>

    <style>{`
      .trame-video video{width:100%;height:100%;display:block;object-fit:contain;background:#000}
      .trame-pricing{margin:40px auto 0;padding-bottom:40px}
      .trame-plans{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-top:24px}
      .trame-plan{position:relative;border:1px solid rgba(128,128,128,.3);border-radius:18px;padding:24px;display:flex;flex-direction:column;background:#15191a;color:#f0efeb}
      .trame-plan-pro{border-color:#8fd4a8;background:linear-gradient(160deg,#1d2a24,#15191a)}
      .trame-plan h3{font-size:1.6rem;margin:6px 0 10px}
      .trame-price{display:flex;align-items:baseline;gap:8px;margin:6px 0 12px}
      .trame-price b{font-size:2.6rem;line-height:1;color:#b9ecd0}
      .trame-price span{opacity:.7;font-size:.9rem}
      .trame-plan-text{opacity:.75;font-size:.92rem;line-height:1.5;min-height:66px}
      .trame-plan ul{list-style:none;padding:0;margin:14px 0 20px;display:grid;gap:8px;flex:1;font-size:.9rem}
      .trame-cta{display:inline-flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;border:1px solid #8fd4a8;color:#cdeace;border-radius:999px;padding:12px;font-weight:600;text-decoration:none}
      .trame-cta:hover{background:#8fd4a8;color:#0d1f16}
      .trame-plan-pro .trame-cta{background:#b9ecd0;color:#0d1f16;border-color:#b9ecd0}
      .trame-badge{position:absolute;top:18px;right:18px;background:#b9ecd0;color:#0d1f16;border-radius:999px;padding:4px 10px;font-size:.7rem;font-weight:700}
      .trame-note{opacity:.6;font-size:.85rem;margin-top:20px}
      .trame-note a,.trame-terms a{text-decoration:underline;text-underline-offset:3px}
      .trame-billing{font-size:.82rem;color:#b9ecd0;opacity:.85;margin:-4px 0 10px}
      .trame-terms{list-style:none;padding:0;margin:24px 0 0;display:grid;gap:8px;font-size:.88rem;opacity:.8;line-height:1.5}
    `}</style>
  </main>;
}
