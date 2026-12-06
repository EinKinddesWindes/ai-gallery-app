import React from "react";

// Original photographic door panels cut from exterior.webp.
// This layer is positioned using percentages matching the 1672 x 941 artwork.
const BASE = import.meta.env.BASE_URL;

export default function ClaraEntranceDoors({ view }) {
  const open = ["opening", "ready", "entering"].includes(view);
  return (
    <>
      <style>{`
        .clara-photo-doors {
          position: absolute;
          left: 45.2153%; top: 47.2901%;
          width: 17.5837%; height: 33.7938%;
          display: flex;
          pointer-events: none;
          perspective: 1000px;
          z-index: 3;
          transform-origin: center center;
        }
        .clara-photo-doors > img {
          display: block;
          height: 100%;
          max-width: none;
          min-width: 0;
          object-fit: fill;
          border: 0;
          transition: transform 1.4s cubic-bezier(.22,.7,.18,1);
          backface-visibility: hidden;
          will-change: transform;
        }
        .clara-photo-doors .clara-photo-door-left {
          width: 48.6395%;
          transform-origin: left center;
        }
        .clara-photo-doors .clara-photo-door-right {
          width: 51.3605%;
          transform-origin: right center;
        }
        .clara-photo-doors.is-open .clara-photo-door-left {
          transform: rotateY(-83deg);
        }
        .clara-photo-doors.is-open .clara-photo-door-right {
          transform: rotateY(83deg);
        }
        .clara-stage.entering .clara-photo-doors {
          transform: scale(1.42);
          transition: transform 1.8s ease;
        }
        @media (prefers-reduced-motion: reduce) {
          .clara-photo-doors > img,
          .clara-stage.entering .clara-photo-doors { transition-duration: .01ms; }
        }
      `}</style>
      <div className={`clara-photo-doors ${open ? "is-open" : ""}`} aria-hidden="true">
        <img className="clara-photo-door-left" src={`${BASE}gallery/entrance/door-left.png`} alt="" draggable="false" />
        <img className="clara-photo-door-right" src={`${BASE}gallery/entrance/door-right.png`} alt="" draggable="false" />
      </div>
    </>
  );
}
