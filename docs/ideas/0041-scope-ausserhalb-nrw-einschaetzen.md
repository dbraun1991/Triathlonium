# 0041: Einschätzung — Rennen außerhalb NRWs aufnehmen? (Recherche + Bewertung, kein Code)

Status: Umgesetzt · Value: 5 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („würdest du weitere hinzuziehen (außerhalb NRWs) wenn ja, welche? Gib dem runner eine aufgabe dies einzuschätzen“)
Berührt: docs/scope-beyond-nrw-review.md (neu), docs/ideas/0041-scope-ausserhalb-nrw-einschaetzen.md. **Keine** Änderung an `data/`, `src/`, `scripts/` oder ADRs.
Konflikte: ADR-0011 (Scope: nur NRW) — keiner für diese Idee, sie ändert nichts; eine spätere Erweiterung braucht ein neues ADR auf Entscheidung des Users
Hängt ab von: –

## Idee

Der Scope ist heute „NRW“ (ADR-0011). Für jemanden in Duisburg-Neudorf am Westrand von NRW liegen
aber Rennen in den Niederlanden oder in Niedersachsen/Rheinland-Pfalz oft näher als Ostwestfalen
oder das Siegerland. Dieser Task stellt fest, **welche Rennen dazukämen**, **was es kostet** und
schlägt eine Variante vor. Entscheiden tut der User; danach schreibt die Hauptsitzung ADR und
Umsetzungs-Ideen (wie bei 0010 und 0032).

Hypothese der Hauptsitzung (zu prüfen, nicht zu übernehmen): Ein **Fahrzeit-Radius** (z. B. ≤ 90 min
Auto ab Neudorf) passt besser zum Zweck der Seite als die Landesgrenze; Kandidaten vor allem
niederländische Grenzregion (Limburg, Gelderland, Overijssel) und das westliche Niedersachsen
(Emsland, Grafschaft Bentheim, Osnabrück).

## Akzeptanzkriterien

**Kandidaten finden**
- Gesucht werden Swim–Bike–Run-Rennen mit Sprint-, Kurz- oder Mitteldistanz (Regeln von ADR-0011
  sonst unverändert: keine Duathlons, Aquathlons, Swim-Runs, Kinder-/Fun-Events; Cross erlaubt).
- Gebiete: Niederlande, Belgien (Provinzen Limburg, Lüttich/Ostbelgien), Niedersachsen,
  Rheinland-Pfalz, Hessen — jeweils nur, was **≤ 120 min Auto** ab Duisburg-Neudorf (51.4260, 6.7910)
  liegen könnte.
- Zum **Finden** dürfen Verbandskalender und Aggregatoren genutzt werden (z. B. Kalender der DTU und
  der Landesverbände, NTB/triathlonbond.nl, Belgian Triathlon). Termine daraus gelten nur als
  Hinweis; für die Tabelle zählt die Veranstalterseite, wenn erreichbar (ADR-0009). Nichts raten.
- Fahrzeit je Kandidat per OSRM wie `scripts/car-times.mjs` (gleicher Server, höchstens 1 Anfrage/s,
  generischer User-Agent), aber **mit einem Wegwerf-Skript im Scratchpad**, nicht im Repo. Das
  Skript `car-times.mjs` und `data/travel-car.json` werden nicht angefasst.
- Höchstens 1 Seitenabruf pro Sekunde, keine Formulare, keine Logins.

**Bericht** `docs/scope-beyond-nrw-review.md` (Englisch wie `design-review.md`)
- Tabelle aller Kandidaten: Name, Ort, Land/Bundesland, Distanzen, Termin 2026/2027 (mit Quelle
  und „organiser“ / „calendar only“), Auto-Minuten und km, Sprache der Website.
- Zum Vergleich: Wie viele **heutige NRW-Rennen** liegen über 90 bzw. 120 min? (aus `events.json`)
- Varianten mit Anzahl zusätzlicher Rennen je Variante:
  - **A** NRW bleibt (Status quo)
  - **B** NRW + alles außerhalb bis 60 / 90 / 120 min Auto (drei Stufen nennen)
  - **C** NRW + nur deutsche Nachbarländer bis 90 min (ohne Ausland)
  - weitere eigene Varianten erlaubt
