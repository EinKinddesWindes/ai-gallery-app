
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import { isAdmin } from "./admin";
import { images } from "./data/images";

import Home from "./pages/Home";
import About from "./pages/About";
import Gallery from "./components/Gallery";
import Modal from "./components/Modal";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import Butterflies from "./components/Butterflies";
import Forschung from "./pages/Forschung";
import Projekte from "./pages/Projekte";
import Aktuelles from "./pages/Aktuelles";
import Galerie from "./pages/Galerie";
import AdminLogin from "./components/AdminLogin";

const BOOKS = [
  "Alle",
  "Adilia",
  "Ein Kind des Windes",
  "Knödel Prinzessin",
  "Wenn ein Stern fällt",
];

const MENU = [
  { id: "startseite", label: "Startseite" },
  { id: "buecher", label: "Bücher" },
  { id: "galerie", label: "Galerie" },
  { id: "projekte", label: "Projekte" },
  { id: "forschung", label: "Forschung" },
  { id: "aktuelles", label: "Aktuelles" },
  { id: "spielen", label: "Spielen" },
  { id: "ueber-mich", label: "Über mich" },
  { id: "kontakt", label: "Kontakt" },
];

function getPage() {
  const hash = window.location.hash.replace("#/", "");

  return MENU.some((item) => item.id === hash)
    ? hash
    : "startseite";
}

const BUTTERFLY_PAGES = {
  startseite: "home",
  buecher: "buecher",
  projekte: "projekte",
  forschung: "forschung",
  "ueber-mich": "about",
  aktuelles: "other",
  kontakt: "other",
};

