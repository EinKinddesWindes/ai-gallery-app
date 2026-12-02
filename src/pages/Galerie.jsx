import { useEffect, useRef, useState } from "react";

// Die Originaldateien bleiben unverändert unter public/gallery/adilia/.
const BASE = import.meta.env.BASE_URL;
const files = [
  "adilia1.webp", "Adilia_2.webp", "Adilia_3.webp", "Adilia_4.webp",
  "Adilia_5.webp", "Adilia_6.webp", "Adilia_7.webp", "Adilia_8.webp",
  "Adilia_9.webp", "Adilia_10-2.webp", "Adilia_13-2.webp", "Adilia_14.webp",
  "Adilia_15.webp", "Adilia16.webp", "Adilia_17.webp", "Adilia_18.webp",
  "Adilia_19.webp", "Adilia_20.webp", "Adilia_21.webp", "Adilia_22.webp",
  "Adilia_23.webp", "Adilia_24.webp", "Adilia25-2.webp", "Adilia_26-2.webp",
];

// Kurze, beschreibende Bildtexte – keine Dateinamen und keine erfundenen Werktitel.
const descriptions = [
  "Sternschnuppe über einer stillen Landschaft", "Schafe und ein einzelnes dunkles Schaf",
  "Eine Schäferin bei ihrer Herde", "Begegnung auf einem Blumenweg",
  "Eine Herde am Waldrand", "Ein Schaf im Regen",
  "Schafe springen über einen Zaun", "Ein Schaf hält einen leuchtenden Stern",
  "Ein dunkler Wald", "Fuchs, Huhn und Küken",
  "Tiere unter einem Baum mit geschwungenen Ästen", "Fuchs und Schaf auf einem Hügel",
  "Ein Fuchs und ein Schaf begegnen sich", "Vögel und Kreise am Himmel",
  "Unterwegs mit einem gelben Fahrzeug", "Ein Blick auf einen grünen Wald",
  "Füchse zwischen Bäumen", "Fuchs und Schaf im Wald",
  "Zwei Freunde am Waldrand", "Ein Schaf im Sternenwald",
  "Fuchs und Schaf neben einem Baum", "Fuchs und Schaf auf dem Waldweg",
  "Eine Begegnung in Grautönen", "Schafe vor einem Haus und unter einem Baum",
];

const art = files.map((file, index) => ({
  id: index + 1,
  src: `${BASE}gallery/adilia/${file}`,
  label: `Werk ${String(index + 1).padStart(2, "0")}`,
  description: descriptions[index],
}));

const roomCards = [
  { title: "Adilia", sub: "24 Illustrationen", available: true, image: art[0].src },
  { title: "Ein Kind des Windes", sub: "In Vorbereitung" },
  { title: "Knödel Prinzessin", sub: "In Vorbereitung" },
  { title: "Wenn ein Stern fällt", sub: "In Vorbereitung" },
];

const SECTIONS = Math.ceil(art.length / 4);

