# 0002: Status „cancelled“ für abgesagte Rennen

Status: Umgesetzt · Value: 4 · Stand: 2026-11-30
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

Runner, 2026-11-30.

- `scripts/build-data.mjs`: `status: "cancelled"` ohne `source_url` lässt den Build scheitern
  (in `updates` und `new_events`); sonst wird der Status wie die anderen durchgereicht.
- `data/2026.json`: Update „ITH-Hennesee-Triathlon“ wie in den Kriterien, zusätzlich
  `"edition": 17` — sonst hätte das Update die Ausgabe-Nummer aus der Tabelle auf `null`
  gesetzt (gleiches Vorgehen wie bei Dortmund, „edition number kept from the spreadsheet“).
- `src/views.js`: Liste — Tag und Wochentag in `<s>`, Karte bekommt Klasse `cancelled`;
  Kalender — Tageszahl in `<s>` und Klasse `cancelled`, wenn **alle** Rennen des Tages
  abgesagt sind, Tooltip „(cancelled)“; Tagesdialog und Detaildialog zeigen das Badge
  `cancelled` (über die vorhandene `status()`-Funktion), Detail mit durchgestrichenem Datum.
  `status()` gibt den Wert jetzt über `esc()` aus.
- `src/style.css`: `.s-cancelled` (#c0392b, weiße Schrift, Kontrast ≈ 5,4:1, in beiden Themes
  gleich), `.card.cancelled .date` leicht abgeblendet.
- `docs/data-review.md`: Satz „Not recorded in the data …“ durch Verweis auf ADR-0016 ersetzt.

Prüfung:
- `npm run build` grün; `events.json` → ITH 2026 `status: cancelled`, Edition 17, Quelle und Notiz;
  `seed.sql` enthält die Zeile.
- In einer Datenkopie ohne `source_url` → `"ITH-Hennesee-Triathlon" is cancelled without source_url`.
- `renderList` / `renderCalendar` / `renderDay` / `renderDetail` in Node mit den echten Daten
  aufgerufen: durchgestrichenes Datum und Badge `cancelled` in allen vier; andere 2026-Rennen ohne `<s>`.
- Im Browser nicht geprüft (Darstellung von `<s>` im Datumskasten und im Kalender, dunkles Theme).

Nicht in den Kriterien, nicht geändert: D1 speichert keine `note` (vorbestehend, gilt für alle
Editionen); der „Next up“-Countdown prüft den Status nicht → Rohidee 0006.
