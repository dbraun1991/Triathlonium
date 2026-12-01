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
- Platz: in `.row-main` unmittelbar vor `#theme`, gleiche Höhe und gleicher Pillen-Stil wie der
  Theme-Knopf, auch im dunklen Theme lesbar.
- Das Segment `#lang` (Tab-Buttons) und die Media-Query, die zwischen Segment und Select umschaltet,
  entfallen samt Code in `src/main.js` (`[data-lang]`-Handler). Unbenutzte i18n-Schlüssel entfernen.
- Verhalten wie heute (ADR-0020): Auswahl setzt die Sprache sofort, schreibt `lang=` in den Link,
  wird nie gespeichert; ein offenes Detail wird neu gerendert.
- Flaggen als Emoji, kein Bild, kein Paket. Wo das System keine Flaggen-Emoji hat (Windows zeigt
  Buchstaben), bleibt das Kürzel lesbar; das ist in Ordnung.
- **Handy 375 px:** `.row-main` (Ansicht, Jahre, Filters, Sprache, Theme) bricht nicht um und
  scrollt nicht horizontal, in allen vier Sprachen. Passt es nicht: zurücksetzen, `Klärung nötig`
  mit Maßen und Vorschlag (z. B. nur Flagge ohne Kürzel auf dem Handy).
- Desktop 1280 px: Die Filterreihe wird nicht höher als heute (sie verliert das Segment).
- Im Browser geprüft (Chrome headless reicht), Maße und Screenshots hell/dunkel beschrieben.
- `README.md` (Sprachwahl) anpassen. `npm run build` grün, i18n-Check grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
