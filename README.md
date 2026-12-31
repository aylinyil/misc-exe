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

### Browserprüfungen für GLITCH

```sh
npx playwright install chromium --only-shell
npm run test:e2e
```

Playwright verwendet einen laufenden lokalen Server auf Port 3000 oder startet ihn selbst. Die Tests unter `tests/glitch.spec.ts` nutzen isolierte Browsersitzungen. Für lange Abläufe und seltene Routen steuern sie Uhr und Zufall im Testbrowser. Die Tonprüfung läuft in Echtzeit. Im Anwendungscode sind keine Testschalter erforderlich.

## GitHub Pages

Next.js exportiert die Website statisch nach `out/`. Der Workflow unter `.github/workflows/deploy.yml` installiert die Abhängigkeiten aus dem Lockfile, baut die Website bei Pushes auf `main` und stellt den Export über GitHub Pages bereit.

Wähle im Repository `aylinyil/misc-exe` unter **Settings → Pages → Source** die Option **GitHub Actions**. Für ein Projekt-Repository namens `misc-exe` lautet die Adresse <https://aylinyil.github.io/misc-exe/>. Der Workflow übernimmt den Base Path aus der Pages-Konfiguration des jeweiligen Repositorys. Die Links mit `#archive` und `#channels` bleiben auch unter `/misc-exe/` gültig.

Lokal baut `npm run build` für die Domain-Wurzel. Für eine Vorschau unter dem GitHub-Pages-Pfad lässt sich derselbe Export lokal unter einem Unterverzeichnis bereitstellen.

```sh
NEXT_PUBLIC_BASE_PATH=/misc-exe npm run build
preview_dir="$(mktemp -d)"
ln -s "$PWD/out" "$preview_dir/misc-exe"
python3 -m http.server 4173 --bind 127.0.0.1 --directory "$preview_dir"
```

Die Vorschau ist unter <http://127.0.0.1:4173/misc-exe/> erreichbar.

## Aufbau

| Pfad | Inhalt |
| --- | --- |
| `src/config/site.ts` | Website-Name und verfügbare Sprachen |
| `src/config/messages.ts` | Deutsche und englische Texte der Oberfläche und Metadaten |
| `src/config/about.ts`, `src/config/aboutJournal.ts` | Cover, austauschbare Illustrationen und zweisprachiger Text des About-Notizbuchs |
| `src/config/projects.ts` | Gemeinsames Datenmodell und drei Beispieldatensätze |
| `src/audio/sound.ts` | Globaler Audiostatus, MP3-Wiedergabe, Prioritäten und native Trailer |
| `src/components/Portfolio.tsx` | Navigation, Ansichtswechsel und About-Button |
| `src/components/about/` | Animiertes About-Notizbuch |
| `src/components/archive/` | Regal, Packungen mit sechs 3D-Flächen, Bedienpanel und aufklappbare Projektakte |
| `src/components/channels/` | CRT-Gehäuse, Bildschirm, Videowiedergabe, Effekte und Projektinfo |
| `src/components/mascot/` | GLITCH, Animationsablauf und Laufwege entlang der Hardware |
| `src/components/ui/` | Wiederverwendbare Hardware-Bedienelemente |
| `src/app/globals.css`, `src/styles/` | Design-Tokens und Materialstile |

Neue Projekte werden in `projects.ts` hinzugefügt. `cover` und `preview` sind Pflichtfelder. Ein optionaler `spine` und eine optionale Rückseite überschreiben die Standardflächen. Ohne Gehäuse-Asset erscheint das CSS-Gehäuse des gewählten Themes. `tv.screen` definiert linke und obere Position sowie Breite und Höhe in Prozent der TV-Fläche. Für ein transparentes Gehäuse empfiehlt sich ein frontal exportiertes 4:3-Asset mit ausgesparter Bildschirmfläche. Ein individuelles Overlay sitzt unabhängig davon auf dem Bildschirm. Fehlende Projekt- und Store-URLs bleiben ungesetzt.

Projektbeschreibungen und die Labels in `projectCategories` werden jeweils in beiden Sprachen gepflegt. Projekte referenzieren ihre Kategorie über einen sprachunabhängigen Schlüssel, damit Filter beim Sprachwechsel aktiv bleiben.

