import { useEffect, useState } from "react";
import AdiliaExhibition from "./AdiliaExhibition";
import ClaraEntranceDoors from "./ClaraEntranceDoors";
import KnoedelExhibition from "./KnoedelExhibition";
import WindExhibition from "./WindExhibition";
import SternExhibition from "./SternExhibition";


// Diese zwei Bilder sind schon im GitHub-Projekt vorhanden.
const BASE = import.meta.env.BASE_URL;
const EXTERIOR = `${BASE}gallery/entrance/exterior.webp`;
const LOBBY = `${BASE}gallery/entrance/lobby.webp`;

const ROOMS = [
  { id: "adilia", title: "Adilia", short: "24 Illustrationen", available: true },
  { id: "wind", title: "Das Kind des Windes", short: "29 Illustrationen", available: true },
  { id: "stern", title: "Wenn ein Stern fällt", short: "42 Illustrationen", available: true },
  { id: "knoedel", title: "Knödelprinzessin", short: "23 Illustrationen", available: true },
];

export default function Galerie() {
  // exterior -> opening -> ready -> entering -> lobby -> roomOpening -> adilia
  const [view, setView] = useState("exterior");
  const [chosenRoom, setChosenRoom] = useState(0);
  const [notice, setNotice] = useState("");

  // Bilder im Hintergrund vorladen: verhindert ein weißes Bild während des Übergangs.
  useEffect(() => {
    [EXTERIOR, LOBBY].forEach((src) => {
      const image = new Image();
      image.src = src;
    });
  }, []);

  useEffect(() => {
    const next = {
      opening: ["entering", 1400],
      entering: ["lobby", 1800],
      roomOpening: [ROOMS[chosenRoom].id, 850],
    }[view];
    if (!next) return;
    const timer = window.setTimeout(() => setView(next[0]), next[1]);
    return () => window.clearTimeout(timer);
  }, [view, chosenRoom]);

  function go(next) {
    setNotice("");
    setView(next);
  }

  function selectRoom(index) {
    setChosenRoom(index);
    setNotice("");
  }

  function enterRoom(index) {
    selectRoom(index);
    const room = ROOMS[index];
    if (room.available) {
      setView("roomOpening");
    } else {
      setNotice(`${room.title}: Dieser Ausstellungsraum wird vorbereitet.`);
    }
  }

  function navigate(direction) {
    if (view === "exterior") go("opening");
    else if (view === "opening") return;
    else if (view === "ready") {
      if (direction === "back") go("exterior");
      else go("entering");
    } else if (view === "lobby") {
      if (direction === "left") selectRoom((chosenRoom + ROOMS.length - 1) % ROOMS.length);
      if (direction === "right") selectRoom((chosenRoom + 1) % ROOMS.length);
      if (direction === "forward") enterRoom(chosenRoom);
      if (direction === "back") go("exterior");
    }
  }

  useEffect(() => {
    function onKey(e) {
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
      if (view === "adilia" || view === "knoedel" || view === "wind" || view === "roomOpening") return;
      const direction = {
        ArrowUp: "forward", ArrowDown: "back", ArrowLeft: "left", ArrowRight: "right",
      }[e.key];
      if (!direction) return;
      e.preventDefault();
      navigate(direction);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view, chosenRoom]);

  if (view === "adilia") {
    return <AdiliaExhibition onBack={() => go("lobby")} />;
  }
  if (view === "knoedel") {
    return <KnoedelExhibition onBack={() => go("lobby")} />;
  }
  if (view === "wind") {
    return <WindExhibition onBack={() => go("lobby")} />;
  }
  if (view === "stern") {
    return <SternExhibition onBack={() => go("lobby")} />;
  }
  
  const isOutside = ["exterior", "opening", "ready", "entering"].includes(view);
  const isMoving = ["opening", "entering", "roomOpening"].includes(view);

  return (
    <main className="clara-portal-v2">
      <style>{styles}</style>
      <section className="clara-portal-v2-inner" aria-label="Claras virtuelle Kunstgalerie">
        <div className={`clara-stage ${view}`}>
          {isOutside ? (
            <>
              <img src={EXTERIOR} className="clara-stage-photo" alt="Claras ART GALLERY mit geschlossenem Glaseingang" draggable="false" />
              {/* Die zweite Szene erscheint beim Hineingehen weich hinter dem Eingang. */}
             
             <ClaraEntranceDoors view={view} />
              {view === "exterior" && (
                <button className="clara-entry-hit" type="button" onClick={() => go("opening")} aria-label="Galerietüren öffnen" title="Tür öffnen">
                  <span>Tür öffnen</span>
                </button>
              )}
              {view === "ready" && (
                <button className="clara-enter-button" type="button" onClick={() => go("entering")}>In die Galerie gehen <span aria-hidden="true">↑</span></button>
              )}
              {view === "opening" && <div className="clara-transition-label" role="status">Die Türen öffnen sich …</div>}
              {view === "entering" && <div className="clara-transition-label" role="status">Willkommen in Claras ART GALLERY</div>}
            </>
          ) : (
            <>
              <img src={LOBBY} className="clara-stage-photo" alt="Galerie-Lobby mit vier Ausstellungstüren" draggable="false" />
              {ROOMS.map((room, index) => (
                <button
                  key={room.id}
                  type="button"
                  className={`clara-room-hotspot clara-room-hotspot-${index + 1} ${chosenRoom === index ? "selected" : ""}`}
                  onClick={() => enterRoom(index)}
                  aria-label={`${room.title} – ${room.available ? "Ausstellung betreten" : "In Vorbereitung"}`}
                  title={room.title}
                  disabled={view === "roomOpening"}
                ><span>{room.available ? "Eintreten ↑" : "In Vorbereitung"}</span></button>
              ))}
              {view === "roomOpening" && <div className="clara-room-fade"><span>{ROOMS[chosenRoom].title} · Ausstellung betreten</span></div>}
            </>
          )}

          {/* Dieselben Bewegungsrichtungen wie im Adilia-Raum. */}
          {!isMoving && <nav className="clara-move-control" aria-label="Navigation durch die Galerie">
            {isOutside ? (
              <>
                {view === "exterior" && <button type="button" onClick={() => navigate("forward")} aria-label="Tür öffnen">↑<small>Öffnen</small></button>}
                {view === "ready" && <>
                  <button type="button" onClick={() => navigate("back")} aria-label="Tür schließen und zurück">↓<small>Zurück</small></button>
                  <button type="button" onClick={() => navigate("forward")} aria-label="In die Galerie gehen">↑<small>Gehen</small></button>
                </>}
              </>
            ) : (
              <>
                <button type="button" onClick={() => navigate("left")} aria-label="Vorherige Tür">←</button>
                <button type="button" onClick={() => navigate("forward")} aria-label="Ausgewählten Raum betreten">↑</button>
                <button type="button" onClick={() => navigate("right")} aria-label="Nächste Tür">→</button>
                <button type="button" onClick={() => navigate("back")} aria-label="Zurück zum Haupteingang">↓</button>
              </>
            )}
          </nav>}
        </div>

        {view === "lobby" && <div className="clara-lobby-info">
          <button type="button" className="clara-back-v2" onClick={() => go("exterior")}>← Zurück zum Eingang</button>
          <div className="clara-room-choice" aria-label="Ausstellungsraum wählen">
            {ROOMS.map((room, index) => (
              <button
                type="button" key={room.id}
                className={index === chosenRoom ? "active" : ""}
                onClick={() => enterRoom(index)}
              >
                <strong>{room.title}</strong>
                <small>{room.short}</small>
              </button>
            ))}
          </div>
        </div>}
        {notice && <p className="clara-notice-v2" role="status">{notice}</p>}
        <p className="clara-hint-v2">
          {view === "exterior" ? "Klicken Sie auf die Eingangstür oder drücken Sie ↑." :
            view === "ready" ? "Die Türen sind offen. Jetzt können Sie hineingehen." :
            view === "lobby" ? "← → Raum wählen · ↑ Eintreten · ↓ Zum Eingang zurück" :
            view === "roomOpening" ? "Die Ausstellung wird geöffnet …" : ""}
        </p>
      </section>
    </main>
  );
}

const styles = `
.clara-portal-v2{background:#f8f6f0;color:#214d3b;min-height:70vh;padding:14px 0 42px;font-family:Georgia,serif}
.clara-portal-v2 *{box-sizing:border-box}
.clara-portal-v2-inner{max-width:1480px;padding:0 clamp(12px,3vw,42px);margin:0 auto}
.clara-stage{width:min(100%,calc((100dvh - 180px)*1.7778));max-width:100%;aspect-ratio:16/9;position:relative;margin:0 auto;border-radius:17px;overflow:hidden;border:1px solid #d5d9cd;background:#e7e9dc;box-shadow:0 12px 38px #213c2c26;isolation:isolate}
.clara-stage-photo{position:absolute;width:100%;height:100%;inset:0;object-fit:fill;display:block;user-select:none;pointer-events:none;transition:transform 1.15s ease,filter 1.15s ease}
.clara-stage.entering .clara-stage-photo:first-child{transform:scale(1.42)}
.clara-entering-lobby{opacity:0;animation:clara-lobby-appear 1.25s ease both}
@keyframes clara-lobby-appear{0%,30%{opacity:0;transform:scale(1.14)}100%{opacity:1;transform:scale(1)}}
.clara-glass-doors{position:absolute;left:45.7%;top:46.5%;width:26.3%;height:35.4%;perspective:650px;display:flex;pointer-events:none}
.clara-glass-door{height:100%;width:50%;border:2px solid #b88e44;background:linear-gradient(112deg,#ffffff22,#eee9c427 45%,#fff5cd23);box-shadow:inset 0 0 14px #fff3bd44;transition:transform 1.35s cubic-bezier(.15,.78,.28,1)}
.clara-door-left{transform-origin:0 50%;border-right:4px solid #c99f59}.clara-door-right{transform-origin:100% 50%;border-left:4px solid #c99f59}

.clara-stage.opening .clara-door-left,
.clara-stage.ready .clara-door-left,
.clara-stage.entering .clara-door-left {
  transform: perspective(650px) rotateY(-77deg);
}

.clara-stage.opening .clara-door-right,
.clara-stage.ready .clara-door-right,
.clara-stage.entering .clara-door-right {
  transform: perspective(650px) rotateY(77deg);
}

.clara-stage.entering .clara-glass-doors {
  opacity: 1;
}


.clara-entry-hit{
  position:absolute;
  left:43.7%;
  top:44%;
  width:29%;
  height:41%;
  background:transparent;
  border:0;
  cursor:pointer;
  display:flex;
  align-items:end;
  justify-content:center;
  padding-bottom:12px;
  transition:background .2s;
  z-index:10;
}

.clara-entry-hit:hover,.clara-entry-hit:focus-visible{background:#fffad118;outline:2px solid #f6e5ad;outline-offset:-2px}
.clara-entry-hit span,.clara-enter-button{font:600 clamp(12px,1.3vw,16px)/1.2 Arial,sans-serif;background:#254e3fe8;color:#fff4d8;border:1px solid #e8cb87;border-radius:36px;padding:10px 20px;box-shadow:0 5px 25px #0f251f77;white-space:nowrap}
.clara-enter-button{position:absolute;left:50%;top:74%;transform:translateX(-50%);cursor:pointer;z-index:5}
.clara-enter-button:hover,.clara-enter-button:focus-visible{background:#3d6c53}
.clara-transition-label{position:absolute;left:50%;bottom:13%;transform:translateX(-50%);background:#fff9efd9;padding:12px 19px;border-radius:30px;font:14px Arial,sans-serif;color:#31513d;white-space:nowrap;box-shadow:0 4px 20px #0002}
.clara-move-control{position:absolute;right:13px;bottom:13px;display:flex;gap:6px;z-index:7}
.clara-move-control button{min-width:42px;min-height:42px;display:flex;flex-direction:column;align-items:center;justify-content:center;border:1px solid #d2b778;border-radius:10px;background:#fff9eede;color:#214b3a;font:600 19px Arial,sans-serif;cursor:pointer;box-shadow:0 3px 12px #0002}
.clara-move-control button:hover,.clara-move-control button:focus-visible{background:#ecf0e2;outline:2px solid #c6a86a}
.clara-move-control small{font-size:10px;font-weight:400}
.clara-room-hotspot{position:absolute;top:44%;height:32%;border:2px solid transparent;border-radius:14px;background:transparent;cursor:pointer;display:flex;align-items:flex-end;justify-content:center;padding-bottom:8px;transition:border-color .2s,background .2s}
.clara-room-hotspot-1{left:12%;width:16%}.clara-room-hotspot-2{left:34%;width:15%}.clara-room-hotspot-3{left:58%;width:14%}.clara-room-hotspot-4{left:79%;width:15%}
.clara-room-hotspot:hover,.clara-room-hotspot:focus-visible,.clara-room-hotspot.selected{border-color:#e5c783;background:#fffae91e;outline:none}
.clara-room-hotspot span{display:none;background:#25523fea;color:#fff8df;border-radius:20px;padding:6px 10px;font:11px Arial,sans-serif;white-space:nowrap}
.clara-room-hotspot:hover span,.clara-room-hotspot:focus-visible span{display:block}
.clara-room-fade{position:absolute;inset:0;z-index:10;background:#f8f4e7;animation:clara-room-enter .85s both;display:flex;align-items:center;justify-content:center}
.clara-room-fade span{font:italic clamp(18px,3vw,30px) Georgia,serif;color:#315b42}
@keyframes clara-room-enter{from{opacity:0}to{opacity:1}}
.clara-lobby-info{max-width:1240px;margin:12px auto 0;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.clara-back-v2{border:1px solid #c8caba;border-radius:30px;background:#fffdf6;color:#214d3b;padding:12px 15px;cursor:pointer;font:12px Arial,sans-serif}
.clara-room-choice{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px;flex:1;min-width:300px}
.clara-room-choice button{border:1px solid #d1d6c5;border-radius:8px;background:#fffdf8;padding:9px 10px;display:flex;flex-direction:column;gap:4px;color:#294a36;text-align:left;cursor:pointer;min-width:0}
.clara-room-choice button.active{border-color:#aa965e;background:#f1f0e4;box-shadow:0 0 0 1px #bbaa78}
.clara-room-choice strong{font:normal clamp(12px,1.3vw,15px) Georgia,serif}
.clara-room-choice small{font:11px Arial,sans-serif;color:#737b72}
.clara-notice-v2{max-width:900px;margin:12px auto;padding:10px 15px;border-left:3px solid #ae9967;background:#f1f0e8;font:13px Arial,sans-serif}
.clara-hint-v2{text-align:center;font:12px Arial,sans-serif;color:#728374;margin:10px 0 0;min-height:16px}
@media(max-width:680px){.clara-portal-v2{padding:9px 0 24px}.clara-portal-v2-inner{padding:0 8px}.clara-stage{width:100%;border-radius:9px}.clara-entry-hit span,.clara-enter-button{font-size:10px;padding:7px 10px}.clara-entry-hit{padding-bottom:4px}.clara-move-control{right:5px;bottom:5px;gap:3px}.clara-move-control button{min-width:30px;min-height:30px;font-size:15px;padding:2px}.clara-move-control small{font-size:8px}.clara-room-hotspot{border-width:1px;border-radius:6px}.clara-room-choice{grid-template-columns:repeat(2,minmax(0,1fr));min-width:100%}.clara-back-v2{margin:auto}.clara-hint-v2{font-size:11px}.clara-transition-label{font-size:10px;padding:7px 10px}}
@media(prefers-reduced-motion:reduce){.clara-stage-photo,.clara-glass-door{transition:none}.clara-entering-lobby,.clara-room-fade{animation-duration:.01ms}}
`;
