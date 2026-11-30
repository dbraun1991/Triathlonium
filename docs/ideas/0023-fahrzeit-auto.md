# 0023: Fahrzeit mit dem Auto statt Zug (alle Events, per Skript)

Status: Agent Ready · Value: 7 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („please always travel times by car“)
Berührt: scripts/car-times.mjs (neu), data/travel-car.json (neu), scripts/build-data.mjs, migrations/0006_train.sql (neu), worker/src/index.js, src/data.js, src/main.js, src/views.js, src/util.js, src/i18n.js, index.html, agents.md, README.md
Konflikte: ADR 0006 (Basisdatei nicht umbauen) — gelöst: [ADR-0022](../adrs/0022-travel-time-by-car.md), Zugwert bleibt in der Basisdatei und wird nur umgehängt · Idee 0009 — gelöst: verworfen, durch diese Idee ersetzt
Hängt ab von: Idee 0015 (i18n `t()`, dieselben Dateien)

## Idee

Fahrzeit heißt überall: mit dem Auto ab Duisburg Hbf. Ein Skript berechnet km und Minuten einmal
für alle Orte aus `data/locations.json` über OSRM. Die Zugzeit bleibt als Zusatzinfo im Detail.
Regeln laut ADR-0022.

## Akzeptanzkriterien

**Skript und Daten**
- `scripts/car-times.mjs` (Node, keine Abhängigkeit, `fetch`): Für jedes Event in
  `data/locations.json` eine Route von Duisburg Hbf (51.4297, 6.7762) zum Ort über
  `https://router.project-osrm.org/route/v1/driving/{lon},{lat};{lon},{lat}?overview=false`.
  Höchstens 1 Anfrage/s, generischer User-Agent ohne persönliche Daten (wie `mkmap.py`). Läuft nur
  von Hand, nie im Build oder in CI. Kopfkommentar wie in `mkmap.py` (Zweck, Aufruf, Regeln).
- Ergebnis `data/travel-car.json`: `{ "<Eventname>": { "km": <ganzzahlig>, "minutes": <ganzzahlig> } }`,
  sortiert nach Name, eingecheckt. Der Runner führt das Skript einmal aus und checkt die Datei ein.
- Plausibilitätscheck im Bericht: drei Stichproben (z. B. Moers, Aachen, Bielefeld) mit km und
  Minuten. Kein Wert über 4 h, IRONMAN 70.3 Duisburg unter 20 min.

**build-data**
- `travel` = Autowert aus `travel-car.json`: `{ km, minutes, text: null }`. Der Text wird erst im
  Frontend formatiert. Der bisherige Zugwert (`distance_from_duisburg` bzw. Overlay-`travel`) wird zu
  `train: { text, km, minutes }`, wie er heute geparst wird.
- `build-data` bricht ab, wenn ein Event mit Eintrag in `locations.json` keinen Eintrag in
  `travel-car.json` hat, oder bei unbekannten Namen in `travel-car.json`.
- `data/triathlons-nrw-2026.json` und die Overlays bleiben unverändert.

**D1 / Worker**
- `migrations/0006_train.sql` fügt `train_text`, `train_km`, `train_min` hinzu. `seed.sql` füllt
  `travel_*` mit den Autowerten (`travel_text` NULL) und `train_*` mit den Zugwerten. Der Worker
  liefert `train` mit, damit API und statisches JSON dieselbe Form haben. Keine `db:*`-Skripte ausführen.

**Oberfläche**
- Karten und Kalender-/Tagesdialog zeigen die Fahrzeit als „🚗 62 km · 0:45“ (aus km/minutes
  formatiert, über `t()` EN/DE).
- Filter „Max travel“ heißt jetzt „Max drive“ (DE „Max. Fahrzeit (Auto)“). Gleiche Spanne 30–240 min,
  Stufen und URL-Parameter `travel` unverändert. Sortierung „Travel“ nach Autominuten.
- Detaildialog: Zeile „By car“ mit den Autowerten. Darunter „By train“ mit dem Zugtext wörtlich
  (deutsch, ADR-0010), nur wenn vorhanden.
- i18n-Check grün.

**Doku und Aufräumen**
- Idee 0009 ist auf „Verworfen“ gesetzt (macht die Hauptsitzung). Der Satz „Travel time from
  Duisburg not filled in.“ fliegt aus den `note`s der drei betroffenen Events.
- `agents.md` (Datenfluss, Modultabelle mit `car-times.mjs`, Hinweis, das Skript nie ungefragt auszuführen,
  außer beim Hinzufügen neuer Orte) und `README.md` (Datenquellen, Fahrzeit = Auto ab Duisburg Hbf,
  ohne Verkehr, OSRM/OSM-Attribution) auf den neuen Stand bringen.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