Das ABOUT-Notizbuch verwendet beim Build automatisch `public/assets/about/about-cover.png`. Die Buchfläche übernimmt das Seitenverhältnis der PNG-Datei. Wenn die Datei fehlt, erscheint das bisherige Platzhalter-Cover.

Die fünf WebP-Dekorationen liegen unter `public/assets/about/decorations/`. Ihre Pfade und Originalabmessungen sind in `src/config/about.ts` hinterlegt.

Ein Klick auf eine Packung öffnet ihre Projektakte. Im Datensatz sind dafür `author`, `releaseDate` im Format `YYYY-MM-DD` und `screenshots` mit Bildpfad, Abmessungen und zweisprachigem Alternativtext vorgesehen. Ein Klick auf eine Miniatur öffnet den Screenshot in voller Ansicht. Der Store-Button verwendet `googlePlayUrl`. Solange Screenshots fehlen, erscheint das vorhandene Vorschaubild mit einem Hinweis.

## Ton

Der Lautsprecher neben **Info** schaltet alle Tonquellen gemeinsam. Im Infofenster und in GLITCH.EXE ist derselbe Schalter erreichbar. Beim ersten Besuch ist der Ton aus. Die Einstellung liegt im `localStorage` unter `misc-exe:sound`. Bei gesperrtem Speicher gilt sie nur für die aktuelle Seite. Nach einem Neuladen wartet die Seite bei gespeicherter Zustimmung auf die erste Eingabe. Verweigert der Browser hörbares Autoplay, läuft das Video stumm weiter.

Die Werte sind lineare Verstärkungsfaktoren aus `public/assets/audio/sfx/manifest.json`. Die Wahrscheinlichkeiten gelten je Auslöser, sofern Ton freigegeben ist und die Sperrzeit abgelaufen ist.

| Datei | Auslöser | Gain | Mindestabstand |
| --- | --- | ---: | ---: |
| `mechanical-click.mp3` | Ton einschalten, Button oder Link aktivieren, Filterauswahl ändern | 0,28 | – |
| `crt-power-on.mp3` | 40 % beim tatsächlichen Wiedergabestart über die Play-Taste | 0,26 | 5 s |
| `crt-glitch.mp3` | Drittes Bild des Pfotentipps am Fernseher, synchron zur Bildstörung | 0,38 | 750 ms |
| `cat-meow.mp3` | Klick, Tap, Enter oder Leertaste auf GLITCH, auch während einer laufenden Animation | 0,8 | 2 s |
| `cat-purr.mp3` | 35 % nach 6 s sichtbarem Schlaf, 50 % nach 0,9 s im Schlafprogramm von GLITCH.EXE, je 30 % beim Kneten und in der Katzenbrot-Position | 0,35 | 22 s |

Die MP3s werden pro Seite zwischengespeichert. Klick und Miauen laden nach der ersten Eingabe mit aktiviertem Ton. Die Signalstörung lädt beim Anheben der Pfote. Klicks und Miauen können unabhängig von den Umgebungseffekten abspielen. Unter den Umgebungseffekten haben TV-Störung, TV-Start und Schnurren in dieser Reihenfolge Vorrang. Ein ungemuteter Trailer pausiert das Schnurren. Vorschauen beim Überfahren mit der Maus laufen stumm. Die drei aktuellen WebM-Demos haben keine Audiospur. Stummschalten beendet laufende Effekte und lässt die Videowiedergabe weiterlaufen.

## GLITCH

GLITCH beginnt auf dem äußeren Rahmen. Klick, Tap, Enter und Leertaste wecken ihn. Nach 20 bis 45 Sekunden Ruhe wählt er eine eigene Aktion. Die Animationen verwenden die Bildzeiten aus den Manifesten. Beobachtungs- und Ruhepausen folgen auf abgeschlossene Bewegungen. Eine Eingabe beim Gehen oder Sitzen wartet auf das Ende des Laufsegments oder der Sitzsequenz. Bei reduzierter Bewegung wechselt GLITCH auf Eingabe zwischen zwei Standbildern. Geöffnete Dialoge und inaktive Tabs unterbrechen die Animation.

