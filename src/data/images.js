
const BASE = import.meta.env.BASE_URL;

export const images = [
  {
    id: "adilia-01",
    book: "Adilia",
    title: "Adilia",
    year: "2024",
    description:
      "Ein Bilderbuch mit handgemalten Aquarellillustrationen – eine stille, poetische Geschichte für Kinder, erzählt in Bildern voller Fantasie.",
    src: `${BASE}images/adilia-01.jpg`,
    tools: ["Midjourney", "InDesign"],
    links: {
      amazon: "https://amzn.eu/d/0g9argRH",
      youtube: "https://www.youtube.com/@Clarasgeschenk",
    },
  },
  {
    id: "wind-01",
    book: "Ein Kind des Windes",
    title: "Ein Kind des Windes",
    year: "2025",
    description:
      "Ein Kinderbuch, dessen Illustrationen mit künstlicher Intelligenz entstanden sind – ein Ausgangspunkt für die Auseinandersetzung mit KI und kreativen Prozessen.",
    src: `${BASE}images/wind-01.jpg`,
    tools: ["Midjourney", "Deevid", "CapCut"],
    links: {
      amazon: "https://amzn.eu/d/0bOONEfQ",
      youtube: "https://www.youtube.com/@Clarasgeschenk",
    },
  },
  {
    id: "knoedel-01",
    book: "Knödel Prinzessin",
    title: "Knödel Prinzessin",
    year: "2024",
    description:
      "Ein fröhliches Bilderbuch mit digitalen Illustrationen, die auf dem iPad entstanden sind – Farben, Formen und Bildkompositionen aus einem digitalen Gestaltungsprozess.",
    src: `${BASE}images/knoedel-01.jpg`,
    tools: ["Midjourney", "Procreate", "InDesign"],
    links: {
      amazon: "https://amzn.eu/d/08RmwFE3",
      youtube: "https://www.youtube.com/@Clarasgeschenk",
    },
  },
  {
    id: "stern-01",
    book: "Wenn ein Stern fällt",
    title: "Wenn ein Stern fällt",
    year: "",
    description:
      "Ein neues Bilderbuch ist in Vorbereitung – eine Geschichte von Meer, Sternenlicht und Vogelscheuchen.",
    src: `${BASE}images/stern-01.png`,
    tools: [],
    links: {
      youtube: "https://www.youtube.com/watch?v=rP4z1dP8rpA",
    },
  },
];
