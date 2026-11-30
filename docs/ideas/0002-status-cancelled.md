# 0002: Status „cancelled“ für abgesagte Rennen

Status: Agent Ready · Value: 4 · Stand: 2026-11-30
Quelle: Hauptsitzung, Re-Check 2026-10-17 (ITH-Hennesee 2026 wegen Hitzewarnung abgesagt)
Berührt: scripts/build-data.mjs, src/views.js, src/style.css, data/2026.json, docs/data-review.md
Konflikte: ADR 0009 (kennt nur confirmed/tentative/unverified) — gelöst: [ADR-0016](../adrs/0016-cancelled-status.md) (User, 2026-11-30: anzeigen, durchgestrichen)
Hängt ab von: –

## Idee

ITH-Hennesee 2026 (27 Jun) wurde abgesagt; die Daten zeigen es weiter als normales Rennen.
Ein vierter Status `cancelled` mit eigenem Badge (z. B. durchgestrichenes Datum) würde das
korrekt abbilden.

## Akzeptanzkriterien

- `scripts/build-data.mjs` akzeptiert `status: "cancelled"` und lässt den Build scheitern, wenn
  dabei `source_url` fehlt.
- Liste, Kalender und Detaildialog: Datum durchgestrichen, Badge `cancelled` statt des
  Vertrauens-Badges; eigener Badge-Stil in `src/style.css` (hell und dunkel lesbar).
- `data/2026.json` → `updates` → „ITH-Hennesee-Triathlon“: `date` 2026-06-27, `status`
  `cancelled`, `source_url` https://www.ith.com/en/news/cancellation-of-the-17th-ith-hennesee-triathlon/,
  `note` „Cancelled by the organiser because of a DWD heat warning.“
- In `docs/data-review.md` (Re-check 2026-10-17) den Satz „Not recorded in the data …“ durch
  einen Verweis auf ADR-0016 ersetzen.
- `npm run build` grün.

## Offene Fragen

– (entschieden 2026-11-30, ADR-0016)

## Umsetzung

(trägt der Runner ein)