**TV-Störung** · In CHANNELS GLITCH direkt auf einem Fernseher anklicken oder antippen, während er sitzt, schläft oder gerade selbst aufwacht. Auch Enter und Leertaste funktionieren. Er antwortet auf dem betreffenden Gerät vor dem Weitergehen. Auf dem dritten Pfotenbild beginnen 700 ms Bildversatz und ein leichtes Rauschband. Bei eingeschaltetem Ton startet gleichzeitig der CRT-Effekt. Bei reduzierter Bewegung wählt GLITCH in CHANNELS einen verfügbaren TV-Platz und verändert auf Eingabe nur den Bildkontrast und die Farbsättigung. Ein laufender Trailer bleibt erhalten.

Bei einer geeigneten TV-Ankunft beträgt die zusätzliche Chance auf eine spontane Störung 26 %. Eine bereits am Fernseher beantwortete Eingabe unterdrückt die zusätzliche Zufallsreaktion im selben Ablauf. Das gilt auch für eine Eingabe während des letzten Laufsegments.

**GLITCH.EXE** · Fünf angenommene Eingaben auf GLITCH in ARCHIVE oder CHANNELS schalten rechts oben in der CRT-Galerie einen kleinen Katzenschalter frei. Wecke ihn und spiele beispielsweise während des Laufens oder Sitzens erneut mit ihm. Ein kurzer Lichtimpuls oben rechts am Rahmen bestätigt jeden Punkt sofort, auch wenn GLITCH seine angefangene Bewegung noch beendet. Zwischen angenommenen Eingaben liegen mindestens 900 ms. Mausnähe, automatische Aktionen und reines Miauen während blockierter Animationen zählen nicht. Die Freischaltung funktioniert auch ohne Ton.

Der Zähler liegt im `sessionStorage` des Tabs unter `misc-exe:glitch`. Ansichtswechsel und Neuladen erhalten den Fortschritt. Bei gesperrtem Speicher gilt er bis zum Neuladen. Öffne den Kanal über den Katzenschalter und schließe ihn über das X, Escape oder einen Klick außerhalb des Gehäuses.

Für das Absenken aus dem Sitzen und das Einrollen fehlen eigene Übergangszeichnungen. GLITCH nutzt die drei Bilder von `wake-up` rückwärts, mit einer Ruhephase in `loaf` vor dem Ablegen des Kopfes. Für einen nach unten gerichteten Kontakt mit der Oberkante fehlt ein eigenes Pfotenbild. Die vorhandene Sequenz `paw-swipe` streckt die Pfote seitwärts. Ihr drittes Bild zeigt die maximale Reichweite und löst die Störung direkt beim Zeichnen aus.

Die Dateien in `src/components/mascot/` trennen die Aufgaben. `animation.ts` kombiniert die beiden Manifeste und spielt die Spritebögen ab. `behavior.ts` enthält die gewichteten Aktionen. `resident.ts` koordiniert Eingaben, Pausen und die jeweils aktive Sequenz. `route.ts` misst die mit `data-glitch` markierten Elemente und verbindet sichere Standorte über Laufwege, Sprünge oder Verstecke. Neue Standorte können dort mit einem Bezugspunkt, einer Verbindung und einem Gewicht ergänzt werden.

GLITCH läuft an den freien Seiten des waagerechten Regalbodens. Die senkrechten Streben bieten keinen Halt. Die aktuellen Packungen stehen für einen Durchgang zu dicht. GLITCH lugt über das aktive Cover und nutzt erst bei ausreichender Breite auch Lücken. Weitere sichtbare TV-Reihen erreicht er über Verstecke, sofern zwischen Beschriftungen und Bedienelementen genug Platz bleibt. Bei Größenänderungen bleiben gültige Plätze und laufende Animationen erhalten. Entfällt ein Platz oder Weg, taucht GLITCH an einer geeigneten Ersatzkante auf. Das geöffnete Desktop-Terminal und der freie Platz neben dem Logo sind nur bei genügend Abstand erreichbar.

## Assets

Die TV-Kanäle zeigen Aufnahmen der laufenden Anwendungen aus den lokalen Schwesterprojekten. Die Clips sind als stumme WebM-Schleifen mit VP9 und 30 Bildern pro Sekunde auf das jeweilige CRT-Format zugeschnitten. Die pixelige PLAY-Anzeige, leichte Farbverschiebungen und Bandübergänge sind Teil des Schnitts. Scanlines und Reflexionen kommen vom Fernseher. Die illustrativen Cover und Standbilder bleiben Platzhalter. Der Browser lädt nur den angespielten Kanal.