export default function App() {
    const [admin, setAdmin] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setAdmin(isAdmin(user));
    });

    return unsubscribe;
  }, []);
  const [page, setPage] = useState(getPage);
  const [filter, setFilter] = useState("Alle");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // Synchronize page when hash changes
  useEffect(() => {
    function handleLocationChange() {
      setPage(getPage());
      setSelected(null);
      window.scrollTo(0, 0);
    }

    window.addEventListener("hashchange", handleLocationChange);
    window.addEventListener("popstate", handleLocationChange);

    return () => {
      window.removeEventListener("hashchange", handleLocationChange);
      window.removeEventListener("popstate", handleLocationChange);
    };
  }, []);

  function navigate(id) {
    setMenuOpen(false);
    window.location.hash = `/${id}`;
    setPage(id);
    setSelected(null);
    window.scrollTo(0, 0);
  }

  const butterflyPage = BUTTERFLY_PAGES[page] || "other";

  return (
    <div
      style={{
        width: "100%",
        minHeight: "100vh",
        margin: 0,
        padding: 0,
        fontFamily: "system-ui, sans-serif",
      }}
    >
      {/* NAVIGATION */}
      <nav
        className="site-nav"
        style={{
          display: "flex",
          flexWrap: "nowrap",
          justifyContent: "center",
          alignItems: "center",
          gap: 70,
          overflowX: "auto",
          padding: "20px max(40px, calc((100% - 1150px) / 2))",
          borderBottom: "1px solid #ddd",
        }}
      >
        <div
          className="site-brand"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            whiteSpace: "nowrap",
          }}
        >
          <span
            style={{
              fontSize: 22,
              fontWeight: 700,
              color: "#214d3b",
            }}
          >
            Clara Kang
          </span>

          <span style={{ fontSize: 12, color: "#777" }}>
            | Author & Researcher
          </span>
        </div>

        <button
          className="nav-toggle"
          aria-label="Menü öffnen oder schließen"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          ☰
        </button>

        <div
          className={`nav-links${menuOpen ? " open" : ""}`}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
          }}
        >
          {MENU.map((item) => (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              style={{
                border: "none",
                background: "transparent",
                color:
                  page === item.id ? "#214d3b" : "#555",
                fontWeight:
                  page === item.id ? "bold" : "normal",
                cursor: "pointer",
                whiteSpace: "nowrap",
                fontSize: 15,
                padding: "8px 0",
              }}
            >
              {item.label}
            </button>
          ))}

        <AdminLogin />

        </div>
      </nav>

      {/* BUTTERFLIES ON ALL SELECTED PAGES */}
      <Butterflies page={butterflyPage} />

      {/* HOME */}
      {page === "startseite" && <Home />}

      {/* BOOKS */}
      {page === "buecher" && (
        <section
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: "36px 32px 60px",
            boxSizing: "border-box",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 20,
              marginBottom: 18,
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              {BOOKS.map((b) => (
                <button
                  key={b}
                  onClick={() => setFilter(b)}
                  style={{
                    padding: "9px 14px",
                    borderRadius: 999,
                    border: "1px solid #ddd",
                    background:
                      filter === b ? "#214d3b" : "white",
                    color:
                      filter === b ? "white" : "#333",
                    cursor: "pointer",
                    fontSize: 14,
                  }}
                >
                  {b}
                </button>
              ))}
            </div>

            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Suche..."
              aria-label="Bücher suchen"
              style={{
                padding: "10px 12px",
                borderRadius: 0,
                border: "1px solid #ddd",
                width: 180,
                maxWidth: "100%",
                boxSizing: "border-box",
              }}
            />
          </div>

          <p
            style={{
              fontSize: 14,
              color: "#777",
              margin: "0 0 28px",
            }}
          >
            Buchcover anklicken – mehr erfahren &amp; Links
            zu Amazon und YouTube entdecken.
          </p>

          <Gallery
            items={images}
            filter={filter}
            query={query}
            onSelect={setSelected}
          />
        </section>
      )}

      {page === "galerie" && <Galerie />}
      
      {page === "projekte" && <Projekte admin={admin} />}

      {page === "forschung" && <Forschung admin={admin} />}

      {page === "aktuelles" && <Aktuelles admin={admin} />}

      {/* SPIELEN */}
      {page === "spielen" && (
        <section style={{ maxWidth: 900, margin: "0 auto", padding: "48px 32px 70px", boxSizing: "border-box", textAlign: "center" }}>
          <p style={{ color: "#555", fontSize: 16, margin: "0 0 36px" }}>Kleine Spiele zu meinen Märchen – einfach anklicken und losspielen.</p>
          <a href="spiel/" style={{ display: "inline-block", maxWidth: 420, width: "100%", padding: "34px 28px", borderRadius: 24, background: "linear-gradient(160deg, #1d2b4f, #3a4a7a)", color: "#fff8e1", textDecoration: "none", boxShadow: "0 12px 32px rgba(29,43,79,.35)", boxSizing: "border-box" }}>
            <div style={{ fontSize: 44, marginBottom: 10 }}>✦</div>
            <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Die Vogelscheuche fängt Sterne</div>
            <div style={{ fontSize: 15, opacity: 0.9, marginBottom: 20 }}>Hilf der Vogelscheuche, in 60 Sekunden so viele Sterne wie möglich mit ihrem Netz zu fangen.</div>
            <span style={{ display: "inline-block", padding: "11px 26px", borderRadius: 999, background: "#f4c95d", color: "#3a2c00", fontWeight: 700 }}>Spiel beginnen</span>
          </a>
        <a href="https://muse.ai/s/soweon-namu-geim-jeojang-beojeon-cz7axmcxsm12xw/CeTE8zl1LRRFB4_IyQYDpWLlV2-IkQE-qHTnrCaeu20" style={{ display: "inline-block", maxWidth: 420, width: "100%", marginTop: 24, padding: "34px 28px", borderRadius: 24, background: "linear-gradient(160deg, #214d3b, #3a7a5a)", color: "#fff8e1", textDecoration: "none", boxShadow: "0 12px 32px rgba(33,77,59,.35)", boxSizing: "border-box" }}><div style={{ fontSize: 44, marginBottom: 10 }}>✦</div><div style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Der Wunschbaum</div><div style={{ fontSize: 15, opacity: 0.9, marginBottom: 20 }}>Schreibe deinen Wunsch auf einen Stern und hänge ihn in die Zweige des Wunschbaums.</div><span style={{ display: "inline-block", padding: "11px 26px", borderRadius: 999, background: "#f4c95d", color: "#3a2c00", fontWeight: 700 }}>Spiel beginnen</span></a></section>
      )}
      {/* ABOUT */}
      {page === "ueber-mich" && <About />}

      {/* CONTACT */}
      {page === "kontakt" && <Contact />}

      {/* MODAL */}
      <Modal
        item={selected}
        onClose={() => setSelected(null)}
      />

      {/* FOOTER */}
      <Footer />
    </div>
  );
}
