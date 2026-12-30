import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

export type AboutNotebookIllustration = { src: string; width: number; height: number };

export type AboutNotebookConfig = {
  cover: { src: string; title?: string; subtitle?: string; aspectRatio?: number };
  illustrations: Record<"guitar" | "paw" | "ticket" | "signature" | "sigil", AboutNotebookIllustration>;
};

const decorationRoot = "/assets/about/decorations";

const notebook: AboutNotebookConfig = {
  cover: {
    src: "/assets/about/notebook-cover.webp",
    title: "MISC.EXE",
    subtitle: "ABOUT",
  },
  illustrations: {
    guitar: { src: `${decorationRoot}/electric-guitar.webp`, width: 548, height: 960 },
    ticket: { src: `${decorationRoot}/concert-ticket.webp`, width: 1100, height: 291 },
    paw: { src: `${decorationRoot}/glitch-pawprint.webp`, width: 362, height: 640 },
    sigil: { src: `${decorationRoot}/cybersigil-corner.webp`, width: 921, height: 960 },
    signature: { src: `${decorationRoot}/aylin-signature.webp`, width: 1100, height: 505 },
  },
};

export function getAboutNotebook(): AboutNotebookConfig {
  const src = "/assets/about/about-cover.png";
  const file = join(process.cwd(), "public", `.${src}`);
  if (!existsSync(file)) return notebook;

  const png = readFileSync(file);
  // The PNG signature is followed by IHDR, whose first two fields are the dimensions.
  if (png.length < 24 || png.toString("hex", 0, 8) !== "89504e470d0a1a0a" || png.toString("ascii", 12, 16) !== "IHDR") {
    throw new Error("The ABOUT cover must be a valid PNG.");
  }
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  if (!width || !height) throw new Error("The ABOUT cover must have positive dimensions.");

  return { ...notebook, cover: { src, aspectRatio: width / height } };
}
