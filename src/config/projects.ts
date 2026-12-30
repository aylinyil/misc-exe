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

export type ProjectScreenshot = ImageAsset & {
  width: number;
  height: number;
  alt: LocalizedText;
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
  author?: string;
  releaseDate?: `${number}-${number}-${number}`;
  projectUrl?: string;
  googlePlayUrl?: string;
  screenshots?: readonly ProjectScreenshot[];
  channelDetails?: {
    overview: LocalizedText;
    highlights: readonly { title: LocalizedText; description: LocalizedText }[];
  };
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

function projectMedia(slug: string, coverPosition: string, previewPosition: string) {
  const src = "/assets/artwork/" + slug + ".webp";
  return {
    packaging: { cover: { src, placeholder: true, position: coverPosition } },
    preview: { src, placeholder: true, position: previewPosition },
    trailer: { src: "/assets/trailers/" + slug + ".webm", type: "video/webm" },
  } as const;
}

export const projects: readonly [Project, ...Project[]] = [
  {
    id: "01",
    slug: "kotoba",
    name: "Kotoba Quest",
    description: {
      de: "Lerne Kana und japanische Vokabeln, übe Kanji von Hand und setze das Gelernte auf einer Reise durch Japan ein.",
      en: "Learn kana and Japanese vocabulary, practice writing kanji, and put your skills to work on a trip across Japan.",
    },
    type: "app",
    category: "languages",
    platforms: ["Android"],
    status: "development",
    accent: "#d4ae73",
    ...projectMedia("kotoba", "50% 50%", "50% 46%"),
    channelDetails: {
      overview: {
        de: "Kotoba Quest ist ein Japanischkurs für Deutsch- und Englischsprachige. Der Lernpfad führt von den ersten Hiragana zu rund 900 Wörtern in 90 Lektionen. Kurs, Reisedialoge und Fortschritt funktionieren offline ohne Konto.",
        en: "Kotoba Quest is a Japanese course for German and English speakers. The learning path takes you from your first hiragana to about 900 words across 90 lessons. The course, travel dialogues and progress work offline without an account.",
      },
      highlights: [
        {
          title: { de: "Fünf Reisestationen", en: "Five stops across Japan" },
          description: {
            de: "Kaufe in Tokio ein Ticket, bestelle in Osaka Ramen und vereinbare in Okinawa einen Treffpunkt. Abgeschlossene Gespräche schalten die nächste Station und ein Souvenir frei.",
            en: "Buy a ticket in Tokyo, order ramen in Osaka and arrange a meeting point in Okinawa. Completing a conversation unlocks a souvenir and the next stop.",
          },
        },
        {
          title: { de: "Kanji von Hand", en: "Handwritten kanji" },
          description: {
            de: "Ziehe ein Zeichen nach, blende die Vorlage aus und vergleiche anschließend die Form deiner eigenen Eingabe mit dem Beispiel.",
            en: "Trace a character, hide the template and compare the shape of your own handwriting with the example.",
          },
        },
        {
          title: { de: "Tagesplan und Wiederholung", en: "Daily plan and review" },
          description: {
            de: "Wähle einen Schwerpunkt und ein Tagesziel. Wörter, die du verpasst hast, kommen früher zur Wiederholung zurück.",
            en: "Pick a focus and a daily goal. Words you missed come back sooner for review.",
          },
        },
      ],
    },
    screenshots: [
      {
        src: "/assets/screenshots/kotoba-quest/learn.webp", width: 720, height: 1280, position: "center 27%",
        alt: { de: "Lernpfad mit der nächsten Lektion und abgeschlossenen Übungen", en: "Learning path showing the next lesson and completed exercises" },
      },
      {
        src: "/assets/screenshots/kotoba-quest/japan-trip.webp", width: 720, height: 1280, position: "center 24%",
        alt: { de: "Japanischer Dialog am Fahrkartenschalter in Tokio", en: "Japanese conversation at a ticket counter in Tokyo" },
      },
      {
        src: "/assets/screenshots/kotoba-quest/writing.webp", width: 720, height: 1280, position: "center 40%",
        alt: { de: "Schreibübung für das Kanji 車 mit Feedback zur Form", en: "Handwriting exercise for the kanji 車 with shape feedback" },
      },
      {
        src: "/assets/screenshots/kotoba-quest/home.webp", width: 720, height: 1280, position: "center 28%",
        alt: { de: "Dekorierbares Zuhause mit Fuchsavatar und Reisesouvenirs", en: "Decoratable home with a fox avatar and travel souvenirs" },
      },
    ],
    tv: {
      theme: "olive",
      screen: { x: 7, y: 11, width: 68, height: 75 },
      effects: { scanlines: true, reflection: true },
    },
  },
  {
    id: "02",
    slug: "encore",
    name: "Concert Journal",
    description: {
      de: "Ein privates Konzert- und Festival-Scrapbook mit Journal, Ticketalbum, Veranstaltungskalender und Weltkarte für besuchte Shows.",
      en: "A private concert and festival scrapbook with a journal, ticket collection, event calendar, and world map of attended shows.",
    },
    type: "app",
    category: "concerts",
    platforms: ["Android"],
    status: "development",
    accent: "#d29287",
    ...projectMedia("encore", "50% 52%", "50% 48%"),
    channelDetails: {
      overview: {
        de: "Concert Journal sammelt Erinnerungen an Konzerte und Festivals in einem persönlichen Archiv. Der aktuelle Android-Entwurf zeigt die Ansichten anhand eines klickbaren Archivs mit fiktiven Daten.",
        en: "Concert Journal collects concert and festival memories in a personal archive. The current Android prototype demonstrates the views through an interactive archive with fictional data.",
      },
      highlights: [
        {
          title: { de: "Journal und Ticketalbum", en: "Journal and ticket collection" },
          description: {
            de: "Ein Konzertabend taucht als Fotoseite im Journal und als Erinnerung im Ticketalbum wieder auf.",
            en: "Revisit a concert night as a photo page in the journal and as a memento in the ticket collection.",
          },
        },
        {
          title: { de: "Kalender und Karte", en: "Calendar and map" },
          description: {
            de: "Der Kalender zeigt kommende Termine, die Karte sammelt die Orte bereits besuchter Shows.",
            en: "The calendar shows upcoming plans, while the map collects places where you've attended shows.",
          },
        },
        {
          title: { de: "Analoge Gestaltung", en: "Analog scrapbook design" },
          description: {
            de: "Archivregister, gealterte Papieroberflächen und Filmfoto-Collagen geben dem Journal den Charakter eines physischen Sammelalbums.",
            en: "Archive tabs, aged paper and film photo collages give the journal the feel of a physical scrapbook.",
          },
        },
      ],
    },
    screenshots: [
      {
        src: "/assets/screenshots/concert-journal/journal.webp", width: 648, height: 1440, position: "center 40%",
        alt: { de: "Konzertjournal mit Fotocollage und archivierten Shows", en: "Concert journal with a photo collage and archived shows" },
      },
      {
        src: "/assets/screenshots/concert-journal/ticket-vault.webp", width: 648, height: 1440, position: "center 29%",
        alt: { de: "Ticket Vault mit zwei gespeicherten Konzerttickets", en: "Ticket Vault with two saved concert tickets" },
      },
      {
        src: "/assets/screenshots/concert-journal/calendar.webp", width: 648, height: 1440, position: "center 37%",
        alt: { de: "Veranstaltungskalender mit markierten Terminen und geplanten Konzerten", en: "Event calendar with marked dates and upcoming concerts" },
      },
      {
        src: "/assets/screenshots/concert-journal/world-map.webp", width: 648, height: 1440, position: "center 35%",
        alt: { de: "Weltkarte mit markierten Konzertorten und einem Eintrag für Berlin", en: "World map with marked concert locations and an entry for Berlin" },
      },
    ],
    tv: {
      theme: "burgundy",
      screen: { x: 7, y: 11, width: 86, height: 63 },
      effects: { scanlines: true, reflection: true },
    },
  },
  {
    id: "03",
    slug: "orbit-zero",
    name: "Void Frontier",
    description: {
      de: "Steuere die Kestrel, erkunde fremde Welten und sichere drei Sondenaufnahmen. Nahe einem Schwarzen Loch wird die Zeit selbst zum Hindernis.",
      en: "Pilot the Kestrel, explore distant worlds, and recover three probe recordings. Near a black hole, time itself becomes an obstacle.",
    },
    type: "game",
    category: "space",
    platforms: ["Desktop"],
    status: "development",
    accent: "#a2cdb0",
    ...projectMedia("orbit-zero", "50% 50%", "50% 45%"),
    channelDetails: {
      overview: {
        de: "Die Sterne erlöschen. Aus Richtung Sagittarius A* empfängst du an Bord der Kestrel eine uralte Aufnahme deiner eigenen Stimme. Deine Expedition soll klären, was passiert, und alle drei Sondenaufnahmen vor Tag 45 nach Nereid zurückbringen.",
        en: "The stars are going out. Aboard the Kestrel, you receive an ancient recording of your own voice from the direction of Sagittarius A*. Your expedition must find out what happened and bring all three probe recordings back to Nereid before day 45.",
      },
      highlights: [
        {
          title: { de: "Zwei Uhren, eine Frist", en: "Two clocks, one deadline" },
          description: {
            de: "Nahe einer Sonde können auf Helix Stunden vergehen, während an Bord Minuten verstreichen. Für die Heimkehr zählt die Uhr auf Helix.",
            en: "Near a probe, hours can pass on Helix while only minutes pass aboard your ship. The Helix clock sets your deadline to return.",
          },
        },
        {
          title: { de: "Flugplanung im Atlas", en: "Flight planning in the atlas" },
          description: {
            de: "Wähle Ziele und vergleiche Sparflug, Standard und Express. Ein schnellerer Sprung spart Zeit auf Helix und kostet mehr Treibstoff.",
            en: "Choose destinations and compare economy, standard and express flight plans. Faster jumps save time on Helix and burn more fuel.",
          },
        },
        {
          title: { de: "Orbit, Landung und Rückkehr", en: "Orbit, landing and return" },
          description: {
            de: "Scanne Ziele im Orbit, lande für Bodenproben und entscheide, welche freiwilligen Aufträge in deinen Zeitplan passen.",
            en: "Scan targets from orbit, land to collect surface samples and decide which optional missions fit your schedule.",
          },
        },
      ],
    },
    screenshots: [
      {
        src: "/assets/screenshots/void-frontier/solar-20.webp", width: 920, height: 518,
        alt: { de: "Raumschiff Kestrel im Anflug auf Sagittarius A*", en: "The Kestrel approaching Sagittarius A*" },
      },
      {
        src: "/assets/screenshots/void-frontier/goals-atlas.webp", width: 1243, height: 1000,
        alt: { de: "Sternenatlas mit Missionsziel und Flugplan nach Aster", en: "Star atlas showing the mission target and flight plan for Aster" },
      },
      {
        src: "/assets/screenshots/void-frontier/walk.webp", width: 920, height: 575,
        alt: { de: "Erkundung des Außenpostens auf Nereid zu Fuß", en: "Exploring the outpost on Nereid on foot" },
      },
      {
        src: "/assets/screenshots/void-frontier/belt.webp", width: 920, height: 575,
        alt: { de: "Die Kestrel im Gefecht zwischen Asteroiden", en: "The Kestrel in combat among asteroids" },
      },
    ],
    tv: {
      theme: "navy",
      screen: { x: 9, y: 13, width: 72, height: 73 },
      effects: { scanlines: true, reflection: false },
    },
  },
];
