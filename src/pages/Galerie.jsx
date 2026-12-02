import { useEffect, useRef, useState } from "react";

// Virtuelle Galerie — Clara Kang. No extra libraries required.
// Upload all artwork files to public/gallery/adilia/ on GitHub.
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
                    {r.available ? <button className="cg-enter" onClick={() => {setRoom(true); window.scrollTo({top: 0, behavior: "smooth"});}}>Ausstellung betreten <span aria-hidden="true">→</span></button> : <span className="cg-coming">In Vorbereitung</span>}
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <>
            <button type="button" className="cg-back" onClick={() => {setRoom(false); window.scrollTo({top: 0, behavior: "smooth"});}}>← Alle Ausstellungsräume</button>
            <div className="cg-room-head">
              <div><p className="cg-eyebrow">RAUM 01 · ILLUSTRATIONEN</p><h2>Adilia</h2></div>
              <span>{artworks.length} Werke</span>
            </div>
            <p className="cg-lead">Eine Bilderreise durch die Welt von Adilia. Wählen Sie ein Werk, um es in Ruhe und in voller Größe zu betrachten.</p>
            <div className="cg-wall" aria-label="Ausstellung Adilia">
              {artworks.map((work, index) => (
                <figure className="cg-piece" key={work.file}>
                  <button type="button" className="cg-frame" onClick={() => openArt(index)} aria-label={`${work.title} vergrößern`}>
                    <img src={work.url} alt={`${work.title} aus dem Bilderbuch Adilia`} loading={index < 2 ? "eager" : "lazy"} decoding="async" />
                    <span className="cg-zoom-hint">Vergrößern ↗</span>
                  </button>
                  <figcaption><span>{work.title}</span><span>{String(index + 1).padStart(2, "0")} / {artworks.length}</span></figcaption>
                </figure>
              ))}
            </div>
            <div className="cg-footer-link"><p>Mehr über das Bilderbuch erfahren</p><a href="https://amzn.eu/d/0g9argRH" target="_blank" rel="noopener noreferrer">Adilia bei Amazon ansehen ↗</a></div>
          </>
        )}
      </div>
      {active != null && (
        <div className="cg-lightbox" role="dialog" aria-modal="true" aria-label={`Bildansicht ${active + 1} von ${artworks.length}`} onClick={closeArt}>
          <div className="cg-lightbox-top" onClick={(e) => e.stopPropagation()}>
            <span>ADILIA <span className="cg-lightbox-count">{active + 1} / {artworks.length}</span></span>
            <button type="button" onClick={closeArt} aria-label="Bildansicht schließen">Schließen ✕</button>
          </div>
          <div className="cg-lightbox-stage" onClick={(e) => e.stopPropagation()} onTouchStart={(e) => {touchStartX.current = e.changedTouches[0].screenX;}} onTouchEnd={(e) => {if (touchStartX.current == null || zoom !== 1) return; const dx = e.changedTouches[0].screenX - touchStartX.current; if (Math.abs(dx) > 55) move(dx < 0 ? 1 : -1); touchStartX.current = null;}}>
            <button type="button" className="cg-arrow" aria-label="Vorheriges Bild" onClick={() => move(-1)}>‹</button>
            <div className="cg-lightbox-image"><img src={artworks[active].url} alt={artworks[active].title} style={{transform: `scale(${zoom})`}} draggable="false" /></div>
            <button type="button" className="cg-arrow" aria-label="Nächstes Bild" onClick={() => move(1)}>›</button>
          </div>
          <div className="cg-lightbox-bottom" onClick={(e) => e.stopPropagation()}>
            <span>{artworks[active].title}</span>
            <div className="cg-controls"><button type="button" aria-label="Verkleinern" disabled={zoom <= 1} onClick={() => setZoom(z => Math.max(1, +(z - .5).toFixed(1)))}>−</button><span>{Math.round(zoom * 100)}%</span><button type="button" aria-label="Vergrößern" disabled={zoom >= 3} onClick={() => setZoom(z => Math.min(3, +(z + .5).toFixed(1)))}>+</button></div>
          </div>
        </div>
      )}
    </main>
  );
}

