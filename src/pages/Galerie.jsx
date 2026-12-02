import { useEffect, useRef, useState } from "react";

// Die Bilder bleiben im bestehenden Ordner public/gallery/adilia/.
const BASE = import.meta.env.BASE_URL;
const artFiles = [
  "adilia1.webp", "Adilia_2.webp", "Adilia_3.webp", "Adilia_4.webp",
  "Adilia_5.webp", "Adilia_6.webp", "Adilia_7.webp", "Adilia_8.webp",
  "Adilia_9.webp", "Adilia_10-2.webp", "Adilia_13-2.webp", "Adilia_14.webp",
  "Adilia_15.webp", "Adilia16.webp", "Adilia_17.webp", "Adilia_18.webp",
  "Adilia_19.webp", "Adilia_20.webp", "Adilia_21.webp", "Adilia_22.webp",
  "Adilia_23.webp", "Adilia_24.webp", "Adilia25-2.webp", "Adilia_26-2.webp",
];

const artworks = artFiles.map((file, index) => ({
  id: index + 1,
  file,
  url: `${BASE}gallery/adilia/${file}`,
  title: `Adilia · Bild ${String(index + 1).padStart(2, "0")}`,
}));

const rooms = [
  { title: "Adilia", sub: "24 Illustrationen", available: true, image: artworks[0].url },
  { title: "Ein Kind des Windes", sub: "Demnächst", available: false },
  { title: "Knödel Prinzessin", sub: "Demnächst", available: false },
  { title: "Wenn ein Stern fällt", sub: "Demnächst", available: false },
];

export default function Galerie() {
  const [room, setRoom] = useState(false);
  const [active, setActive] = useState(null);
  const [zoom, setZoom] = useState(1);
  const touchStartX = useRef(null);
  const previousFocus = useRef(null);

  function openArt(index) {
    previousFocus.current = document.activeElement;
    setActive(index);
    setZoom(1);
  }
  function closeArt() {
    setActive(null);
    setZoom(1);
    requestAnimationFrame(() => previousFocus.current?.focus?.());
  }
  function move(delta) {
    setActive((current) => current == null ? null : (current + delta + artworks.length) % artworks.length);
    setZoom(1);
  }

  useEffect(() => {
    if (active == null) return;
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key === "Escape") closeArt();
      if (event.key === "ArrowLeft") move(-1);
      if (event.key === "ArrowRight") move(1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [active]);

  return (
    <main className="cg-museum">
      <style>{styles}</style>
      <div className="cg-shell">
        <p className="cg-eyebrow">CLARA KANG · VIRTUELLE KUNSTGALERIE</p>
        <h1 className="cg-page-title">Bilderwelten</h1>
        {!room ? (
          <>
            <p className="cg-lead">Vier Bücher, vier Bilderwelten. Entdecken Sie die Illustrationen meiner Geschichten in eigenen virtuellen Ausstellungsräumen.</p>
            <div className="cg-room-grid">
              {rooms.map((r, i) => (
                <article className={`cg-room ${!r.available ? "cg-upcoming" : ""}`} key={r.title}>
                  <div className="cg-room-media">
                    {r.image ? <img src={r.image} alt="Illustration aus Adilia" loading="lazy"/> : <span aria-hidden="true">✦</span>}
                  </div>
                  <div className="cg-room-copy">
                    <span className="cg-number">RAUM {String(i + 1).padStart(2, "0")}</span>
                    <h2>{r.title}</h2>
                    <p>{r.sub}</p>
                    {r.available
                      ? <button type="button" className="cg-enter" onClick={() => { setRoom(true); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Ausstellung betreten <span aria-hidden="true">→</span></button>
                      : <span className="cg-coming">In Vorbereitung</span>}
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <>
            <button type="button" className="cg-back" onClick={() => { setRoom(false); window.scrollTo({ top: 0, behavior: "smooth" }); }}>← Alle Ausstellungsräume</button>
            <div className="cg-room-head">
