# 0026: Anfahrt umschaltbar — Auto (Standard) oder ÖPNV

Status: Agent Ready · Value: 2 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („anfahrt toggle (öffi/auto) .. startpunkt bleibt gleich .. default bleibt auto“) · [ADR-0023](../adrs/0023-travel-mode-toggle-car-transit.md)
Berührt: scripts/transit-times.mjs (neu), data/travel-transit.json (neu), scripts/build-data.mjs, migrations/0007_transit.sql (neu), worker/src/index.js, src/data.js, src/main.js, src/views.js, src/map.js, src/util.js, src/i18n.js, src/style.css, index.html, agents.md, README.md
Konflikte: ADR 0022 (überall Auto, Zug nur im Detail) — gelöst: [ADR-0023](../adrs/0023-travel-mode-toggle-car-transit.md), Umschalter mit Auto als Standard, Zugzeile aus der Tabelle entfällt · Idee 0034 (Regler als Min/Max-Bereich, Beschriftung ohne „Max“, `travelmin=`) · Idee 0029/0034 (Events ohne Fahrzeit bleiben sichtbar) · Idee 0027/0037 (Tabellenspalte Travel, Filter in km) · Idee 0038 (Karte: Fahrzeit als Form, Farbe immer Orange)
Hängt ab von: Idee 0023 (Autozeiten, `travel`-Feld, Detailzeilen), Idee 0024 (Karten-Färbung, folgt dem Modus), Idee 0025 (Home-Konstante)

## Idee

Ein Umschalter „🚗 Car | 🚆 Transit“ wählt, welche Anfahrtszeit die Seite zeigt. Startpunkt ist
für beide Duisburg-Neudorf. Auto bleibt Standard. Die ÖPNV-Zeiten berechnet ein Skript einmal, wie
die Autozeiten (Regeln laut ADR-0023).

## Akzeptanzkriterien

**Skript und Daten**
- `scripts/transit-times.mjs` (Node, keine Abhängigkeit, `fetch`), Aufbau wie `car-times.mjs`
  (Kopfkommentar, generischer User-Agent ohne persönliche Daten, höchstens 1 Anfrage/s, nur von Hand,
  nie im Build/CI). Für jedes Event in `data/locations.json` eine Verbindung von Duisburg-Neudorf
  (51.4260, 6.7910) zu den Koordinaten des Events.
  `arrival` = 09:00 Europe/Berlin am **nächsten Sonntag nach dem Lauftag, der kein Feiertag in NRW
  ist**. Gewählt wird die Verbindung mit der kürzesten Dauer (erste Abfahrt bis letzte Ankunft,
  Fußwege inklusive).
- **Dienste in dieser Reihenfolge** (ADR-0023, überarbeitet 2026-12-01). Erst eine einzelne
  Testanfrage, dann der volle Lauf:
  1. **Transitous** (MOTIS): `https://api.transitous.org/api/v1/plan` mit `fromPlace`/`toPlace`
     als Koordinaten, Ankunftszeit (`arriveBy=true`). Die genauen Parameter aus der öffentlichen
     API-Doku von Transitous/MOTIS übernehmen.
  2. Wenn 1 nicht erreichbar ist oder für mehr als 10 Events Fehler liefert: **VRR EFA**
     `https://efa.vrr.de/standard/XML_TRIP_REQUEST2?outputFormat=rapidJSON` mit Start und Ziel als
     Koordinaten (`type_origin=coord`, WGS84) und Ankunftszeit (`itdTripDateTimeDepArr=arr`).
  3. Wenn auch 2 scheitert: **Näherung** mit `node scripts/transit-times.mjs --approx` (kein Netz):
     `minutes` = Zugzeit aus der Basisdatei (`train.minutes`, ab Duisburg Hbf) **+ 10**,
     `transfers: null`, `approx: true`. Events ohne Zugzeit: `null`.
  Der benutzte Dienst steht im Skript-Kopf, als `"source"` in der Datei und in der README.
- Ergebnis `data/travel-transit.json`, eingecheckt:
  `{ "source": "transitous" | "vrr-efa" | "approx", "reference": "YYYY-MM-DDT09:00", "events": { "<Eventname>": { "minutes": <ganzzahlig>, "transfers": <ganzzahlig> } } }`,
  nach Name sortiert. Findet die API keine Verbindung: `null` für das Event (kein Raten).
  Der Runner führt das Skript einmal aus und checkt die Datei ein.
- Plausibilitätscheck im Bericht: drei Stichproben (z. B. Moers, Aachen, Bielefeld) mit Minuten
  und Umstiegen; Anzahl der `null`-Events nennen. Rad-nahe Events (Idee 0023, `BIKE_KM`) werden nicht
  abgefragt, fehlen in der Datei und zeigen in beiden Modi „🚲 by bike“ (gleiches Verhalten bei
  Filter, Sortierung und Detail wie in 0023; Karte: Kreis wie ≤ 30 min, Idee 0038).
