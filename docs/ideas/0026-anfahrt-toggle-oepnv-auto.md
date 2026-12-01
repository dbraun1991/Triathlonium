# 0026: Anfahrt umschaltbar — Auto (Standard) oder ÖPNV

Status: Klärung nötig · Value: 5 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („anfahrt toggle (öffi/auto) .. startpunkt bleibt gleich .. default bleibt auto“) · [ADR-0023](../adrs/0023-travel-mode-toggle-car-transit.md)
Berührt: scripts/transit-times.mjs (neu), data/travel-transit.json (neu), scripts/build-data.mjs, migrations/0007_transit.sql (neu), worker/src/index.js, src/data.js, src/main.js, src/views.js, src/map.js, src/util.js, src/i18n.js, src/style.css, index.html, agents.md, README.md
Konflikte: ADR 0022 (überall Auto, Zug nur im Detail) — gelöst: [ADR-0023](../adrs/0023-travel-mode-toggle-car-transit.md), Umschalter mit Auto als Standard, Zugzeile aus der Tabelle entfällt
Hängt ab von: Idee 0023 (Autozeiten, `travel`-Feld, Detailzeilen), Idee 0024 (Karten-Färbung, folgt dem Modus), Idee 0025 (Home-Konstante)

## Idee

Ein Umschalter „🚗 Car | 🚆 Transit“ wählt, welche Anfahrtszeit die Seite zeigt. Startpunkt ist
für beide Duisburg-Neudorf. Auto bleibt Standard. Die ÖPNV-Zeiten berechnet ein Skript einmal, wie
die Autozeiten (Regeln laut ADR-0023).

## Akzeptanzkriterien

**Skript und Daten**
- `scripts/transit-times.mjs` (Node, keine Abhängigkeit, `fetch`), Aufbau wie `car-times.mjs`
  (Kopfkommentar, generischer User-Agent ohne persönliche Daten, höchstens 1 Anfrage/s, nur von Hand,
  nie im Build/CI). Für jedes Event in `data/locations.json`:
  `https://v6.db.transport.rest/journeys?from.latitude=51.4260&from.longitude=6.7910&from.address=Duisburg-Neudorf&to.latitude={lat}&to.longitude={lon}&to.address={Eventname}&arrival={ISO}&results=3&stopovers=false`.
  `arrival` = 09:00 Europe/Berlin am **nächsten Sonntag nach dem Lauftag, der kein Feiertag in NRW
  ist**. Gewählt wird die Verbindung mit der kürzesten Dauer (erste Abfahrt bis letzte Ankunft,
  Fußwege inklusive).
- Ergebnis `data/travel-transit.json`, eingecheckt:
  `{ "reference": "YYYY-MM-DDT09:00", "events": { "<Eventname>": { "minutes": <ganzzahlig>, "transfers": <ganzzahlig> } } }`,
  nach Name sortiert. Findet die API keine Verbindung: `null` für das Event (kein Raten).
  Der Runner führt das Skript einmal aus und checkt die Datei ein.
- Plausibilitätscheck im Bericht: drei Stichproben (z. B. Moers, Aachen, Bielefeld) mit Minuten
  und Umstiegen; Anzahl der `null`-Events nennen. Rad-nahe Events (Idee 0023, `BIKE_KM`) werden nicht
  abgefragt, fehlen in der Datei und zeigen in beiden Modi „🚲 by bike“ (gleiches Verhalten bei
  Filter, Sortierung und Detail wie in 0023; Karte: dunkelste Stufe).
- Ist die API nicht erreichbar oder liefert für mehr als 10 Events Fehler: zurücksetzen,
  `Klärung nötig` mit der Fehlermeldung, Entwurf nach `.runner/`.

**build-data, D1, Worker**
- Jedes Event bekommt `transit: { minutes, transfers }` (oder `null`). `build-data` bricht ab bei
  Events mit Koordinaten ohne Schlüssel in `travel-transit.json` und bei unbekannten Namen.
  Das Referenzdatum steht als `transit_reference` einmal oben im JSON bzw. in der Worker-Antwort,
  neben `researched`.
- Das Feld `train` aus Idee 0023 bleibt im JSON und in D1, wird aber nirgends mehr angezeigt
  (Basisdatei unverändert, ADR-0006).
- `migrations/0007_transit.sql` fügt `transit_min`, `transit_transfers` hinzu, `seed.sql` füllt sie,
  der Worker liefert `transit` und `transit_reference` mit (gleiche Form wie das statische JSON).
  Keine `db:*`-Skripte ausführen.