Ein Klick auf einen TV öffnet seinen Kanal mit laufender Vorschau und ausführlicher Projektakte. In der Fokusansicht pausiert ein Klick auf den Bildschirm oder die Wiedergabetaste den Clip. Mit den Kanalbuttons oder den Pfeiltasten wechselst du direkt zum nächsten oder vorherigen Projekt. X und Escape führen zurück zur Galerie.

| Kanal und Datei | Länge | Gezeigte Abläufe |
| --- | ---: | --- |
| Kotoba Quest · `kotoba.webm` | 15,6 s | Godot im Offlinemodus mit Lernpfad, Kartenwischen, Schreibübung für 車, Tokio-Dialog und Zimmerdekoration |
| Concert Journal · `encore.webm` | 15,4 s | Flutter mit den fiktiven Daten aus `DemoArchive`, Konzertbuch, Fotos, Ticketwechsel, Karte und Kalender. Der ergänzte Pixelzeiger markiert die Auswahl. |
| Void Frontier · `orbit-zero.webm` | 18,8 s | Godot-Spielaufnahmen mit Flugmanövern, Atmosphäreneintritt, Erkundung zu Fuß, Asteroidengefecht und Sprung zu Sagittarius A* |

| Verzeichnis unter `public/assets/` | Verwendung |
| --- | --- |
| `artwork/` | Cover, Spines, Rückseiten und Vorschaubilder |
| `screenshots/` | Screenshots der Apps und Spiele für die Projektakte |
| `mascot/glitch/` | 60 Originalbilder in 14 Sequenzen. `manifest.json` und `manifest-expansion.json` liefern Spritebögen, Bildzeiten, Anker und Blickrichtung. |
| `audio/sfx/` | Fünf MP3-Effekte und `manifest.json` mit Pfaden und Lautstärken |
| `hardware/` | Transparente Gehäuse, Rahmen und Bedienelemente als WebP oder PNG |
| `textures/` | Archivraum, Werkstatt-Hintergrund und Materialtexturen |
| `overlays/` | Transparente Glas- und CRT-Overlays |
| `icons/` | Projektspezifische Pixel-Icons |
| `fonts/` | Eigene WOFF2-Dateien bei Bedarf. Der aktuelle Pixel-Font kommt aus Fontsource. |
| `trailers/` | Native WebM- oder MP4-Vorschauen |

Die reservierten Asset-Verzeichnisse können beim Hinzufügen der ersten Dateien angelegt werden. Mit dem integrierten ImageGen wurden vier Platzhalter erzeugt. Die Motive waren eine dunkle analoge Elektronikwerkstatt, eine Kyoto-Straße mit Torii im Abendlicht, eine Konzertbühne mit rotem Vorhang und ein Raumschiff vor einem Ringplaneten. Die drei Projektmotive sind als japanisch inspirierte 16-Bit-Pixel-Art ausgearbeitet. Die Assets im Repository sind für die Website als WebP optimiert.

Die zwölf Screenshots in den Projektakten stammen aus den jeweiligen Projekt-Repositories. Concert Journal verwendet Flutter-Aufnahmen der echten Oberfläche mit fiktiven Daten aus `docs/screenshots/412x915/`. Kotoba Quest nutzt die Ansichten mit Beispiel-Lernstand aus `docs/screenshots/`. Void Frontier zeigt Spielaufnahmen aus `docs/`. Die Website verwendet daraus optimierte WebP-Dateien.

Für den Hintergrund des App-Archivs wurde mit dem integrierten ImageGen ein eigener Archivraum im Stil japanischer Computerläden der 1980er und 1990er erzeugt. Das Motiv zeigt dunkle Nussbaumregale, Messingschubladen und Sammlerboxen an den Rändern sowie eine ruhige, schwach bernsteinfarbene Mitte für den Seiteninhalt.

## Nächste visuelle Ausbaustufe

Die verbindlichen Mockups konnten in dieser Sitzung nicht geöffnet werden. Für den Detailabgleich werden beide Vorlagen benötigt. Gehäuse, Regaleinfassung, Kunststoffkanten, Regler, Rahmen und Texturen können dann als einzelne transparente Assets umgesetzt werden. Anschließend lassen sich Bildschirmmasken, Packungsproportionen, Beleuchtung und der Desktop-Aufbau anhand der Vorlagen abstimmen. Die Platzhaltergrafiken für Cover und Standbilder können später durch individuelle App-Artworks ersetzt werden.
