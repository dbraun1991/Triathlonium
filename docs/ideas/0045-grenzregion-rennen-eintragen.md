# 0045: Grenzregion — Rennen bis 90 min eintragen (Recherche + Daten)

Status: Umgesetzt · Value: 6 · Stand: 2026-12-01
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

**2026-12-01, Runner.** **11 Rennen eingetragen, 2 wegen > 90 min ausgelassen.** Details und offene Punkte stehen
in `docs/data-review.md`, Abschnitt „Border region“.

| Rennen | Venue | Auto | 2026 | 2027 | Quelle | eingetragen |
|---|---|---|---|---|---|---|
| Lichtenvoordse Cross Triathlon (NL, cross) | Zwembad Meekenesch, Kerkhoflaan 5 | 62 min | – | 21.03. confirmed, 11. Ausg., Anmeldung ab 19.10.2026 | meekenesch.nl; Distanzen/Startgeld aus running.life | ja |
| Stadstriathlon Weert (NL) | Bassin Weert (Kanal) | 70 min | – (kein Datum beim Veranstalter) | 12.–13.06. confirmed | stadstriathlonweert.nl | ja |
| Triathlon Wijchen (NL) | Hoogeerd, Niftrik | 74 min | – | 27.06. confirmed | triathlonwijchen.nl | ja |
| Triathlon Eibergen (NL) | Berkel, Eibergen (Ortsmitte, genähert) | 75 min | – | 05.09. confirmed, 12. Ausg. | triathloneibergen.nl | ja |
| Gelreman (NL) | Rijkerswoerdse Plassen, Elst | 76 min | 22.08. confirmed | 28.08. confirmed, 8. Ausg. | gelreman.nl | ja |
| High Tech Triathlon (NL) | High Tech Campus Eindhoven | 76 min | 06.09. confirmed, 8. Ausg. | – (noch kein Termin) | hightechtriathlon.com | ja |
| Rijntocht (NL, cross) | Rhein, Renkum (Veerweg, genähert) | 80 min | – | 28.08. confirmed | rijntocht.nl | ja |
| Triathlon Stein (NL) | Hafen Stein | 81 min | – | 30.05. confirmed, Anmeldung seit 01.12.2026 | triathlon-stein.nl | ja |
| Nordhorner Triathlon (NI) | Bootsclub, Heseper Weg 52 | 86 min | – | 04.07. confirmed, Anmeldung 01.03.2027 18:00 | nordhorner-triathlon.de | ja |
| Stadstriatlon Zutphen (NL) | Vispoortgracht | 86 min | 13.09. **unverified** | – | Kalender (TrainerDay, intervals.icu) | ja |
| Triathlon Geldrop (NL) | unbekannt | – | 13.06. confirmed, 6. Ausg. | 19.06. confirmed, 7. Ausg. | triathlon-geldrop.nl | ja, ohne Koordinaten |
| Ostbelgien Triathlon (BE) | Wesertalsperre, Langesthal 164, Eupen | **96 min** | (02.08., ausgebucht) | (01.08.) | ostbelgientriathlon.be | **nein, > 90 min** |
| Ter Steege Triathlon Apeldoorn (NL) | Boschbad | **93 min** | (05.09., ausgebucht) | – | triathlonapeldoorn.nl | **nein, > 90 min** |

Geändert:
- `data/2026.json`: `new_events` Gelreman, High Tech, Geldrop, Zutphen. `researched` 2026-10-17 → 2026-12-01.
- `data/2027.json`: `updates` Gelreman und Geldrop (2027-Daten); `new_events` Lichtenvoorde, Weert, Eibergen, Wijchen,
  Rijntocht, Stein, Nordhorn.
- Alle neuen Ausgaben haben `region`, `changed` = 2026-12-01 und eine `note` mit Hinweis auf ADR-0025.
- Distanzen nach ADR-0011: 1/8 = Sprint, 1/4 = Kurz, Halb = Mittel. Mini, Kids, Langdistanz und „Eigenwijze“ sind
  weggelassen. Cross-Rennen haben `format: "cross"`.
- Kurstexte nutzen die deutschen Wasserwörter, die `swimType` kennt (Kanal, Baggersee, Hafen, Rhein, Vechtesee,
  Hallenbad).
- `data/organisers.json`: 10 Veranstalterseiten (Zutphen keine).
- `data/locations.json`: 10 Venues (Geldrop keine). Format wie bisher eine Zeile pro Venue.
- `data/travel-car.json`: neu erzeugt mit `node scripts/car-times.mjs` (wie in der Idee verlangt). Die
  bestehenden 46 Werte sind unverändert, 10 sind neu.
- `docs/data-review.md`: Abschnitt „Border region“.

Weitere Hinweise:
- Tageslizenz steht in der `note`, wo der Veranstalter sie nennt: Gelreman, Stein.
- Neue Rohidee **0047** (zuerst 0046): Die Schwimmart wird für Fluss, Teich, Gracht und niederländische Begriffe nicht erkannt
  (High Tech, Eibergen, Zutphen).
- Die Locatie-Seite von Geldrop wurde vom Berechtigungs-Classifier dieser Sitzung abgelehnt („Unsanctioned
  Communication“). Ich habe sie nicht anders abgerufen; deshalb hat Geldrop keine Venue.

Abrufe: Veranstalterseiten und Kalender über den web-fetch-Agenten, ≤ 1/s, keine Formulare. Geocoding über
Nominatim mit Wegwerf-Skript im Scratchpad, 1/s. OSRM über `car-times.mjs`.

Test: `npm run data:build` (57 Events) und `npm run build` grün (i18n 134 Schlüssel).

Im Browser (Chrome headless):
- Liste 2026: Badges 🇳🇱 bei Geldrop, Gelreman, High Tech, Zutphen.
- Liste 2027: 9 datierte Rennen mit Badge (Nordhorn mit „NI“). High Tech und Zutphen stehen unter „Date TBA“.
- Karte 2027: 41 Pins, keiner außerhalb der Startansicht.
- Screenshot (beschrieben): neue Pins bei Weert, Stein, Wijchen, Renkum/Elst, im Achterhoek und in Nordhorn, alle
  innerhalb des Ausschnitts.
- 375 px ohne seitliches Scrollen. Keine Konsolenfehler.
