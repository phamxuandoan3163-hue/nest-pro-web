"use client";
import { useEffect, useRef } from "react";

// A looping product video that only downloads where it is worth it. Phones, data-saver mode and
// reduced-motion visitors see the poster and can press play; wide screens start it muted once it
// is on screen. This keeps the 4-6 MB video off the critical path on mobile.
export default function HeroVideo({ src, poster, label, width, height }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const conn = typeof navigator !== "undefined" && navigator.connection;
    const wide = window.matchMedia("(min-width: 900px)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!wide || calm || (conn && conn.saveData)) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      v.muted = true;
      v.loop = true;
      v.play().catch(() => {});
    }, { rootMargin: "200px" });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return <video ref={ref} src={src} poster={poster} width={width} height={height} muted playsInline controls preload="none" aria-label={label} />;
}
