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

<div><p className="cg-eyebrow">RAUM 01 · ILLUSTRATIONEN</p><h2>Adilia</h2></div>
              <span>{artworks.length} Werke</span>
            </div>
            <p className="cg-lead">Eine Bilderreise durch die Welt von Adilia. Wählen Sie ein Werk, um es in Ruhe und in voller Größe zu betrachten.</p>
            <div className="cg-gallery-entrance" aria-hidden="true">
              <span className="cg-gallery-entrance-line" />
              <span>AUSSTELLUNG · ADILIA</span>
              <span className="cg-gallery-entrance-line" />
            </div>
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
            <div className="cg-gallery-end" aria-hidden="true">✦</div>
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
          <div className="cg-lightbox-stage" onClick={(e) => e.stopPropagation()} onTouchStart={(e) => { touchStartX.current = e.changedTouches[0].screenX; }} onTouchEnd={(e) => { if (touchStartX.current == null || zoom !== 1) return; const dx = e.changedTouches[0].screenX - touchStartX.current; if (Math.abs(dx) > 55) move(dx < 0 ? 1 : -1); touchStartX.current = null; }}>
            <button type="button" className="cg-arrow" aria-label="Vorheriges Bild" onClick={() => move(-1)}>‹</button>
            <div className="cg-lightbox-image"><img src={artworks[active].url} alt={artworks[active].title} style={{ transform: `scale(${zoom})` }} draggable="false" /></div>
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
.cg-museum{background:#f6f3eb;color:#294a3d;min-height:74vh;font-family:Georgia,serif;padding:35px 0 90px}
.cg-museum *{box-sizing:border-box}
.cg-shell{max-width:1280px;margin:auto;padding:0 9%}
.cg-eyebrow,.cg-number{font:11px/1.7 Arial,sans-serif;letter-spacing:2.6px;color:#877e6c}
.cg-eyebrow{margin:0 0 10px}.cg-page-title{font-size:clamp(29px,4vw,43px);font-weight:400;margin:0 0 18px;letter-spacing:-.4px}
.cg-lead{font:15px/1.95 Arial,sans-serif;color:#67685f;max-width:760px;margin:0 0 36px}
.cg-room-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px;margin-top:28px}
.cg-room{background:#ebe9df;min-width:0;border:1px solid #ded9cc;box-shadow:0 11px 26px rgba(49,45,33,.055)}
.cg-room-media{height:245px;background:#dce1d7;display:flex;align-items:center;justify-content:center;overflow:hidden}
.cg-room-media img{width:100%;height:100%;object-fit:cover}.cg-room-media span{font-size:55px;color:#a8b5a5}
.cg-room-copy{padding:25px 26px 30px}.cg-room-copy h2{font-size:clamp(22px,2.4vw,29px);font-weight:400;margin:7px 0 8px;line-height:1.35}.cg-room-copy p{font:14px Arial,sans-serif;color:#777;margin:0 0 22px}
.cg-enter,.cg-back{border:0;background:transparent;color:#294a3d;cursor:pointer;font:14px Arial,sans-serif;padding:7px 0;text-decoration:underline;text-underline-offset:5px}
.cg-enter span{margin-left:7px}.cg-coming{font:13px Arial,sans-serif;color:#827d72}.cg-upcoming{opacity:.72}
.cg-enter:hover,.cg-back:hover{color:#426d59;background:transparent!important}
.cg-back{margin-bottom:30px}.cg-room-head{display:flex;justify-content:space-between;align-items:end;gap:15px;margin-bottom:16px}.cg-room-head h2{font-size:clamp(30px,5vw,47px);font-weight:400;margin:0}.cg-room-head>span{font:13px Arial,sans-serif;color:#777;white-space:nowrap}
/* Ein ruhiger Museumseingang mit feiner Messinglinie */
.cg-gallery-entrance{display:flex;align-items:center;justify-content:center;gap:22px;padding:20px 10px 24px;color:#817457;font:11px/1.5 Arial,sans-serif;letter-spacing:2.4px}
.cg-gallery-entrance-line{height:1px;width:min(17vw,120px);background:#b3a78a}
/* Museumswand: warmer Putz, weiches Oberlicht, Sockelleiste und Parkettkante */
.cg-wall{position:relative;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:65px 48px;padding:62px 52px 83px;background:linear-gradient(to bottom,rgba(255,255,255,.38),transparent 25%),repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0px,rgba(255,255,255,.035) 2px,transparent 2px,transparent 7px),#e6e3d8;border-top:7px solid #f4f0e5;border-bottom:18px solid #c0b49a;box-shadow:inset 0 12px 25px rgba(66,59,45,.035),0 12px 0 #e8dfce,0 22px 0 #d9cdb6}
.cg-piece{margin:0;min-width:0;position:relative;padding:0 2px}
/* Sanfter Schein über jedem Rahmen statt künstlicher harter Spotlight-Kreise */
.cg-piece:before{content:"";position:absolute;z-index:0;pointer-events:none;left:-18%;right:-18%;top:-37px;height:340px;background:radial-gradient(ellipse at 50% 1%,rgba(255,253,237,.78),rgba(255,253,237,.12) 48%,transparent 73%)}
/* Holzrahmen + Passepartout: Querformat bleibt erhalten */
.cg-museum button.cg-frame{isolation:isolate;display:flex;flex-direction:column;justify-content:center;align-items:center;position:relative;width:100%;min-height:220px;padding:16px;border:10px solid #efe9d9;border-radius:0;background:#f8f6ef!important;box-shadow:0 0 0 2px #a28b62,0 0 0 5px #d4c3a1,0 16px 27px rgba(49,43,32,.21),0 4px 7px rgba(49,43,32,.13);cursor:zoom-in;transition:box-shadow .25s ease,transform .25s ease}
.cg-museum button.cg-frame:hover,.cg-museum button.cg-frame:focus-visible{background:#f8f6ef!important;border-color:#efe9d9!important;box-shadow:0 0 0 2px #a28b62,0 0 0 5px #d4c3a1,0 19px 34px rgba(49,43,32,.25),0 4px 8px rgba(49,43,32,.12);transform:translateY(-3px);color:#294a3d!important}
.cg-museum button.cg-frame:focus-visible{outline:2px solid #294a3d;outline-offset:10px}
.cg-frame img{display:block;width:100%;height:auto;max-height:380px;object-fit:contain;aspect-ratio:auto;box-shadow:0 0 0 1px rgba(80,68,49,.09)}
.cg-zoom-hint{position:absolute;right:15px;bottom:13px;background:#294a3de8;color:#fff;padding:7px 10px;font:12px Arial,sans-serif;opacity:0;transition:opacity .2s}
.cg-frame:hover .cg-zoom-hint,.cg-frame:focus-visible .cg-zoom-hint{opacity:1}
/* Messingfarbene Museumsbeschriftung unter jedem Bild */
.cg-piece figcaption{position:relative;display:flex;align-items:center;justify-content:space-between;gap:10px;margin:21px auto 0;padding:12px 15px;max-width:92%;background:#f6f3e9;border-left:3px solid #a68c5c;box-shadow:0 2px 6px rgba(45,40,30,.09);color:#5d5a50;font:12px/1.55 Arial,sans-serif}
.cg-piece figcaption span:last-child{white-space:nowrap;color:#90846d;font-size:11px}
.cg-gallery-end{text-align:center;color:#b29c70;font-size:26px;padding:44px 0 2px}
.cg-footer-link{text-align:center;padding:12px 0 5px}.cg-footer-link p{font:14px Arial,sans-serif;color:#666}.cg-footer-link a{color:#294a3d;text-underline-offset:4px}
/* Die bestehende Vergrößerung und Navigation bleiben unverändert */
.cg-lightbox{position:fixed;z-index:9999;inset:0;background:rgba(17,26,22,.97);color:#fff;display:flex;flex-direction:column;font-family:Arial,sans-serif}
.cg-lightbox-top,.cg-lightbox-bottom{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px clamp(15px,3vw,35px);min-height:64px}
.cg-lightbox-top{border-bottom:1px solid #ffffff22}.cg-lightbox-top>span{font-size:13px;letter-spacing:1.5px}.cg-lightbox-count{color:#bbc9bf;margin-left:12px}
.cg-lightbox button{background:transparent!important;color:#fff!important;border:1px solid #ffffff55;cursor:pointer;padding:9px 13px}.cg-lightbox button:disabled{opacity:.35;cursor:not-allowed}
.cg-lightbox-stage{flex:1;min-height:0;display:grid;grid-template-columns:60px minmax(0,1fr) 60px;align-items:center;gap:0}.cg-arrow{border:0!important;font-size:45px;align-self:stretch}
.cg-lightbox-image{height:100%;min-height:0;display:flex;align-items:center;justify-content:center;overflow:auto;touch-action:pan-y}.cg-lightbox-image img{display:block;max-width:100%;max-height:calc(100dvh - 155px);width:auto;height:auto;object-fit:contain;transition:transform .15s ease}
.cg-lightbox-bottom{border-top:1px solid #ffffff22;font-size:13px}.cg-controls{display:flex;align-items:center;gap:10px}.cg-controls span{font-size:12px;min-width:40px;text-align:center}
@media(max-width:750px){
 .cg-shell{padding:0 6%}.cg-room-grid{grid-template-columns:minmax(0,1fr);gap:20px}.cg-room-media{height:210px}
 .cg-gallery-entrance{gap:9px;letter-spacing:1.5px;font-size:10px}.cg-gallery-entrance-line{width:12vw}
 .cg-wall{grid-template-columns:minmax(0,1fr);gap:42px;padding:38px 23px 57px;border-bottom-width:13px}
 .cg-piece:before{left:-10%;right:-10%}.cg-museum button.cg-frame{min-height:unset;padding:11px;border-width:7px}
 .cg-frame img{max-height:unset}.cg-piece figcaption{font-size:12px;max-width:97%;margin-top:19px;padding:9px 11px}
 .cg-lightbox-stage{grid-template-columns:43px minmax(0,1fr) 43px}.cg-arrow{font-size:32px;padding:0!important}
 .cg-lightbox-top,.cg-lightbox-bottom{min-height:58px}.cg-lightbox-image img{max-height:calc(100dvh - 145px)}
}
@media(max-width:380px){.cg-wall{padding-left:12px;padding-right:12px}.cg-piece figcaption{font-size:11px}}
@media(prefers-reduced-motion:reduce){.cg-museum button.cg-frame,.cg-frame *,.cg-lightbox-image img{transition:none!important}}
`;
