# 0001: Organiser-Website für alle Events

Status: Rohidee · Value: 6 [Vorschlag] · Stand: 2026-11-30
Quelle: Hauptsitzung, Re-Check 2026-11-30 (docs/data-review.md)
Berührt: data/organisers.json (neu), scripts/build-data.mjs, docs/adrs/0006 (nur Verweis), README.md
Konflikte: ADR 0006 (Basisdatei nicht umbauen) — gelöst: [Vorschlag] URLs in eigener Datei `data/organisers.json`, Basisdatei bleibt unverändert
Hängt ab von: –

## Idee

Die 43 Events aus der Tabelle haben kein `url`. Der Detaildialog zeigt den Button
„Organiser website ↗“ (`src/views.js:82`) deshalb nur bei den 3 neuen Events. Beim Re-Check
2026-11-30 wurden funktionierende Veranstalter-URLs gefunden (Liste in `docs/data-review.md`).
Die sollen in die Daten, damit Nutzer und der nächste Re-Check sie direkt haben.

## Akzeptanzkriterien

- Neue Datei `data/organisers.json`: `{ "<Eventname wie in der Basisdatei>": "https://…" }`,
  befüllt mit allen in `docs/data-review.md` (Abschnitt Re-check 2026-11-30, „Working organiser
  URLs“) genannten URLs plus den Organiser-Domains, die schon als `source_url` in
  `data/2027.json` stehen (nur Startseite/Event-Seite des Veranstalters, keine Zeitungs- oder
  Aggregator-Links).
- `scripts/build-data.mjs` liest die Datei und setzt `url` für die Basis-Events. Ein Name, der
  kein Event trifft, lässt den Build scheitern (wie bei Overlays).
- `url` eines `new_events`-Eintrags hat Vorrang vor `organisers.json`.
- `public/data/events.json` enthält danach für jedes gelistete Event `url`; im Detaildialog
  erscheint der Button.
- `data/triathlons-nrw-2026.json` bleibt unverändert.
- README-Tabelle „The data“ nennt die neue Datei. `npm run build` grün.

## Offene Fragen

- Eigene Datei (Vorschlag) oder `url` direkt in die Basisdatei schreiben?

## Umsetzung

(trägt der Runner ein)
