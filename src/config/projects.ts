export type ImageAsset = {
  src: string;
  placeholder?: boolean;
  position?: string;
};

type Trailer = {
  src: string;
  type: "video/webm" | "video/mp4";
  placeholder?: boolean;
};

export type Project = {
  id: string;
  slug: string;
  name: string;
  description: string;
  type: "app" | "game";
  category: string;
  platforms: readonly string[];
  status: "concept" | "development" | "released";
  projectUrl?: string;
  googlePlayUrl?: string;
  packaging: { cover: ImageAsset; spine?: ImageAsset; back?: ImageAsset };
  preview: ImageAsset;
  trailer?: Trailer;
  tv: {
    theme: "olive" | "burgundy" | "navy" | "cream";
    housing?: ImageAsset;
    screen: { x: number; y: number; width: number; height: number };
    effects: { scanlines: boolean; reflection: boolean; overlay?: ImageAsset };
  };
  accent: string;
};

export const statusLabel: Record<Project["status"], string> = {
  concept: "Konzept",
  development: "In Entwicklung",
  released: "Veröffentlicht",
};

function demoMedia(slug: string, coverPosition: string, previewPosition: string) {
  const src = "/assets/artwork/" + slug + ".webp";
  return {
    packaging: { cover: { src, placeholder: true, position: coverPosition } },
    preview: { src, placeholder: true, position: previewPosition },
    trailer: { src: "/assets/trailers/" + slug + ".webm", type: "video/webm", placeholder: true },
  } as const;
}

export const projects: readonly [Project, ...Project[]] = [
  {
    id: "01",
    slug: "kotoba",
    name: "Kotoba",
    description: "Eine App zum Japanischlernen. Übe Kana, lerne neue Vokabeln und wiederhole sie in kurzen Einheiten.",
    type: "app",
    category: "Sprachen & Lernen",
    platforms: ["Android"],
    status: "development",
    accent: "#d4ae73",
    ...demoMedia("kotoba", "50% 50%", "50% 46%"),
    tv: {
      theme: "olive",
      screen: { x: 7, y: 11, width: 68, height: 75 },
      effects: { scanlines: true, reflection: true },
    },
  },
  {
    id: "02",
    slug: "encore",
    name: "Encore",
    description: "Ein Tagebuch für Konzerte. Halte besuchte Shows, Lieblingsmomente und die Musik fest, die dich durch den Abend begleitet hat.",
    type: "app",
    category: "Musik & Konzerte",
    platforms: ["Android"],
    status: "development",
    accent: "#d29287",
    ...demoMedia("encore", "50% 52%", "50% 48%"),
    tv: {
      theme: "burgundy",
      screen: { x: 7, y: 11, width: 86, height: 63 },
      effects: { scanlines: true, reflection: true },
    },
  },
  {
    id: "03",
    slug: "orbit-zero",
    name: "Orbit Zero",
    description: "Ein Weltraumspiel über die Erkundung ferner Umlaufbahnen. Steuere dein Schiff durch unbekannte Sektoren und entdecke, was zwischen den Sternen liegt.",
    type: "game",
    category: "Weltraum & Arcade",
    platforms: ["Desktop"],
    status: "concept",
    accent: "#a2cdb0",
    ...demoMedia("orbit-zero", "50% 50%", "50% 45%"),
    tv: {
      theme: "navy",
      screen: { x: 9, y: 13, width: 72, height: 73 },
      effects: { scanlines: true, reflection: false },
    },
  },
];
