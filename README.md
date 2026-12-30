# MISC.EXE

Ein interaktives Retro-Portfolio für selbst entwickelte Apps und Spiele. Das App-Archiv zeigt die Projekte in räumlichen Packungen. Die CRT-Galerie bietet native Videovorschauen.

## Lokal starten

Vorausgesetzt sind Node.js ab 20.9 und npm. Das Lockfile legt die installierten Paketversionen fest.

```sh
npm ci
npm run dev
```

Die Seite ist standardmäßig unter <http://localhost:3000> erreichbar. `/#archive` und `/#channels` verweisen direkt auf die beiden Ansichten. Im App-Archiv lassen sich Plattform und Kategorie kombinieren. Die Filteroptionen leiten sich aus den Projektdaten ab.

Der Sprachbutton in der Kopfzeile zeigt die aktive Sprache als **DE** oder **EN** an. Ein Klick wechselt die Sprache der gesamten Oberfläche. Die Auswahl wird im Browser gespeichert. Beim ersten Aufruf ist Deutsch vorausgewählt.

Für den Zugriff von einem anderen Gerät im selben Netzwerk starte den Entwicklungsserver mit `npm run dev:lan`. Öffne dort `http://<LAN-IP-des-Macs>:3000`. Beim Start gibt Next.js die privaten IPv4-Adressen dieses Rechners für die Entwicklungsverbindung frei. Starte den Server nach einem IP-Wechsel neu. Die aktuelle WLAN-Adresse zeigt macOS unter **Systemeinstellungen → WLAN → Details → TCP/IP** an. Falls Port 3000 bereits belegt ist, beende zuerst den laufenden Entwicklungsserver mit `Ctrl+C` in dessen Terminal.

```sh
npm run lint
npm run typecheck
npm run build
```

Next.js exportiert die Website beim Build statisch nach `out/`. Der Inhalt dieses Verzeichnisses kann auf einem statischen Webserver oder statischen Hosting bereitgestellt werden. Die Asset-Pfade gehen von einer Bereitstellung am Domain-Root aus.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `src/config/site.ts` | Website-Name und verfügbare Sprachen |
| `src/config/messages.ts` | Deutsche und englische Texte der Oberfläche und Metadaten |
| `src/config/projects.ts` | Gemeinsames Datenmodell und drei Beispieldatensätze |
| `src/components/Portfolio.tsx` | Navigation, Ansichtswechsel und About-Dialog |
| `src/components/archive/` | Regal, Packungen mit sechs 3D-Flächen und Bedienpanel |
| `src/components/channels/` | CRT-Gehäuse, Bildschirm, Videowiedergabe, Effekte und Projektinfo |
| `src/components/ui/` | Wiederverwendbare Hardware-Bedienelemente |
| `src/app/globals.css`, `src/styles/` | Design-Tokens und Materialstile |

Neue Projekte werden in `projects.ts` hinzugefügt. `cover` und `preview` sind Pflichtfelder. Ein optionaler `spine` und eine optionale Rückseite überschreiben die Standardflächen. Ohne Gehäuse-Asset erscheint das CSS-Gehäuse des gewählten Themes. `tv.screen` definiert linke und obere Position sowie Breite und Höhe in Prozent der TV-Fläche. Für ein transparentes Gehäuse empfiehlt sich ein frontal exportiertes 4:3-Asset mit ausgesparter Bildschirmfläche. Ein individuelles Overlay sitzt unabhängig davon auf dem Bildschirm. Fehlende Projekt- und Store-URLs bleiben ungesetzt.

Projektbeschreibungen und die Labels in `projectCategories` werden jeweils in beiden Sprachen gepflegt. Projekte referenzieren ihre Kategorie über einen sprachunabhängigen Schlüssel, damit Filter beim Sprachwechsel aktiv bleiben.

## Assets

Alle Grafiken der ersten Phase sind Platzhalter. Die drei kurzen, stummen WebM-Demos zeigen Kamerabewegungen auf den jeweiligen Illustrationen. Der Browser erhält eine Videoquelle erst beim Anspielen des betreffenden Kanals. Ein Wechsel entfernt die bisherige Quelle.

| Verzeichnis unter `public/assets/` | Verwendung |
| --- | --- |
| `artwork/` | Cover, Spines, Rückseiten und Vorschaubilder |
| `hardware/` | Transparente Gehäuse, Rahmen und Bedienelemente als WebP oder PNG |
| `textures/` | Archivraum, Werkstatt-Hintergrund und Materialtexturen |
| `overlays/` | Transparente Glas- und CRT-Overlays |
| `icons/` | Projektspezifische Pixel-Icons |
| `fonts/` | Eigene WOFF2-Dateien bei Bedarf. Der aktuelle Pixel-Font kommt aus Fontsource. |
| `trailers/` | Native WebM- oder MP4-Vorschauen |

Die reservierten Asset-Verzeichnisse können beim Hinzufügen der ersten Dateien angelegt werden. Mit dem integrierten ImageGen wurden vier Platzhalter erzeugt. Die Motive waren eine dunkle analoge Elektronikwerkstatt, eine Kyoto-Straße mit Torii im Abendlicht, eine Konzertbühne mit rotem Vorhang und ein Raumschiff vor einem Ringplaneten. Die drei Projektmotive sind als japanisch inspirierte 16-Bit-Pixel-Art ausgearbeitet. Die Assets im Repository sind für die Website als WebP optimiert.

Für den Hintergrund des App-Archivs wurde mit dem integrierten ImageGen ein eigener Archivraum im Stil japanischer Computerläden der 1980er und 1990er erzeugt. Das Motiv zeigt dunkle Nussbaumregale, Messingschubladen und Sammlerboxen an den Rändern sowie eine ruhige, schwach bernsteinfarbene Mitte für den Seiteninhalt.

## Nächste visuelle Ausbaustufe

Die verbindlichen Mockups konnten in dieser Sitzung nicht geöffnet werden. Für den Detailabgleich werden beide Vorlagen benötigt. Gehäuse, Regaleinfassung, Kunststoffkanten, Regler, Rahmen und Texturen können dann als einzelne transparente Assets umgesetzt werden. Anschließend lassen sich Bildschirmmasken, Packungsproportionen, Beleuchtung und der Desktop-Aufbau anhand der Vorlagen abstimmen. Die Platzhaltergrafiken und Demo-Clips werden durch App-Artworks, Screenshots und echte Trailer ersetzt.