- Scheitern beide Dienste, ist das **kein** Grund für `Klärung nötig`: dann gilt die Näherung (3).
  Im Bericht die Fehlermeldungen beider Dienste nennen. Bei der Näherung entfällt `reference`
  (`null`); der Plausibilitätscheck vergleicht die drei Stichproben mit der Autozeit.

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
  (Umstiege; bei 0 Umstiegen „direct“ / DE „direkt“). Kein Wert: „—“. Näherung: „🚆 ≈ 1:20“ ohne
  Umstiege.
- Filter (Bereichsregler aus Idee 0034): Label EN „Drive“ / „Transit“, DE „Fahrzeit“ / „ÖPNV-Zeit“,
  FR „Trajet“ / „Transports“, ES „Viaje“ / „Transporte“. **Beide Grenzen** (`travelmin=`, `travel=`)
  gelten für die Minuten des aktiven Modus und rasten beim Wechsel am rechten Ende ein. 🚲 zählt in
  beiden Modi als 0 min. Events ohne Wert im aktiven Modus **bleiben sichtbar** (wie heute, 0029/0034).
- Sortierung „Travel“ nach den Minuten des aktiven Modus, Events ohne Wert ans Ende.
- Tabelle (0027/0037): Zelle und Sortierung der Spalte Travel folgen dem aktiven Modus (ÖPNV
  „🚆 1:20 · 2×“). Der Spaltenfilter „max km“ bleibt an die Straßen-km gebunden und gilt in beiden Modi.
- Falls Idee 0029 schon umgesetzt ist: Das Fahrzeit-Diagramm, das rechte Ende des Reglers und die
  Trefferzahl folgen dem aktiven Modus. Ein Wert über dem neuen rechten Ende rastet dort ein.
- Karte (Ideen 0024/0038): **Form** der Pins und Legende nach dem aktiven Modus, gleiche Stufen
  (Farbe bleibt Orange); Kartenschalter heißt „Travel time“ (DE „Fahrzeit“, FR „Temps de trajet“,
  ES „Tiempo de viaje“); Legendentitel „Drive time:“ bzw. „Transit time:“ (DE „Fahrzeit:“ / „ÖPNV-Zeit:“). Hover-Label
  zeigt die Zeit des aktiven Modus mit Emoji. Die km-Ringe bleiben unverändert.
- Detaildialog zeigt immer beide Zeilen: „By car“ und „By public transport“ (DE „Mit dem Auto“ /
  „Mit ÖPNV“), letztere „1:20 · 2 transfers“ (DE „2 Umstiege“, Einzahl beachten) bzw. „—“. Die
  Zeile „By train“ mit dem Tabellentext aus 0023 entfällt. Darunter klein: „Public transport: arrival
  by 9:00 on a Sunday, timetable of {date}“ (DE entsprechend), Datum in der Locale formatiert.
  Bei der Näherung stattdessen „≈ 1:20“ und klein: „Estimate: train time from Duisburg Hbf + 10 min“
  (DE „Schätzung: Zugzeit ab Duisburg Hbf + 10 min“, FR/ES entsprechend).

**Doku und Prüfung**
- `agents.md` (Datenfluss, Modultabelle mit `transit-times.mjs`, URL-Parameter `mode`, Schritt
  „neues Event → auch `transit-times.mjs` laufen lassen“, ADR-Bereich 0001–0023) und `README.md`
  (Features, teilbare Links, Datenquelle laut `source` (Transitous / VRR EFA / Näherung) mit Hinweis auf Referenzsonntag).
- Im Browser geprüft: Umschalten in Liste, Filter, Sortierung, Karte und Detail; Link mit
  `mode=transit` öffnet direkt im ÖPNV-Modus; 375 px ohne horizontales Scrollen. Ist kein Browser
  verfügbar, im Bericht „im Browser nicht geprüft“ vermerken. Das ist kein Grund für Rot.
- Neue Texte in `en`, `de`, `fr`, `es` (Idee 0019 ist umgesetzt), i18n-Check grün.
- `npm run build` grün.

## Offene Fragen

–

**Entschieden (User, 2026-12-01, zu Runner-Frage (2)):** Vorschlag übernommen, das Karten-Kriterium oben gilt
in dieser Form: Im ÖPNV-Modus bestimmt die **ÖPNV-Zeit die Form** des Pins (Idee 0038, gleiche Grenzen 30/60/90 min,
🚲 = Kreis in beiden Modi, ohne Wert = Raute), Farbe bleibt Orange. Legende „Drive time:“ / „Transit time:“
(DE „Fahrzeit:“ / „ÖPNV-Zeit:“), `aria-label` nennt die Stufe des aktiven Modus. Der **Kartenschalter** heißt
neutral und folgt der Sprachauswahl: EN „Travel time“, DE „Fahrzeit“, FR „Temps de trajet“, ES „Tiempo de viaje“.
In die Kriterien eingearbeitet.