export default function Galerie() {
  const [entered, setEntered] = useState(false);
  const [section, setSection] = useState(0);
  const [mobileIndex, setMobileIndex] = useState(0);
  const [active, setActive] = useState(null);
  const [zoom, setZoom] = useState(1);
  const touchX = useRef(null);
  const focusBefore = useRef(null);

  const group = art.slice(section * 4, section * 4 + 4);

  function openArt(index) {
    focusBefore.current = document.activeElement;
    setActive(index);
    setZoom(1);
  }
  function closeArt() {
    setActive(null);
    setZoom(1);
    requestAnimationFrame(() => focusBefore.current?.focus?.());
  }
  function moveLightbox(delta) {
    setActive((current) => current == null ? null : (current + delta + art.length) % art.length);
    setZoom(1);
  }
  function changeSection(delta) {
    setSection((old) => Math.min(SECTIONS - 1, Math.max(0, old + delta)));
  }
  function changeMobile(delta) {
    setMobileIndex((old) => Math.min(art.length - 1, Math.max(0, old + delta)));
  }

  useEffect(() => {
    if (active == null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e) {
      if (e.key === "Escape") closeArt();
      if (e.key === "ArrowLeft") moveLightbox(-1);
      if (e.key === "ArrowRight") moveLightbox(1);
    }
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [active]);
  

  const Frame = ({ work, className = "" }) => (
    <button
      type="button"
      className={`c3-frame ${className}`}
      onClick={() => openArt(work.id - 1)}
      aria-label={`${work.label}: ${work.description} vergrößern`}
      title="Bild vergrößern"
    >
      <span className="c3-mat"><img src={work.src} alt={work.description} loading={work.id < 5 ? "eager" : "lazy"} decoding="async" /></span>
      <span className="c3-plaque">{work.label}</span>
    </button>
  );

  return (
    <main className="c3-museum">
      <style>{styles}</style>
      <div className="c3-shell">
        <p className="c3-eyebrow">CLARA KANG · VIRTUELLE GALERIE</p>
        <h1>Bilderwelten</h1>
        {!entered ? (
          <>
            <p className="c3-lead">Vier Bücher, vier Bilderwelten. Entdecken Sie meine Bilderbuchillustrationen in virtuellen Ausstellungsräumen.</p>
            <div className="c3-room-grid">
              {roomCards.map((r, i) => (
                <article className={`c3-room-tile ${!r.available ? "c3-unavailable" : ""}`} key={r.title}>
                  <div className="c3-tile-cover">{r.image ? <img src={r.image} alt="Adilia – Illustration" /> : <span aria-hidden="true">✦</span>}</div>
                  <div className="c3-tile-copy">
                    <p className="c3-eyebrow">RAUM {String(i + 1).padStart(2, "0")}</p>
                    <h2>{r.title}</h2><p>{r.sub}</p>
                    {r.available
                      ? <button className="c3-link" type="button" onClick={() => {setEntered(true);setSection(0);setMobileIndex(0);window.scrollTo({top:0,behavior:"smooth"});}}>Ausstellung betreten →</button>
                      : <span className="c3-soon">In Vorbereitung</span>}
                  </div>
                </article>
              ))}
            </div>
          </>
        ) : (
          <>
            <button type="button" className="c3-link c3-back" onClick={() => {setEntered(false);window.scrollTo({top:0,behavior:"smooth"});}}>← Alle Ausstellungsräume</button>
            <div className="c3-heading"><div><p className="c3-eyebrow">RAUM 01 · BILDERBUCHILLUSTRATIONEN</p><h2>Adilia</h2></div><span>24 Werke</span></div>
            <p className="c3-lead">Erkunden Sie die Bildwelt von Adilia. Wählen Sie ein gerahmtes Bild, um es groß zu betrachten.</p>

            <div className="c3-desktop-room">
              <div className="c3-room-label"><span className="c3-sparkle">✦</span> AUSSTELLUNG ADILIA <span className="c3-sparkle">✦</span></div>
              <div className="c3-perspective-stage" aria-label={`Ausstellungsbereich ${section + 1} von ${SECTIONS}`}>
                <div className="c3-ceiling" aria-hidden="true" />
                <div className="c3-back-wall">
                  <div className="c3-back-art">{group[0] && <Frame work={group[0]} />}{group[1] && <Frame work={group[1]} />}</div>
                </div>
                <div className="c3-side-wall c3-left-wall">{group[2] && <Frame work={group[2]} />}</div>
                <div className="c3-side-wall c3-right-wall">{group[3] && <Frame work={group[3]} />}</div>
                <div className="c3-floor" aria-hidden="true" />
                <div className="c3-floor-shine" aria-hidden="true" />
              </div>
              <p className="c3-instruction">Klicken Sie auf ein Bild, um es zu vergrößern. Wechseln Sie mit den Pfeilen zum nächsten Wandabschnitt.</p>
              <div className="c3-navigation">
                <button type="button" onClick={() => changeSection(-1)} disabled={section===0}>← Vorheriger Bereich</button>
                <span>BEREICH {String(section + 1).padStart(2, "0")} / {String(SECTIONS).padStart(2, "0")}</span>
                <button type="button" onClick={() => changeSection(1)} disabled={section===SECTIONS-1}>Nächster Bereich →</button>
              </div>
            </div>

            <div className="c3-mobile-room">
              <p className="c3-eyebrow">AUSSTELLUNG ADILIA · {mobileIndex + 1} / {art.length}</p>
              <div className="c3-mobile-wall"><Frame work={art[mobileIndex]} /></div>
              <p className="c3-mobile-description">{art[mobileIndex].description}</p>
              <div className="c3-navigation c3-mobile-nav">
                <button type="button" onClick={() => changeMobile(-1)} disabled={mobileIndex===0}>← Zurück</button>
                <span>{mobileIndex + 1} / {art.length}</span>
                <button type="button" onClick={() => changeMobile(1)} disabled={mobileIndex===art.length-1}>Weiter →</button>
              </div>
            </div>

            <div className="c3-end"><span aria-hidden="true">✦</span><p>Mehr über das Bilderbuch erfahren</p><a href="https://amzn.eu/d/0g9argRH" target="_blank" rel="noopener noreferrer">Adilia bei Amazon ansehen ↗</a></div>
          </>
        )}
      </div>
      {active != null && (
        <div className="c3-lightbox" role="dialog" aria-modal="true" aria-label={`Bildansicht ${active+1} von ${art.length}`} onClick={closeArt}>
          <div className="c3-lightbox-header" onClick={(e)=>e.stopPropagation()}><span>ADILIA · {active+1} / {art.length}</span><button type="button" onClick={closeArt}>Schließen ✕</button></div>
          <div className="c3-lightbox-stage" onClick={(e)=>e.stopPropagation()} onTouchStart={(e)=>{touchX.current=e.changedTouches[0].screenX;}} onTouchEnd={(e)=>{if(touchX.current==null || zoom!==1)return;const d=e.changedTouches[0].screenX-touchX.current;if(Math.abs(d)>55)moveLightbox(d<0?1:-1);touchX.current=null;}}>
            <button type="button" aria-label="Vorheriges Bild" className="c3-arrow" onClick={()=>moveLightbox(-1)}>‹</button>
            <div className="c3-lightbox-image"><img src={art[active].src} alt={art[active].description} style={{transform:`scale(${zoom})`}} draggable="false" /></div>
            <button type="button" aria-label="Nächstes Bild" className="c3-arrow" onClick={()=>moveLightbox(1)}>›</button>
          </div>
          <div className="c3-lightbox-footer" onClick={(e)=>e.stopPropagation()}>
            <span>{art[active].label}</span>
            <div className="c3-zoom"><button type="button" disabled={zoom<=1} onClick={()=>setZoom(z=>Math.max(1,+(z-.5).toFixed(1)))}>−</button><span>{Math.round(zoom*100)}%</span><button type="button" disabled={zoom>=3} onClick={()=>setZoom(z=>Math.min(3,+(z+.5).toFixed(1)))}>+</button></div>
          </div>
        </div>
      )}
    </main>
  );
}

const styles = `
.c3-museum {background:#f7f5ef;color:#294a3d;min-height:75vh;padding:35px 0 90px;font-family:Georgia,serif}
.c3-museum * {box-sizing:border-box}
 .c3-shell {max-width:1320px;margin:0 auto;padding:0 6%}
.c3-eyebrow {font:11px/1.6 Arial,sans-serif;letter-spacing:2.2px;color:#877963;margin:0 0 9px}
.c3-museum h1 {font-size:clamp(30px,4vw,46px);font-weight:400;margin:0 0 18px}
.c3-lead {font:15px/1.85 Arial,sans-serif;max-width:790px;color:#666a60;margin:0 0 28px}
.c3-room-grid {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;margin-top:30px}
.c3-room-tile {min-width:0;background:#f0ede4;border:1px solid #dfd9c9;overflow:hidden}
.c3-tile-cover {height:225px;background:#dfe3d9;display:grid;place-items:center;overflow:hidden;color:#a6a996;font-size:52px}
.c3-tile-cover img {height:100%;width:100%;object-fit:cover}
.c3-tile-copy {padding:24px}
.c3-tile-copy h2 {font-size:27px;font-weight:400;margin:0 0 6px}
.c3-tile-copy>p:not(.c3-eyebrow){font:14px Arial,sans-serif;color:#72756e}
.c3-unavailable{opacity:.64}
.c3-link {border:0!important;background:transparent!important;color:#294a3d!important;padding:8px 0!important;font:14px Arial,sans-serif;cursor:pointer;text-decoration:underline;text-underline-offset:5px}
.c3-link:hover{color:#527a63!important}
.c3-soon {font:13px Arial,sans-serif;color:#74746c}
.c3-back {margin-bottom:20px}
.c3-heading {display:flex;align-items:end;justify-content:space-between;margin-bottom:12px;gap:12px}
.c3-heading h2{font-size:clamp(32px,5vw,50px);font-weight:400;margin:0}
.c3-heading>span{font:13px Arial,sans-serif;color:#888079;white-space:nowrap}
.c3-desktop-room{margin-top:20px}
.c3-room-label{text-align:center;background:#e9e4d7;color:#87775b;border:1px solid #d5cfbf;border-bottom:0;font:11px/1.6 Arial,sans-serif;letter-spacing:2.3px;padding:13px}
.c3-sparkle{padding:0 18px;color:#a88f60}
/* Ein begehbar wirkender Raum mit Perspektive und Seitenwänden. */
/* Einheitlicher Fluchtpunkt: die vier Flächen treffen sich exakt
   an den Ecken der Rückwand (25/75 % x, 12/77 % y). */
.c3-perspective-stage {
  isolation:isolate;position:relative;width:100%;height:clamp(410px,48vw,625px);
  overflow:hidden;background:#e8e1d3;border:1px solid #d5ccbd;
  box-shadow:0 12px 30px rgba(62,48,30,.12);
}
.c3-ceiling {
  position:absolute;z-index:1;inset:0;
  clip-path:polygon(0 0,100% 0,75% 12%,25% 12%);
  background:linear-gradient(to bottom,#f8f6f0,#e7e2d7);
}
.c3-back-wall {
  position:absolute;z-index:2;left:25%;right:25%;top:12%;bottom:23%;
  display:flex;align-items:center;justify-content:center;
  background:radial-gradient(ellipse at 50% 25%,#fffcf5 0%,#f1ece2 80%,#e8e0d3 100%);
  box-shadow:inset 0 0 22px rgba(119,100,70,.11);
}
.c3-back-art {width:93%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4%;align-items:center}
/* Seitenwände als vollständige Flächen, passend zur Rückwand. */
.c3-side-wall {
  position:absolute;z-index:3;inset:0;
  display:block;
  background:#e5ded2;
}
.c3-left-wall {
  clip-path:polygon(0 0,25% 12%,25% 77%,0 100%);
  background:linear-gradient(90deg,#d9d2c5 0%,#ede8dd 85%,#f0ece3 100%);
}
.c3-right-wall {
  clip-path:polygon(75% 12%,100% 0,100% 100%,75% 77%);
  background:linear-gradient(90deg,#f0ece3,#d8d0c3);
}
/* Parkettboden: derselbe Fluchtpunkt, dezente Holzmaserung statt einer Farbfläche. */
.c3-floor {
  position:absolute;z-index:4;inset:0;
  clip-path:polygon(25% 77%,75% 77%,100% 100%,0 100%);
  background:
    linear-gradient(90deg,transparent 0%,rgba(255,255,255,.09) 24%,transparent 55%,rgba(97,70,43,.08) 80%,transparent),
    repeating-linear-gradient(0deg,transparent 0 19px,rgba(107,83,57,.10) 20px,transparent 21px 42px),
    linear-gradient(to bottom,#d8c6ab,#c3a887);
  box-shadow:inset 0 18px 22px rgba(67,50,33,.12);
  pointer-events:none;
}
.c3-floor-shine {
  position:absolute;z-index:5;inset:0;
  clip-path:polygon(25% 77%,75% 77%,100% 100%,0 100%);
  background:linear-gradient(to bottom,rgba(94,71,44,.12) 76%,transparent 85%,rgba(255,255,255,.12));
  pointer-events:none;
}
/* 그림은 좌우 벽의 좁아지는 부분 안에만 위치하도록 고정. */
.c3-side-wall .c3-frame {
  position:absolute!important;top:31%;width:18%!important;max-width:18%!important;
  margin:0!important;
}
.c3-left-wall>.c3-frame {left:4%;transform:perspective(750px) rotateY(18deg) scale(.93)}
.c3-right-wall>.c3-frame {right:4%;transform:perspective(750px) rotateY(-18deg) scale(.93)}
.c3-museum button.c3-frame{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:0;width:100%;padding:7px;border:6px solid #d1bb90;border-radius:0;background:#f8f6f0!important;color:#4f493e!important;box-shadow:0 0 0 2px #8f7754,0 12px 19px #3a2f2347;cursor:zoom-in;transition:box-shadow .25s,filter .25s}
.c3-museum button.c3-frame:hover,.c3-museum button.c3-frame:focus-visible{background:#f8f6f0!important;border-color:#d1bb90!important;color:#4f493e!important;box-shadow:0 0 0 2px #8f7754,0 19px 28px #3a2f2361;filter:brightness(1.03)}
.c3-frame:focus-visible{outline:2px solid #244c3c;outline-offset:7px}
.c3-mat{display:flex;align-items:center;justify-content:center;width:100%;min-height:100px;padding:7px;background:#fffefa;box-shadow:inset 0 0 0 1px #e8dfd0}
.c3-mat img{display:block;width:100%;height:auto;max-height:215px;object-fit:contain;aspect-ratio:auto}
.c3-plaque{position:absolute;left:50%;bottom:-34px;transform:translateX(-50%);white-space:nowrap;letter-spacing:.7px;background:#efe9dc;border:1px solid #cabc9b;padding:4px 10px;font:10px Arial,sans-serif;color:#70644e}
.c3-side-wall .c3-mat{min-height:70px;padding:5px}
.c3-side-wall .c3-mat img{max-height:160px}
.c3-instruction{text-align:center;color:#81796b;font:12px/1.7 Arial,sans-serif;margin:19px 0 11px}
.c3-navigation{display:flex;align-items:center;justify-content:space-between;gap:10px;max-width:750px;margin:20px auto 0}
.c3-navigation button{border:1px solid #aeb9aa!important;border-radius:0;background:#fdfbf4!important;color:#294a3d!important;font:13px/1.4 Arial,sans-serif;padding:12px 15px;cursor:pointer}
.c3-navigation button:hover{background:#e8eee6!important}
.c3-navigation button:disabled{opacity:.35;cursor:not-allowed}
.c3-navigation span{font:11px Arial,sans-serif;letter-spacing:1.6px;color:#7a7569;text-align:center}
.c3-mobile-room{display:none}
.c3-end{text-align:center;margin:48px auto 0;color:#6b6b61}
.c3-end>span{color:#b4a07c;font-size:28px}
.c3-end p{font:14px Arial,sans-serif}
.c3-end a{font:14px Arial,sans-serif;color:#294a3d}
.c3-lightbox{position:fixed;z-index:9999;inset:0;background:#101b17f8;color:#fff;display:flex;flex-direction:column;font-family:Arial,sans-serif}
.c3-lightbox-header,.c3-lightbox-footer{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px clamp(12px,3vw,34px);min-height:62px}
.c3-lightbox-header{border-bottom:1px solid #ffffff24;font-size:13px;letter-spacing:1px}
.c3-lightbox-footer{border-top:1px solid #ffffff24;font-size:13px}
.c3-lightbox button{background:transparent!important;color:#fff!important;border:1px solid #ffffff44!important;cursor:pointer;padding:9px 13px}
.c3-lightbox button:disabled{opacity:.35;cursor:not-allowed}
.c3-lightbox-stage{flex:1;min-height:0;display:grid;grid-template-columns:58px minmax(0,1fr) 58px}
.c3-arrow{border:0!important;font-size:45px;padding:0!important}
.c3-lightbox-image{height:100%;min-height:0;display:flex;align-items:center;justify-content:center;overflow:auto;touch-action:pan-y}
.c3-lightbox-image img{display:block;max-width:100%;max-height:calc(100dvh - 151px);width:auto;height:auto;object-fit:contain;transition:transform .15s}
.c3-zoom{display:flex;align-items:center;gap:10px}
.c3-zoom span{min-width:41px;text-align:center}
@media(max-width:850px){
 .c3-shell{padding:0 5%}
 .c3-desktop-room{display:none}
 .c3-mobile-room{display:block;margin:24px 0 0}
 .c3-mobile-wall{display:flex;align-items:center;justify-content:center;min-height:320px;padding:44px 25px 67px;border:10px solid #e5dfd1;background:radial-gradient(ellipse at 50% 20%,#fffdf4,#e7e0d0);box-shadow:inset 0 0 24px #9d8b7133,0 13px 0 #c6b79c}
 .c3-museum .c3-mobile-wall .c3-frame{max-width:650px;width:100%;padding:12px;border-width:9px}
 .c3-mobile-wall .c3-mat{min-height:120px;padding:10px}
 .c3-mobile-wall .c3-mat img{max-height:unset}
 .c3-mobile-description{text-align:center;font:13px/1.7 Arial,sans-serif;color:#706c63;margin:32px 0 10px}
 .c3-mobile-nav{margin-top:14px}
 .c3-room-grid{grid-template-columns:1fr}
 .c3-lightbox-stage{grid-template-columns:42px minmax(0,1fr) 42px}
 .c3-arrow{font-size:33px}
}
@media(max-width:450px){.c3-mobile-wall{padding:26px 13px 54px;min-height:260px}.c3-museum .c3-mobile-wall .c3-frame{border-width:7px;padding:7px}.c3-navigation button{padding:10px 9px;font-size:12px}.c3-navigation span{font-size:10px;letter-spacing:.4px}.c3-lightbox-header,.c3-lightbox-footer{min-height:56px}.c3-lightbox-image img{max-height:calc(100dvh - 135px)}}
@media(prefers-reduced-motion:reduce){.c3-frame,.c3-lightbox-image img{transition:none!important}}
`;
