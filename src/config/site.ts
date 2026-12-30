export type Language = "de" | "en";
export type LocalizedText = Record<Language, string>;

export const site = {
  name: "MISC.EXE",
  language: "de",
} as const satisfies { name: string; language: Language };
