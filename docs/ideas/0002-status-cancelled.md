# 0002: Status „cancelled“ für abgesagte Rennen

Status: Rohidee · Value: 4 [Vorschlag] · Stand: 2026-11-30
Quelle: Hauptsitzung, Re-Check 2026-10-17 (ITH-Hennesee 2026 wegen Hitzewarnung abgesagt)
Berührt: scripts/build-data.mjs, src/views.js, src/style.css, data/2026.json, docs/adrs/ (neue ADR)
Konflikte: ADR 0009 (kennt nur confirmed/tentative/unverified) — offen: braucht neue ADR auf Entscheidung des Users
Hängt ab von: –

## Idee

ITH-Hennesee 2026 (27 Jun) wurde abgesagt; die Daten zeigen es weiter als normales Rennen.
Ein vierter Status `cancelled` mit eigenem Badge (z. B. durchgestrichenes Datum) würde das
korrekt abbilden.

## Akzeptanzkriterien

(nach Entscheidung) Build akzeptiert `status: "cancelled"`; Badge-Stil in Liste, Kalender und
Detail; ITH 2026 als `cancelled` mit `source_url` der Absage-News; ADR-0016 verweist darauf.

## Offene Fragen

- Soll es den Status geben (neue ADR-0016)? Abgesagte Rennen anzeigen oder ausblenden?

## Umsetzung

(trägt der Runner ein)
