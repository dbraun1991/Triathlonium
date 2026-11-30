# 0007: Anmeldestart und „Sold out“ je Rennen

Status: Agent Ready · Value: 8 · Stand: 2026-11-30
Quelle: User, 2026-11-30 (Re-Check fand viele Anmeldestarts und ausgebuchte Rennen)
Berührt: scripts/build-data.mjs, migrations/0003_registration.sql (neu), worker/src/index.js, src/views.js, src/style.css, data/2027.json, agents.md, README.md
Konflikte: ADR 0009 (Quellenregel) — gelöst: [ADR-0017](../adrs/0017-registration-opens-and-sold-out.md) folgt derselben Regel
Hängt ab von: –

## Idee

Beliebte Rennen sind in Stunden voll (IRONMAN 70.3 Duisburg 2027 in 24 h). Wer die Seite nutzt,
soll sehen, wann die Anmeldung öffnet und was schon ausgebucht ist. Felder laut ADR-0017.

## Akzeptanzkriterien

- `build-data` übernimmt `registration_opens` (muss gültiges `YYYY-MM-DD` sein, sonst scheitert der
  Build) und `sold_out` (nur `true` erlaubt) aus Overlay-Editionen in `events.json` und `seed.sql`.
- Migration `migrations/0003_registration.sql`: zwei nullable Spalten auf `editions`
  (`registration_opens TEXT`, `sold_out INTEGER`). Worker gibt beide zurück, gleiche Form wie das
  statische JSON. `db:*`-Skripte werden nicht ausgeführt.
- Daten in `data/2027.json` (Quellen stehen schon in `source_url`/`note` bzw. `docs/data-review.md`,
  Abschnitt Re-check 2026-11-30):
  - `registration_opens`: Hagener IINJOY 2026-12-01, Oelder 2026-12-23, Covestro 2027-01-01,
    Weseler 2027-02-01.
  - `sold_out: true`: IRONMAN 70.3 Duisburg, BHTC Moehnesee Triathlon.
  - Willich („voraussichtlich ab 1. März“) bekommt **kein** `registration_opens`.
- Liste, Kalender-Eintrag und Detaildialog: Badge „Sold out“; solange `registration_opens` in der
  Zukunft liegt, Hinweis „Registration opens <Datum>“ (Datumsformat wie sonst). Sonst nichts.
  Badges in hell und dunkel lesbar.
- `agents.md`, „Adding or updating dates“: Schritt ergänzt, Anmeldestart und Ausgebucht-Status mit
  aufzunehmen (Regeln aus ADR-0017). README nennt die Felder kurz bei „The data“.
- Strings über `esc()`; `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