**Umschalter**
- Im Toolbar ein Segment-Umschalter mit zwei Knöpfen „🚗 Car“ / „🚆 Transit“ (DE „🚗 Auto“ /
  „🚆 ÖPNV“), `aria-pressed`, per Tastatur bedienbar. Standard: Auto. Auf dem Handy (375 px) Teil
  des „Filters (n)“-Bereichs aus Idee 0014, ohne horizontales Scrollen; zählt **nicht** als aktiver
  Filter.
- Zustand im Link: `mode=transit`, nur wenn nicht Auto, per `replaceState` (wie Idee 0016).
  Kein `localStorage`. Unbekannter Wert = Auto.

**Was der Modus steuert**
- Karten/Liste und Tagesdialog: Auto „🚗 62 km · 0:45“ (wie 0023), ÖPNV „🚆 1:20 · 2×“
  (Umstiege; bei 0 Umstiegen „direct“ / DE „direkt“). Kein Wert: „—“.
- Filter: Label „Max drive“ bzw. „Max transit“ (DE „Max. Fahrzeit (Auto)“ / „Max. Fahrzeit (ÖPNV)“),
  gleiche Spanne/Stufen und Parameter `travel`; er filtert nach den Minuten des aktiven Modus.
  Events ohne Wert im aktiven Modus fallen bei gesetztem Filter heraus (wie heute ohne Fahrzeit).
- Sortierung „Travel“ nach den Minuten des aktiven Modus, Events ohne Wert ans Ende.
- Falls Idee 0029 schon umgesetzt ist: Das Fahrzeit-Diagramm, das rechte Ende des Reglers und die
  Trefferzahl folgen dem aktiven Modus. Ein Wert über dem neuen rechten Ende rastet dort ein.
- Karte (Idee 0024): Färbung und Legende nach dem aktiven Modus, gleiche Stufen und Farben;
  Legendentitel „Drive time:“ bzw. „Transit time:“ (DE „Fahrzeit:“ / „ÖPNV-Zeit:“). Hover-Label
  zeigt die Zeit des aktiven Modus mit Emoji. Die km-Ringe bleiben unverändert.
- Detaildialog zeigt immer beide Zeilen: „By car“ und „By public transport“ (DE „Mit dem Auto“ /
  „Mit ÖPNV“), letztere „1:20 · 2 transfers“ (DE „2 Umstiege“, Einzahl beachten) bzw. „—“. Die
  Zeile „By train“ mit dem Tabellentext aus 0023 entfällt. Darunter klein: „Public transport: arrival
  by 9:00 on a Sunday, timetable of {date}“ (DE entsprechend), Datum in der Locale formatiert.

**Doku und Prüfung**
- `agents.md` (Datenfluss, Modultabelle mit `transit-times.mjs`, URL-Parameter `mode`, Schritt
  „neues Event → auch `transit-times.mjs` laufen lassen“, ADR-Bereich 0001–0023) und `README.md`
  (Features, teilbare Links, Datenquelle DB/transport.rest mit Hinweis auf Referenzsonntag).
- Im Browser geprüft: Umschalten in Liste, Filter, Sortierung, Karte und Detail; Link mit
  `mode=transit` öffnet direkt im ÖPNV-Modus; 375 px ohne horizontales Scrollen. Ist kein Browser
  verfügbar, im Bericht „im Browser nicht geprüft“ vermerken. Das ist kein Grund für Rot.
- Falls Idee 0019 (FR/ES) schon umgesetzt ist: neue Texte auch in `fr` und `es`. Sonst nur `en` und `de`.
- `npm run build` grün.

## Offene Fragen

- **Runner, 2026-12-01: ÖPNV-API nicht erreichbar.** Vor dem Beanspruchen eine einzelne Testanfrage
  (nur Koordinaten, generischer User-Agent):
  - Node `fetch` → `fetch failed`
  - `curl https://v6.db.transport.rest/…` → `curl: (6) Could not resolve host: v6.db.transport.rest`
  - Auch `db.transport.rest` und `v5.db.transport.rest` lösen per DNS nicht auf. Andere Hosts
    (z. B. `router.project-osrm.org`) sind erreichbar, das Netz selbst geht also.
  - Es wurde nichts geändert, beansprucht oder zurückgesetzt, und es gibt keinen Entwurf (keine
    einzige Antwort der API).
  - Möglichkeiten (Entscheidung User, berührt ADR-0023, das den Dienst nennt):
    (a) später erneut versuchen, falls der Dienst nur vorübergehend weg ist;
    (b) einen anderen Dienst nehmen, z. B. eine selbst gestartete `db-rest`-Instanz (`hafas-client`)
        oder die EFA-Schnittstelle des VRR. Dafür braucht es ein neues/ergänzendes ADR und angepasste
        Kriterien (URL, Antwortformat);
    (c) die Idee zurückstellen.

## Umsetzung

(trägt der Runner ein)
