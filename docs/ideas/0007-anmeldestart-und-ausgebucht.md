# 0007: Anmeldestart und „Sold out“ je Rennen

Status: Umgesetzt · Value: 8 · Stand: 2026-11-30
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

Runner, 2026-11-30.

- `scripts/build-data.mjs`: `registration()` prüft und übernimmt `registration_opens` (gültiges
  `YYYY-MM-DD`) und `sold_out` (nur `true`) aus `updates` und `new_events`; die Felder stehen nur
  dann in der Edition, wenn sie gesetzt sind. `seed.sql`: `editions` mit 8 Werten
  (`registration_opens`, `sold_out` 1/NULL).
- `migrations/0003_registration.sql` (neu): zwei `ALTER TABLE editions ADD COLUMN`.
- `worker/src/index.js`: gibt beide Felder nur bei gesetztem Wert zurück — gleiche Form wie das JSON.
- `data/2027.json`: `registration_opens` bei Hagen, Oelde, Covestro, Wesel; `sold_out: true` bei
  IRONMAN 70.3 Duisburg und Möhnesee; Willich unverändert.
- `src/views.js`: Badges „Sold out“ und „Registration opens Tue 1 Dec“ (nur wenn das Datum nach heute
  liegt, `fmtDate`-Standardformat, über `esc()`) in Liste, Tagesdialog des Kalenders und Detaildialog;
  Kalender-Tooltip mit „(sold out)“ wie bei „(cancelled)“.
- `src/style.css`: `.s-soldout` (#6c3483) und `.s-reg` (#0f766e), weiße Schrift, in beiden Themes gleich.
- `agents.md`: neuer Schritt 5 (Regeln aus ADR-0017), folgende Schritte umnummeriert.
- `README.md`: Zeile in „The data“.

Prüfung:
- `npm run build` grün; `events.json` enthält genau die 6 Einträge; `seed.sql` hat die neuen Spalten.
- In Datenkopien scheitert der Build bei `"1.12.2026"`, `sold_out: false` und `sold_out: "yes"`.
- Worker mit Fake-D1: Edition mit Werten → `registration_opens` + `sold_out: true`; ohne → keine Schlüssel.
- Ansichten in Node mit echten Daten: Liste 2× „Sold out“, 4× „Registration opens …“; Tagesdialog,
  Detail und Kalender-Tooltip wie oben; vergangenes `registration_opens` erscheint nicht.
- Im Browser nicht geprüft (Aussehen der Badges, dunkles Theme). `db:*` nicht ausgeführt.
