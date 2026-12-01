# 0045: Grenzregion — Rennen bis 90 min eintragen (Recherche + Daten)

Status: Agent Ready · Value: 6 · Stand: 2026-12-01
Quelle: User, 2026-12-01 (Scope B90; Rennen ohne Veranstalterseite als `unverified`) · [ADR-0025](../adrs/0025-scope-nrw-plus-border-region-90-min.md) · Kandidaten aus [scope-beyond-nrw-review.md](../scope-beyond-nrw-review.md)
Berührt: data/2026.json, data/2027.json, data/locations.json, data/organisers.json, data/travel-car.json, docs/data-review.md
Konflikte: –
Hängt ab von: Idee 0044 (Feld `region`, Kartenausschnitt)

## Idee

Die 13 Kandidaten aus dem Bericht (B90, ohne das zweifelhafte Smiley Sprint Winterswijk) nach dem
Recherche-Protokoll in `agents.md` eintragen.

Kandidaten: Cross Triathlon Lichtenvoorde, Triathlon Geldrop, Stadstriathlon Weert, Triathlon
Eibergen, High Tech Triathlon (Eindhoven), Triathlon Wijchen, Gelreman Triatlon, Rijntocht, Triathlon
Stein, Triathlon Apeldoorn, Stadstriatlon Zutphen, Ostbelgien Triathlon (Eupen), Nordhorner Triathlon.

## Akzeptanzkriterien

**Vorgehen** (Recherche-Protokoll `agents.md`, ADR-0009/0011/0017/0019/0024/0025)
- Für jeden Kandidaten zuerst erneut die **Veranstalterseite** suchen (der Bericht fand für Stein,
  Lichtenvoorde, Geldrop, Eupen keine; Zutphen nicht abgerufen).
- **Venue-Koordinaten** in `data/locations.json`, dann `node scripts/car-times.mjs` (für neue Venues).
  Liegt die gemessene Autozeit **über 90 min**: Rennen nicht eintragen (Koordinaten/Autozeit wieder
  entfernen) und in `docs/data-review.md` mit Minuten nennen.
- Eintrag als `new_events` im Overlay des jeweiligen Jahres (2026: vergangene Ausgabe, wenn belegt;
  2027: nächste Ausgabe), mit `region` (`NL`, `BE`, `NI`), Distanzen nach ADR-0011 (Mini/„1/16“
  weglassen, „1/8“ = Sprint, „1/4“ = Kurz, Mittel = Mittel), Startgeld, wenn genannt, `format: "cross"`
  bei Cross.
- `status`: `confirmed` nur mit Datum auf der Veranstalterseite. Nur Kalender: **`unverified`** mit
  Kalenderdatum und `note` („Date from race calendar <url>, organiser site not found“). Nichts raten;
  ohne jedes Datum das Jahr weglassen.
- `registration_opens`/`sold_out` wie in Idee 0031, wenn genannt. Tageslizenz nur in die `note`, wenn
  der Veranstalter sie nennt.
- `changed` = heute für jedes neue Rennen (ADR-0019), `researched` in den Overlays = heute.
- Organiser-URL in `data/organisers.json`, wenn gefunden.
- Höchstens 1 Abruf pro Sekunde, keine Formulare, keine Logins.

**Ergebnis**
- Tabelle im Bericht: Rennen, Venue, Autozeit, Status je Jahr, Quelle, eingetragen ja/nein (Grund).
- `docs/data-review.md`: Abschnitt „Border region“ mit offenen Punkten (unverified, ohne Distanzen,
  > 90 min ausgelassen).
- `npm run data:build` und `npm run build` grün. Im Browser kurz geprüft: Badges, Karte zeigt die
  Pins innerhalb des Ausschnitts.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
