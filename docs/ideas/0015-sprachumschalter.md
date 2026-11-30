# 0015: Sprachumschalter EN/DE

Status: Agent Ready · Value: 5 · Stand: 2026-12-01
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

(trägt der Runner ein)
