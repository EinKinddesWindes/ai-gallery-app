import { useState } from "react";
import AdiliaExhibition from "./AdiliaExhibition";

// Bilder bereits unter public/gallery/entrance/ hochladen.
const BASE = import.meta.env.BASE_URL;
const EXTERIOR = `${BASE}gallery/entrance/exterior.webp`;
const LOBBY = `${BASE}gallery/entrance/lobby.webp`;

const ROOMS = [
  { id: "adilia", title: "Adilia", short: "24 Illustrationen", available: true },
  { id: "wind", title: "Ein Kind des Windes", short: "In Vorbereitung", available: false },
  { id: "stern", title: "Wenn ein Stern fällt", short: "In Vorbereitung", available: false },
  { id: "knoedel", title: "Knödelprinzessin", short: "In Vorbereitung", available: false },
];

export default function Galerie() {
  const [view, setView] = useState("exterior");
  const [notice, setNotice] = useState("");
  const go = (next) => {
    setNotice("");
    setView(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const enterRoom = (room) => {
    if (room.available) {
      go(room.id);
    } else {
      setNotice(`${room.title}: Dieser Ausstellungsraum wird vorbereitet.`);
    }
  };

  // Bestehende 3D-Ausstellung bleibt in einer eigenen Datei erhalten.
  if (view === "adilia") {
    return <AdiliaExhibition onBack={() => go("lobby")} />;
  }

  return (
    <main className="clara-portal">
      <style>{styles}</style>
      <section className="clara-portal-inner" aria-label="Claras virtuelle Kunstgalerie">
        <p className="clara-overline">CLARA KANG · VIRTUELLE KUNSTGALERIE</p>
        <div className="clara-topline">
          <div>
            <h1>Claras ART GALLERY</h1>
            <p className="clara-subtitle">
              {view === "exterior"
                ? "Willkommen in meinen Bilderwelten. Öffnen Sie die Tür und entdecken Sie die Galerie."
                : "Vier Geschichten, vier Ausstellungsräume. Wählen Sie eine Tür."}
            </p>
          </div>
          {view === "lobby" && (
            <button type="button" className="clara-back" onClick={() => go("exterior")}>
              ← Zurück zum Eingang
            </button>
          )}
        </div>

        {view === "exterior" ? (
          <>
            <div className="clara-scene" key="exterior">
              <img src={EXTERIOR} alt="Claras ART GALLERY mit geschwungenem Glasbau, Garten und Haupteingang" />
              <button
                className="clara-door-hotspot clara-entry-zone"
                type="button"
                aria-label="Haupteingang öffnen und in die Galerie eintreten"
                title="Galerie betreten"
                onClick={() => go("lobby")}
              >
                <span>Tür öffnen <span aria-hidden="true">↗</span></span>
              </button>
            </div>
            <div className="clara-actions">
              <button className="clara-primary" type="button" onClick={() => go("lobby")}>
                <span aria-hidden="true">✦</span> Virtuelle Galerie betreten <span aria-hidden="true">→</span>
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="clara-scene" key="lobby">
              <img src={LOBBY} alt="Elegante Galerie-Lobby mit vier Eingängen zu den Bilderbuch-Ausstellungen" />
              {ROOMS.map((room, index) => (
                <button
                  key={room.id}
                  className={`clara-door-hotspot clara-lobby-zone clara-lobby-zone-${index + 1}`}
                  type="button"
                  title={`${room.title} – ${room.available ? "Ausstellung betreten" : "In Vorbereitung"}`}
                  aria-label={`${room.title}: ${room.available ? "Ausstellungsraum betreten" : "Ausstellung in Vorbereitung"}`}
                  onClick={() => enterRoom(room)}
                ><span>{room.title}</span></button>
              ))}
            </div>
            <div className="clara-rooms" aria-label="Ausstellungsräume auswählen">
              {ROOMS.map((room, index) => (
                <button type="button" key={room.id} onClick={() => enterRoom(room)}
                  className={`clara-room-button ${!room.available ? "clara-not-yet" : ""}`}>
                  <span className="clara-room-index">RAUM {String(index + 1).padStart(2, "0")}</span>
                  <strong>{room.title}</strong>
                  <span className="clara-room-status">{room.short} <span aria-hidden="true">{room.available ? "→" : "·"}</span></span>
                </button>
              ))}
            </div>
            {notice && <p className="clara-notice" role="status">{notice}</p>}
          </>
        )}
        <p className="clara-footnote">{view === "lobby" ? "Klicken Sie auf eine Tür oder wählen Sie unten einen Raum." : "Klicken Sie auf den Haupteingang, um die virtuelle Galerie zu betreten."}</p>
      </section>
    </main>
  );
}

const styles = `
.clara-portal{background:#f8f6f0;color:#214d3b;min-height:75vh;padding:32px 0 70px;font-family:Georgia,serif}
.clara-portal *{box-sizing:border-box}
.clara-portal-inner{max-width:1460px;margin:0 auto;padding:0 clamp(16px,5vw,70px)}
.clara-overline{font:11px/1.6 Arial,sans-serif;letter-spacing:2.5px;color:#79877c;margin:0 0 12px}
.clara-topline{display:flex;justify-content:space-between;align-items:center;gap:22px;flex-wrap:wrap;margin-bottom:22px}
.clara-topline h1{font-size:clamp(29px,4.2vw,48px);font-weight:400;line-height:1.15;margin:0 0 9px}
.clara-subtitle{font:15px/1.6 Arial,sans-serif;color:#67766b;margin:0}
.clara-scene{position:relative;width:100%;isolation:isolate;border-radius:20px;overflow:hidden;border:1px solid #d6dacd;box-shadow:0 20px 60px rgba(27,56,40,.16);animation:clara-arrive .6s ease both}
.clara-scene>img{display:block;width:100%;height:auto;user-select:none;-webkit-user-drag:none}
.clara-door-hotspot{position:absolute;background:transparent;border:0;border-radius:14px;cursor:pointer;transition:box-shadow .25s,background .25s;touch-action:manipulation}
.clara-door-hotspot:hover,.clara-door-hotspot:focus-visible{background:rgba(255,244,208,.16);box-shadow:inset 0 0 0 2px rgba(255,240,185,.9),0 0 32px rgba(247,220,146,.37);outline:none}
.clara-entry-zone{left:49%;top:30%;width:29%;height:62%;display:flex;align-items:end;justify-content:center;padding-bottom:15px}
.clara-entry-zone>span{background:rgba(27,64,47,.88);color:#fff7d9;border:1px solid #d6b66e;border-radius:99px;padding:10px 17px;font:13px Arial,sans-serif;white-space:nowrap;box-shadow:0 4px 15px #0005}
.clara-entry-zone:hover>span,.clara-entry-zone:focus-visible>span{background:#214d3b}
.clara-actions{display:flex;justify-content:center;padding:24px 0 8px}
.clara-primary{background:#234f3d;color:#fff4d8;border:1px solid #b69a60;border-radius:100px;padding:15px 28px;font:600 16px Arial,sans-serif;cursor:pointer;box-shadow:0 6px 20px #25473335}
.clara-primary:hover,.clara-primary:focus-visible{background:#356e55}
.clara-back{border:1px solid #c9cdbf;background:#fffcf6;color:#214d3b;border-radius:100px;padding:11px 17px;font:13px Arial,sans-serif;cursor:pointer}
.clara-lobby-zone{top:43%;height:47%;display:flex;align-items:end;justify-content:center;padding-bottom:10px}
.clara-lobby-zone span{background:rgba(29,66,47,.91);color:#f9f0cf;font:12px Arial,sans-serif;padding:7px 10px;border-radius:5px;max-width:95%;text-align:center;opacity:0;transform:translateY(4px);transition:opacity .2s,transform .2s}
.clara-lobby-zone:hover span,.clara-lobby-zone:focus-visible span{opacity:1;transform:translateY(0)}
.clara-lobby-zone-1{left:12%;width:15%}.clara-lobby-zone-2{left:30%;width:16%}.clara-lobby-zone-3{left:54%;width:17%}.clara-lobby-zone-4{left:77%;width:16%}
.clara-rooms{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:13px;margin-top:22px}
.clara-room-button{border:1px solid #d3d5c9;border-top:3px solid #bda56f;background:#fffef9;color:#214d3b;cursor:pointer;border-radius:8px;text-align:left;padding:17px 15px;display:flex;flex-direction:column;gap:8px;min-width:0;transition:transform .2s,box-shadow .2s}
.clara-room-button:hover,.clara-room-button:focus-visible{transform:translateY(-3px);box-shadow:0 9px 24px #213c2c1f;outline:2px solid #bda56f;outline-offset:1px}
.clara-room-index{font:10px Arial,sans-serif;letter-spacing:1.6px;color:#9a8b6a}
.clara-room-button strong{font:normal clamp(15px,1.8vw,22px)/1.2 Georgia,serif}
.clara-room-status{font:12px Arial,sans-serif;color:#777}.clara-not-yet{opacity:.73}
.clara-notice{margin:18px 0 0;padding:14px 18px;background:#e8eee7;border-left:3px solid #9fae96;font:14px Arial,sans-serif;color:#385544}
.clara-footnote{text-align:center;color:#81877d;font:12px/1.6 Arial,sans-serif;margin:19px 0 0}
@keyframes clara-arrive{from{opacity:0;transform:scale(.985)}to{opacity:1;transform:scale(1)}}
@media(max-width:850px){.clara-rooms{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){.clara-portal{padding-top:24px}.clara-portal-inner{padding:0 14px}.clara-scene{border-radius:11px}.clara-topline h1{font-size:30px}.clara-subtitle{font-size:13px}.clara-entry-zone>span{font-size:10px;padding:7px 9px}.clara-entry-zone{padding-bottom:7px}.clara-rooms{gap:9px;margin-top:16px}.clara-room-button{padding:13px 10px}.clara-room-button strong{font-size:15px}.clara-lobby-zone span{display:none}.clara-primary{font-size:14px;padding:13px 18px}}
@media(prefers-reduced-motion:reduce){.clara-scene{animation:none}.clara-door-hotspot,.clara-room-button{transition:none}}
`;
