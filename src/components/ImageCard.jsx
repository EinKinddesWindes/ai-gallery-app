
import { useState } from "react";

export default function ImageCard({ item, onClick }) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={() => setHovered(false)}
      style={{
        display: "block",
        width: "100%",
        textAlign: "left",
        border: "none",
        borderRadius: 0,
        overflow: "visible",
        background: "transparent",
        cursor: "pointer",
        padding: 0,
        position: "relative",
        zIndex: hovered ? 2 : 1,
      }}
    >
      <div
        style={{
          width: "100%",
          aspectRatio: "4 / 3",
          background: "#f5f5f1",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          overflow: "visible",
        }}
      >
        <img
          src={item.src}
          alt={item.title}
          loading="lazy"
          style={{
            display: "block",
            width: "100%",
            height: "auto",
            objectFit: "contain",
            objectPosition: "center",
            transform: hovered ? "scale(1.06)" : "scale(1)",
            transition: "transform 0.5s ease",
            transformOrigin: "center",
          }}
        />
      </div>

      <div style={{ padding: "14px 0 20px" }}>
        <div
          style={{
            fontSize: 17,
            fontWeight: 600,
            color: "#344e41",
          }}
        >
          {item.title}
        </div>

        <div
          style={{
            fontSize: 13,
            color: "#888",
            marginTop: 5,
          }}
        >
          {item.book}
        </div>
      </div>
    </button>
  );
}