- Je Variante die Folgen, mit betroffenen Dateien:
  - Name/Hero/Titel („NRW“), README, ADR-0011
  - Karte: `MAP_BOUNDS` (build-data, `src/map.js`, `scripts/mkmap.py`), statisches Bild
    `public/map-nrw.jpg`, ob die Startansicht noch passt
  - Daten: Basisdatei ist NRW (nicht umbauen); wie neue Rennen als `new_events` in die Overlays
    kämen; zusätzlicher Recherche-Aufwand pro Jahr (Anzahl Seiten)
  - Sprache: niederländische/französische Rennnamen und Orte (ADR-0010: Namen bleiben original)
  - Startpass/Tageslizenz im Ausland: nur als Hinweis, wenn die Veranstalterseite es nennt
  - Ob ein Filter „Region/Land“ nötig wird oder der Fahrzeit-Regler reicht
- Am Ende **eine Empfehlung** mit Begründung und den offenen Entscheidungen für den User.
  Der Runner entscheidet nichts, legt keine Umsetzungs-Idee an und schreibt kein ADR.

**Abschluss**
- Status `Umgesetzt`, im Index „Ergebnis: Empfehlung X, wartet auf User-Entscheidung“.
- Sind weniger als die Hälfte der Kalender-/Veranstalterseiten erreichbar: Bericht trotzdem mit dem,
  was da ist, und die Lücke klar benennen.
- Arbeitsbaum außer den zwei Dateien oben (plus Index) sauber. `npm run build` grün (unverändert).

## Offene Fragen

–

## Umsetzung

**2026-12-01, Runner.** Ergebnis: [docs/scope-beyond-nrw-review.md](../scope-beyond-nrw-review.md), auf Englisch.
**Empfehlung B90** (NRW bleibt vollständig, dazu Rennen außerhalb bis 90 min Auto). Das wartet auf die Entscheidung
des Users. Keine Änderung an `data/`, `src/`, `scripts/` oder ADRs; kein ADR, keine Umsetzungs-Idee.

Vorgehen:
- **Kandidaten** aus den running.life-Regionskalendern: Gelderland, Overijssel, Limburg NL, Utrecht, Niedersachsen,
  Rheinland-Pfalz, Hessen, Belgien (alle Seiten).
  - Noord-Brabant lieferte HTTP 404; ersatzweise per Websuche.
  - Weitere Suchen: Nijmegen/Arnhem/Winterswijk, Emsland, Ostbelgien, Westerwald.
  - Ergebnis: 47 Triathlons mit Sprint-, Kurz- oder Mitteldistanz.
- **Fahrzeiten:** Wegwerf-Skript im Scratchpad (Nominatim-Geocode des Orts, dann OSRM wie `car-times.mjs`;
  ≤ 1 Anfrage/s, generischer User-Agent).
  - Ergebnis: 0 Rennen ≤ 60 min, 14 bei 61–90 min, 23 bei 91–120 min, 10 über 120 min.
- **Veranstalterprüfung** der 14 Rennen ≤ 90 min:
  - 8 bestätigt: Weert, High Tech Triathlon, Gelreman, Nordhorn, Apeldoorn, Wijchen, Eibergen, Rijntocht.
  - 4 nicht erreichbar oder falsche Domain: Stein, Ostbelgien, Lichtenvoorde, Geldrop.
  - 2 nicht abgerufen: Zutphen, Holten.
  - Mehr als die Hälfte war erreichbar. Die Lücke ist im Bericht benannt, alles andere ist „calendar only“.
- **Vergleich NRW** (`events.json`): 14 der 46 NRW-Rennen liegen über 90 min, 4 über 120 min.
- **Varianten** mit Zahlen:
  - A: 0 zusätzliche Rennen.
  - B60: 0.
  - B90: 14 (12 NL, 1 DE, 1 BE).
  - B120: 37.
  - C (nur deutsche Nachbarländer): 1 bei 90 min, 6 bei 120 min.
  - D (Radius statt Grenze): +14 / −14.
- **Folgen** mit Dateien: Name/Texte, `MAP_BOUNDS` West 5,85 → ≈ 5,3, Kartenbild, `new_events`, Rechercheaufwand,
  Sprache, Tageslizenz, Filter.
- Am Ende stehen 6 offene Entscheidungen für den User.

Test: `npm run build` grün (unverändert). Arbeitsbaum: nur der Bericht, diese Datei und der Index geändert.
Das Wegwerf-Skript liegt außerhalb des Repos.
