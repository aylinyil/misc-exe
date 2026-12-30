import type { LocalizedText } from "./site";

export const projectCategories = {
  languages: { de: "Sprachen & Lernen", en: "Languages & Learning" },
  concerts: { de: "Musik & Konzerte", en: "Music & Concerts" },
  space: { de: "Weltraum & Arcade", en: "Space & Arcade" },
} satisfies Record<string, LocalizedText>;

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
  description: LocalizedText;
  type: "app" | "game";
  category: keyof typeof projectCategories;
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
    description: {
      de: "Eine App zum Japanischlernen. Übe Kana, lerne neue Vokabeln und wiederhole sie in kurzen Einheiten.",
      en: "An app for learning Japanese. Practice kana, learn new vocabulary, and review it in short sessions.",
    },
    type: "app",
    category: "languages",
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
    description: {
      de: "Ein Tagebuch für Konzerte. Halte besuchte Shows, Lieblingsmomente und die Musik fest, die dich durch den Abend begleitet hat.",
      en: "A concert journal. Keep track of the shows you attended, your favorite moments, and the music that carried you through the night.",
    },
    type: "app",
    category: "concerts",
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
    description: {
      de: "Ein Weltraumspiel über die Erkundung ferner Umlaufbahnen. Steuere dein Schiff durch unbekannte Sektoren und entdecke, was zwischen den Sternen liegt.",
      en: "A space game about exploring distant orbits. Pilot your ship through uncharted sectors and discover what lies between the stars.",
    },
    type: "game",
    category: "space",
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
