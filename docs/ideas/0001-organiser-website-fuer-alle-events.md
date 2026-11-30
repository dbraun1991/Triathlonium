# 0001: Organiser-Website für alle Events

Status: Umgesetzt · Value: 6 · Stand: 2026-11-30
Quelle: Hauptsitzung, Re-Check 2026-11-30 (docs/data-review.md)
Berührt: data/organisers.json (neu), scripts/build-data.mjs, README.md, agents.md
Konflikte: ADR 0006 (Basisdatei nicht umbauen) — gelöst: URLs in eigener Datei `data/organisers.json`, Basisdatei bleibt unverändert (User, 2026-11-30)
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
- README-Tabelle „The data“ und agents.md (Data flow) nennen die neue Datei. `npm run build` grün.

## Offene Fragen

– (entschieden 2026-11-30: eigene Datei)

## Umsetzung

Runner, 2026-11-30.

- `data/organisers.json` (neu): 37 Einträge. Die 13 „Working organiser URLs“ aus
  `docs/data-review.md` (mit `https://` ergänzt) plus die Veranstalter-`source_url`s aus
  `data/2027.json`. Ausgelassen: Zeitung/Aggregator/Radio (Sassenberg die-glocke.de, Borken
  running.life, IRONMAN Duisburg radioduisburg.de). Bei zwei Veranstalter-News-Artikeln nur die
  Startseite genommen (Harsewinkel `trispeed.de/`, Köln `koeln-triathlon.com/`), Bochum nach der
  data-review-Liste als Startseite.
- `scripts/build-data.mjs`: liest `data/organisers.json` nach den Overlays; unbekannter Name →
  Build-Fehler. Ein explizites `url` (in `new_events` oder `updates`) hat Vorrang; ein neues Event
  ohne beides fällt wie bisher auf seine `source_url` zurück.
- `README.md` (Tabelle „The data“) und `agents.md` (Data flow) nennen die Datei.

Prüfung:
- `npm run build` grün (46 Events).
- `public/data/events.json`: jedes Event aus `organisers.json` hat genau diese `url` (Skript-Vergleich);
  38 von 46 Events haben jetzt eine URL.
- Unbekannter Name in einer Kopie der Daten → `organisers.json: unknown event "Gibtsnicht"`.
- Vorrang: in einer Kopie `url` bei Enni-Triathlon Moers gesetzt → diese URL landet im Output.
- `git diff data/triathlons-nrw-2026.json` leer.
- Button im Detaildialog: `src/views.js:82` rendert ihn bei gesetztem `url`; im Browser nicht geprüft.

Nicht abgedeckt (nicht in den Kriterien): ohne URL bleiben Aquarius-(Wo)Man, IRONMAN 70.3 Duisburg,
Riesenbeck, Sassenberg, Siegburg, Borken, Minden und Sparkassen-Triathlon Dortmund — für Dortmund
stünde `sparkassen-triathlon-dortmund.de` als `source_url` in `data/2026.json`.
