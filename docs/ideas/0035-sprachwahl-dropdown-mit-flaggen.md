# 0035: Sprachwahl als Dropdown mit Flaggen, oben neben dem Hell/Dunkel-Knopf

Status: Agent Ready · Value: 5 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („sprache ein dropdown mit flaggen wie in anderen projekten bspw. canvallax und das dropdown hoch zum dark/lightmode“) · Vorbild: Canvallax hat keine Sprachwahl; das Muster stammt aus `~/code/devland/Climb-Buddy-Belay/index.html` (natives `<select class="lang-select">`, Optionen „🇩🇪 DE“, „🇬🇧 EN“, „🇫🇷 FR“, „🇪🇸 ES“)
Berührt: index.html, src/main.js, src/style.css, src/i18n.js (falls Schlüssel wegfallen), README.md
Konflikte: Idee 0015/0019 (Segment EN/DE/FR/ES in der Filterreihe, `<select>` nur auf dem Handy) — gelöst: diese Idee ersetzt beides durch ein einziges Dropdown; ADR-0020 (Sprache aus `?lang=`/Browser, nie gespeichert) bleibt
Hängt ab von: –

## Idee

Statt des Sprach-Segments in der Filterreihe gibt es ein einziges Dropdown mit Flagge und Kürzel.
Es sitzt in der oberen Toolbar-Reihe direkt links neben dem Hell/Dunkel-Knopf `#theme`, auf
Desktop und Handy gleich.

## Akzeptanzkriterien

- **Ein** natives `<select id="lang-select">` mit den Optionen „🇬🇧 EN“, „🇩🇪 DE“, „🇫🇷 FR“,
  „🇪🇸 ES“ (Reihenfolge wie heute: en, de, fr, es), `lang`-Attribut je Option, `aria-label` über `t()`.
- Platz (Desktop): in `.row-main` unmittelbar vor `#theme`, gleiche Höhe und gleicher Pillen-Stil wie der
  Theme-Knopf, auch im dunklen Theme lesbar.
- Das Segment `#lang` (Tab-Buttons) und die Media-Query, die zwischen Segment und Select umschaltet,
  entfallen samt Code in `src/main.js` (`[data-lang]`-Handler). Unbenutzte i18n-Schlüssel entfernen.
- Verhalten wie heute (ADR-0020): Auswahl setzt die Sprache sofort, schreibt `lang=` in den Link,
  wird nie gespeichert; ein offenes Detail wird neu gerendert.
- Flaggen als Emoji, kein Bild, kein Paket. Wo das System keine Flaggen-Emoji hat (Windows zeigt
  Buchstaben), bleibt das Kürzel lesbar; das ist in Ordnung.
- **Handy 375 px** (Entscheidung User, 2026-12-01): Die obere Reihe hat dort wie heute zwei Zeilen.
  Das Dropdown steht in **Zeile 1 rechts neben dem Ansicht-Segment** (per CSS `order`) und zeigt
  **nur die Flagge** (ca. 60 px; Kürzel nur für Screenreader bzw. im aufgeklappten Menü, wenn der
  Browser das zulässt). Kein horizontales Scrollen, keine dritte Zeile, in allen vier Sprachen.
  Dabei den heutigen 1-px-Kontakt zwischen „Filters“ und `#theme` beheben (≥ 6 px Abstand).
  Maße je Sprache im Bericht.
- Desktop 1280 px: Die Filterreihe wird nicht höher als heute (sie verliert das Segment).
- Im Browser geprüft (Chrome headless reicht), Maße und Screenshots hell/dunkel beschrieben.
- `README.md` (Sprachwahl) anpassen. `npm run build` grün, i18n-Check grün.

## Offene Fragen

–

**Entschieden (User, 2026-12-01):** Handy: Zeile 1 neben dem Ansicht-Segment, nur Flagge, 1-px-Kontakt mitbeheben
(Vorschlag b des Runners).

Verlauf:

- **Runner, 2026-12-01:** Das Kriterium „Handy 375 px: `.row-main` bricht nicht um“ ist so nicht erfüllbar.
  Die Reihe bricht **schon heute** um. Gemessen in Chrome headless (HEAD `b4a04d3`, 375 px, Filter zu).
  Code ist nicht geändert.
  - Zeile 1: Ansicht-Segment, 239–253 px breit (EN–ES).
  - Zeile 2: Jahre (194 px) + „Filters“ (77 px). `#theme` (36 px) steht absolut rechts in der Mitte der
    beiden Zeilen und berührt „Filters“ schon um 1 px. Verfügbare Breite 351 px.
  - Dropdown im Pillen-Stil (36 px hoch): „🇪🇸 ES“ = **83 px**, nur Flagge = **60 px**.
  - Alles in einer Zeile: 253 + 194 + 77 + 83 + 36 + Lücken ≈ 683 px, also unmöglich.
  - Ohne neue Zeile in Zeile 2: 194 + 77 + 83 + 36 + 3 × 10 = **420 px** > 351 (nur Flagge: 397 px). Passt auch nicht.
  - Was passen würde: Dropdown in **Zeile 1** neben das Ansicht-Segment: 253 + 10 + 83 = 346 px ≤ 351
    (knapp, mit nur Flagge 323 px). Dann steht es am Handy aber nicht direkt neben `#theme`.
    Auf dem Desktop (1280 px, einzeilig) ist links von `#theme` reichlich Platz (Jahre enden bei 884, Theme beginnt bei 1147).

  Was soll gelten? Vorschläge:
  - (a) Am Handy sind zwei Zeilen erlaubt, das Dropdown sitzt dort in Zeile 1 rechts neben dem Ansicht-Segment
    (per CSS `order`). Auf dem Desktop sitzt es direkt vor `#theme`.
  - (b) Wie (a), aber am Handy nur die Flagge (60 px), damit mehr Luft bleibt.
  - (c) Dropdown und Theme-Knopf am Handy in eine eigene dritte Zeile bzw. über die Toolbar (z. B. in die Hero-Ecke
    neben den Animations-Schieber). Kostet Höhe in der klebenden Toolbar.
  - Außerdem: Soll der 1-px-Kontakt „Filters“/`#theme` dabei mit behoben werden?

## Umsetzung

(trägt der Runner ein)
