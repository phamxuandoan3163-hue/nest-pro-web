"use client";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";

// Small screens hide the header links (see globals.css), so this adds a menu button on every page.
const LINKS = [
  ["Nova Nesting", "/tools/nest-pro"],
  ["NOVA Trame", "/trame-preview"],
  ["Features", "/#features"],
  ["Resources", "/#resources"],
  ["Guides", "/guides"],
  ["FAQ", "/faq"],
  ["Changelog", "/changelog"],
  ["Support", "/support"]
];

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <div className="mm">
      <button type="button" className="mm-btn" aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
      {open && (
        <nav className="mm-panel" aria-label="Main menu" onClick={() => setOpen(false)}>
          {LINKS.map(([label, href]) => <a key={href} href={href}>{label}</a>)}
          <a className="mm-cta" href="/tools/nest-pro#plans">Free trial</a>
        </nav>
      )}
    </div>
  );
}