Verlauf:
- **Runner, 2026-12-01 (2):** Die Fragen 1–4 sind beantwortet, danke. Aber 0038 ist seit heute umgesetzt
  (Commit `de196ca`) und widerspricht dem Karten-Kriterium von 0026. Nichts geändert.
  - 0026 verlangt: „Karte (Idee 0024): **Färbung** und Legende nach dem aktiven Modus, gleiche Stufen und **Farben**“
    und „Rad-nahe Events … Karte: **dunkelste Stufe**“.
  - Seit 0038 sind die Pins immer Orange. Die Fahrzeit-Stufe ist die **Form** (● ≤ 30, ■ ≤ 60, ▲ ≤ 90, ★ > 90,
    ◆ ohne Wert), der Status die Füllart. 🚲 ist ein Kreis, die Farbstufen aus 0024 gibt es nicht mehr.
  - Vorschlag: Im ÖPNV-Modus wählt die **ÖPNV-Zeit** die Form, mit denselben Grenzen 30/60/90 min.
    🚲 = Kreis in beiden Modi, ohne ÖPNV-Wert = Raute.
  - Die Legende „Drive time:“ heißt dann „Transit time:“ (DE „ÖPNV-Zeit:“), mit denselben Formen.
  - Das `aria-label` des Pins nennt die Stufe des aktiven Modus. Der Schalter in der Karte heißt weiter „Drive time“
    bzw. wird zu „Travel time“ (DE „Fahrzeit“ bleibt passend). Welcher Name gilt für den Schalter im ÖPNV-Modus?

**Entschieden (User, 2026-12-01): Vorschläge 1–4 des Runners übernommen** (in die Kriterien eingearbeitet).

Verlauf:
- **Runner, 2026-12-01:** Seit heute sind 0034 (Min/Max-Regler) und 0037 (Tabellenfilter in km) umgesetzt.
  Die Kriterien von 0026 widersprechen ihnen oder lassen offen, was gilt. Nichts geändert.
  1. **Beschriftung:** 0026 verlangt „Max drive“ / „Max transit“ (DE „Max. Fahrzeit (Auto)“ / „Max. Fahrzeit (ÖPNV)“).
     0034 hat die Feldbeschriftung bewusst ohne „Max“ gemacht: EN „Drive“, DE „Fahrzeit“.
     Vorschlag: EN „Drive“ / „Transit“, DE „Fahrzeit“ / „ÖPNV-Zeit“, FR „Trajet“ / „Transports“, ES „Viaje“ / „Transporte“.
  2. **Untergrenze:** Der Regler ist jetzt ein Bereich mit `travel=` und `travelmin=`. Gilt im ÖPNV-Modus beides für die
     ÖPNV-Minuten? Was passiert mit einer gesetzten Untergrenze, wenn sie über dem neuen rechten Ende liegt?
     Vorschlag: beide Grenzen gelten für den aktiven Modus und rasten am rechten Ende ein.
     🚲 zählt in beiden Modi als 0 min (Regel aus 0034).
  3. **Events ohne Wert:** 0026 sagt „fallen bei gesetztem Filter heraus (wie heute ohne Fahrzeit)“. **Heute** bleiben
     Events ohne Fahrzeit aber **sichtbar** (0029/0034, wie beim Startgeld).
     Welche Regel gilt im ÖPNV-Modus? Vorschlag: sichtbar wie heute, dann ist es überall gleich.
  4. **Tabelle (0027/0037):** Die Spalte Travel zeigt „🚗 42 km · 0:35“, sortiert nach Auto-Minuten und filtert seit 0037
     nach km. 0026 sagt dazu nichts. Folgt die Spalte dem Modus? Vorschlag: Zelle und Sortierung nach dem aktiven Modus
     (ÖPNV „🚆 1:20 · 2×“). Der km-Filter bleibt ans Auto gebunden und gilt im ÖPNV-Modus weiter für die Straßen-km.
     Alternative: im ÖPNV-Modus ausgeblendet.

**Entschieden (User, 2026-12-01):** „ÖPNV zurückstellen oder leicht approx, der runner soll es zuerst
über einen anderen dienst versuchen - low value“. Daraus: Value 5 → 2; erst Transitous, dann VRR EFA,
sonst die gekennzeichnete Näherung (Zugzeit + 10 min). ADR-0023 am selben Tag angepasst (noch nicht
umgesetzt).

Verlauf: Runner, 2026-12-01: `v6.db.transport.rest` (auch `db.`/`v5.`) per DNS nicht auflösbar,
OSRM erreichbar; nichts geändert.

## Umsetzung

(trägt der Runner ein)
