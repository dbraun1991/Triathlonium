# 0015: Sprachumschalter EN/DE

Status: Umgesetzt · Value: 5 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („language selector wie in Nebenprojekten“ — Vorbild battle_line ADR-0013, ohne localStorage)
Berührt: src/i18n.js (neu), scripts/check-i18n.mjs (neu), package.json, index.html, src/main.js, src/views.js, src/util.js, src/style.css, agents.md, README.md
Konflikte: ADR 0010 (englische UI, keine i18n) — gelöst: [ADR-0020](../adrs/0020-ui-language-switch-en-de.md) · ADR 0002 (keine Laufzeit-Abhängigkeit) — gelöst: eigene Tabellen, keine Bibliothek
Hängt ab von: Idee 0016 (Parameter `lang` im Link), Idee 0017 (deren Texte gleich mit übersetzen)

## Idee

Die Oberfläche gibt es auf Englisch und Deutsch, umschaltbar in der Toolbar. Eventdaten bleiben
deutsch wie bisher. Regeln laut ADR-0020.

## Akzeptanzkriterien

- `src/i18n.js`: Tabellen `en` (Quelle der Schlüssel) und `de`, Funktion `t(key, params)` mit
  Rückfall auf Englisch, aktive Sprache und Locale (`en-GB` / `de-DE`).
- Alle UI-Texte laufen über `t()`: Toolbar (Reiter, Filter, Schieber-Anzeigen, Suche-Platzhalter,
  Sort), „Dates last checked“, Countdown, Hero-Texte, Leerhinweise, „Date TBA“, alle Badges
  (Status confirmed/tentative/cancelled, Sold out, Registration opens, New, Schwimmart,
  Distanzklassen), Monatsnamen, Kalender-Wochentage, Detaildialog-Beschriftungen, `aria-label`s und
  `title`s. Daten (Name, Ort, Strecke, Fahrzeit-Text, `note`) bleiben unverändert.
- Datumsformat über die aktive Locale (`fmtDate` in `src/util.js`).
- Umschalter „EN | DE“ als Segment in der Toolbar (Stil wie die Jahresauswahl, `aria-pressed` bzw.
  `aria-selected`). Umschalten rendert sofort neu, ohne Reload, und setzt `<html lang>`.
- Sprache: `?lang=` aus der URL, sonst `navigator.language` (beginnt mit `de` → Deutsch, sonst
  Englisch). Umschalten schreibt `lang` in die URL (Mechanik aus Idee 0016; Parameter immer gesetzt,
  sobald umgeschaltet wurde). **Kein `localStorage`.**
- `scripts/check-i18n.mjs` prüft, dass `de` genau die Schlüssel von `en` hat; läuft in `npm run build`
  und lässt den Build bei Abweichung scheitern.
- `agents.md`: Konvention „Neue UI-Texte in beide Tabellen“, Module Layout um `src/i18n.js`, ADR-Spanne
  bis 0020, Future-Work-Punkt „In-app language switch“ entfernen. README: Sprachen kurz erwähnen.
- Übersetzte Strings über `esc()` wie bisher; `npm run build` grün.

## Offene Fragen

–

## Umsetzung

Runner, 2026-12-01.

- `src/i18n.js` (neu): Tabellen `en` / `de` (84 Schlüssel), `t(key, params)` mit `{param}` und Rückfall
  auf Englisch, `setLang`/`getLang`/`locale()` (`en-GB` / `de-DE`). Monatsnamen und Wochentags-
  Kürzel als Komma-Listen in den Tabellen.
- `scripts/check-i18n.mjs` (neu) + `package.json`: läuft in `npm run build` vor `vite build`.
- `src/util.js`: `fmtDate` und `fmtKm` über die aktive Locale; `monthName`, `classLabel` statt
  `MONTHS` / `CLASS_LABEL`.
- `src/views.js`: alle UI-Texte über `t()` + `esc()` (Badges, Status, Distanzklassen, Schwimmart,
  Monate, Wochentage, Kalenderkopf, Tooltips, TBA, Leerhinweise, Karte inkl. `alt`/`title`/
  `aria-label`/Legende/Attribution, Detaildialog inkl. Runden und Kilometer im Zahlenformat der Locale).
- `index.html`: statische Texte mit `data-i18n`, `-aria`, `-title`, `-placeholder` (Hero, Toolbar,
  Sortierung, Footer); Segment `EN | DE` (`role="tab"`, `aria-selected`).
- `src/main.js`: Sprache aus `?lang=`, sonst `navigator.language` (`de…` → Deutsch); `applyStatic()`
  setzt Texte, `<html lang>`, `document.title`, Schieber-/Animationsanzeige, „Termine zuletzt geprüft“;
  Umschalten rendert sofort neu (offener Renn-Dialog ebenfalls) und schreibt `lang` in die URL
  (ab dann immer gesetzt). Countdown, Filter-Knopf, Ladefehler über `t()`. Kein `localStorage`.
- `src/style.css`: `h1 i` normal; deutscher Hero-Titel kleiner, damit er wie der englische
  zweizeilig bleibt (sonst drei Zeilen und Countdown über der Laufbahn bei 1280 px).
- `agents.md`: Konvention „New UI texts go into both tables“, Module Layout `src/i18n.js`,
  Future-Work-Punkt entfernt. ADR-Spanne stand durch die Hauptsitzung schon auf 0001–0021.
  `README.md`: Sprachen erwähnt.

**Platz des Umschalters:** zuerst in der Zeile mit Ansicht/Jahr — dann war die eingeklappte
Handy-Toolbar 162 px hoch (Idee 0014 verlangt ≤ ~120 px). Daher steht `EN | DE` am Ende der
Filterzeile: auf dem Desktop sichtbar, auf dem Handy unter „Filter“ (eingeklappt wieder 118 px).

Prüfung (Headless Chrome per DevTools-Protokoll, gebauter Stand):
- Englisch (Standard): Texte wie vorher, `lang="en"`.
- `?lang=de`: `lang="de"`, Titel, „Als Nächstes: … So., 2. Mai (in 152 Tagen)“, „Termine zuletzt geprüft:
  30. Nov. 2026“, „Liste“, „mit dem Zug“, „bestätigt“, „Mai“, „egal“; Kalender „33 Rennen — …“,
  „MDMDFSS“, „Januar“; Detail „Sonntag, 6. Juni 2027 … Startgeld … 3,8 km … Website des Veranstalters“;
  TBA-Detail „Termin 2027 noch nicht bekannt — letztes Jahr: Sonntag, 31. Mai 2026“.
- Suche nach 43 englischen UI-Wörtern in Text, `aria-label`, `title`, `placeholder`, `alt` (ohne Eventdaten)
  auf Deutsch: Liste, Kalender, Karte, Detail — keine Treffer.
- Umschalten DE/EN ohne Reload (gleiche Navigation), URL `?sort=fee&lang=de` bzw. `lang=en`;
  `localStorage` leer.
- Browsersprache `de-DE` ohne `?lang` → Deutsch, URL bleibt sauber.
- Schlüsselprüfung: fehlender und zusätzlicher Schlüssel in einer Kopie → Exit 1 mit Meldung.
- 375 px: kein horizontales Scrollen; Toolbar eingeklappt 118 px, „Filter (5)“; Hero DE zweizeilig.
- Keine JS-Fehler. `npm run build` grün.

Nicht übersetzt (Daten, ADR-0010): Fahrzeit-Text „… Zug“, Kursangaben, Notizen, Formate wie „cross“.