const styles = `
.cg-museum{background:#f7f5f0;color:#244b3c;min-height:74vh;font-family:Georgia,serif;padding:35px 0 90px}
.cg-museum *{box-sizing:border-box}
.cg-shell{max-width:1280px;margin:auto;padding:0 9%}
.cg-eyebrow,.cg-number{font:12px/1.7 Arial,sans-serif;letter-spacing:2.4px;color:#827d72}
.cg-eyebrow{margin:0 0 10px}.cg-page-title{font-size:clamp(28px,4vw,42px);font-weight:400;margin:0 0 18px}
.cg-lead{font:16px/1.85 Arial,sans-serif;color:#666;max-width:760px;margin:0 0 36px}
.cg-room-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px;margin-top:28px}
.cg-room{background:#eaece6;min-width:0}.cg-room-media{height:245px;background:#dce1d7;display:flex;align-items:center;justify-content:center;overflow:hidden}
.cg-room-media img{width:100%;height:100%;object-fit:cover}.cg-room-media span{font-size:55px;color:#b1bbaf}.cg-room-copy{padding:25px 26px 30px}.cg-room-copy h2{font-size:clamp(22px,2.4vw,29px);font-weight:400;margin:7px 0 8px;line-height:1.35}.cg-room-copy p{font:14px Arial,sans-serif;color:#777;margin:0 0 22px}.cg-enter,.cg-back{border:0;background:transparent;color:#244b3c;cursor:pointer;font:15px Arial,sans-serif;padding:7px 0;text-decoration:underline;text-underline-offset:5px}.cg-enter span{margin-left:7px}.cg-coming{font:13px Arial,sans-serif;color:#827d72}.cg-upcoming{opacity:.7}
.cg-back{margin-bottom:30px}.cg-room-head{display:flex;justify-content:space-between;align-items:end;gap:15px;margin-bottom:16px}.cg-room-head h2{font-size:clamp(30px,5vw,47px);font-weight:400;margin:0}.cg-room-head>span{font:13px Arial,sans-serif;color:#777;white-space:nowrap}
.cg-wall{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:42px 32px;padding:38px 28px 50px;background:#e8e7df;border-top:1px solid #d5d4cb}
.cg-piece{margin:0;min-width:0}.cg-frame{display:flex;flex-direction:column;justify-content:center;align-items:center;position:relative;width:100%;padding:14px;border:10px solid #f9f8f3;background:#fff;box-shadow:0 12px 24px #332f251b,0 1px 3px #332f2530;cursor:zoom-in;min-height:230px}
.cg-frame img{display:block;width:100%;height:auto;max-height:350px;object-fit:contain;aspect-ratio:auto}.cg-zoom-hint{position:absolute;right:13px;bottom:10px;background:#244b3cdd;color:white;padding:7px 10px;font:12px Arial,sans-serif;opacity:0;transition:opacity .2s}.cg-frame:hover .cg-zoom-hint,.cg-frame:focus-visible .cg-zoom-hint{opacity:1}.cg-piece figcaption{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:13px;color:#635f55;font:12px/1.4 Arial,sans-serif}
.cg-footer-link{text-align:center;padding:45px 0 5px}.cg-footer-link p{font:14px Arial,sans-serif;color:#666}.cg-footer-link a{color:#244b3c;text-underline-offset:4px}
.cg-lightbox{position:fixed;z-index:9999;inset:0;background:rgba(17,26,22,.97);color:#fff;display:flex;flex-direction:column;font-family:Arial,sans-serif}.cg-lightbox-top,.cg-lightbox-bottom{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px clamp(15px,3vw,35px);min-height:64px}.cg-lightbox-top{border-bottom:1px solid #ffffff22}.cg-lightbox-top>span{font-size:13px;letter-spacing:1.5px}.cg-lightbox-count{color:#bbc9bf;margin-left:12px}.cg-lightbox button{background:transparent;color:#fff;border:1px solid #ffffff55;cursor:pointer;padding:9px 13px}.cg-lightbox button:disabled{opacity:.35;cursor:not-allowed}.cg-lightbox-stage{flex:1;min-height:0;display:grid;grid-template-columns:60px minmax(0,1fr) 60px;align-items:center;gap:0}.cg-arrow{border:0!important;font-size:45px;align-self:stretch}.cg-lightbox-image{height:100%;min-height:0;display:flex;align-items:center;justify-content:center;overflow:auto;touch-action:pan-y}.cg-lightbox-image img{display:block;max-width:100%;max-height:calc(100dvh - 155px);width:auto;height:auto;object-fit:contain;transition:transform .15s ease}.cg-lightbox-bottom{border-top:1px solid #ffffff22;font-size:13px}.cg-controls{display:flex;align-items:center;gap:10px}.cg-controls span{font-size:12px;min-width:40px;text-align:center}
@media(max-width:750px){.cg-shell{padding:0 6%}.cg-room-grid{grid-template-columns:minmax(0,1fr);gap:20px}.cg-room-media{height:210px}.cg-wall{grid-template-columns:minmax(0,1fr);gap:33px;padding:22px 14px 35px}.cg-frame{min-height:unset;padding:9px;border-width:7px}.cg-frame img{max-height:unset}.cg-piece figcaption{font-size:12px}.cg-lightbox-stage{grid-template-columns:43px minmax(0,1fr) 43px}.cg-arrow{font-size:32px;padding:0!important}.cg-lightbox-top,.cg-lightbox-bottom{min-height:58px}.cg-lightbox-image img{max-height:calc(100dvh - 145px)}}
@media(prefers-reduced-motion:reduce){.cg-frame *,.cg-lightbox-image img{transition:none!important}}


.cg-museum button.cg-frame:hover,
.cg-museum button.cg-frame:focus-visible {
  background: #ffffff !important;
  border-color: #f9f8f3 !important;
  box-shadow: 0 16px 32px rgba(36, 75, 60, 0.18);
}


.cg-museum .cg-frame {
  transition: box-shadow 0.25s ease;
}


`;
