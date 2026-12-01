# 0023: Fahrzeit mit dem Auto statt Zug (alle Events, per Skript)

Status: Umgesetzt · Value: 7 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („please always travel times by car“; Startpunkt Duisburg-Neudorf, User 2026-12-01; Rad-Regel, User 2026-12-01: „Ein Event, welches in 20 min per Rad erreichbar ist (dies ist nötig), benötigt keine Anfahrt per Öffi/Auto.“)
Berührt: scripts/car-times.mjs (neu), data/travel-car.json (neu), data/2026.json, data/2027.json (nur `note`), scripts/build-data.mjs, migrations/0006_train.sql (neu), worker/src/index.js, src/data.js, src/main.js, src/views.js, src/util.js, src/i18n.js, index.html, agents.md, README.md
Konflikte: ADR 0006 (Basisdatei nicht umbauen) — gelöst: [ADR-0022](../adrs/0022-travel-time-by-car.md), Zugwert bleibt in der Basisdatei und wird nur umgehängt · Idee 0009 — gelöst: verworfen, durch diese Idee ersetzt
Hängt ab von: Idee 0015 (i18n `t()`, dieselben Dateien)

## Idee

Fahrzeit heißt überall: mit dem Auto ab Duisburg-Neudorf (Home, Idee 0025). Ein Skript berechnet km und Minuten einmal
für alle Orte aus `data/locations.json` über OSRM. Die Zugzeit bleibt als Zusatzinfo im Detail.
Regeln laut ADR-0022.

## Akzeptanzkriterien

**Skript und Daten**
- **Rad-Nähe (ADR-0022, Nachtrag):** Events mit höchstens **5 km Luftlinie** (Haversine) von Home
  gelten als „mit dem Rad“ und bekommen **keine** Autozeit. Die Grenze ist eine Konstante
  (`BIKE_KM = 5`) in `build-data` und im Skript. Heute betrifft das nur IRONMAN 70.3 Duisburg
  (2,4 km); das nächste Event (Moers) liegt bei 11,6 km.
- `scripts/car-times.mjs` (Node, keine Abhängigkeit, `fetch`): Für jedes Event in
  `data/locations.json` eine Route von Duisburg-Neudorf (51.4260, 6.7910, Home laut Idee 0025) zum Ort über
  `https://router.project-osrm.org/route/v1/driving/{lon},{lat};{lon},{lat}?overview=false`.
  Höchstens 1 Anfrage/s, generischer User-Agent ohne persönliche Daten (wie `mkmap.py`). Läuft nur
  von Hand, nie im Build oder in CI. Kopfkommentar wie in `mkmap.py` (Zweck, Aufruf, Regeln).
- Ergebnis `data/travel-car.json`: `{ "<Eventname>": { "km": <ganzzahlig>, "minutes": <ganzzahlig> } }`,
  sortiert nach Name, eingecheckt. Der Runner führt das Skript einmal aus und checkt die Datei ein.
- Plausibilitätscheck im Bericht: drei Stichproben (z. B. Moers, Aachen, Bielefeld) mit km und
  Minuten. Kein Wert über 4 h. Rad-nahe Events werden nicht abgefragt und fehlen in der Datei.
  Der Entwurf `.runner/0023-entwurf-travel-car.json` (46 Werte, alle außer IRONMAN plausibel)
  darf übernommen werden, ohne IRONMAN-Eintrag; dann ist kein neuer OSRM-Lauf nötig.
- Ist OSRM nicht erreichbar oder liefert Fehler: nichts raten, zurücksetzen, `Klärung nötig` mit der
  Fehlermeldung.

**build-data**
- `travel` = Autowert aus `travel-car.json`: `{ km, minutes, text: null }`. Der Text wird erst im
  Frontend formatiert. Der bisherige Zugwert (`distance_from_duisburg` bzw. Overlay-`travel`) wird zu
  `train: { text, km, minutes }`, wie er heute geparst wird.
- `build-data` bricht ab, wenn ein Event mit Eintrag in `locations.json` keinen Eintrag in
  `travel-car.json` hat (außer rad-nahen Events), bei unbekannten Namen in `travel-car.json` und
  wenn ein rad-nahes Event dort einen Eintrag hat.
- Rad-nahe Events bekommen `travel: { bike: true, km: null, minutes: null, text: null }`
  (D1: Spalte `travel_bike` in derselben Migration `0006`).
- `data/triathlons-nrw-2026.json` und die Overlays bleiben unverändert.

**D1 / Worker**
- `migrations/0006_train.sql` fügt `train_text`, `train_km`, `train_min` hinzu. `seed.sql` füllt
  `travel_*` mit den Autowerten (`travel_text` NULL) und `train_*` mit den Zugwerten. Der Worker
  liefert `train` mit, damit API und statisches JSON dieselbe Form haben. Keine `db:*`-Skripte ausführen.

**Oberfläche**
- Überall, wo heute die Fahrzeit steht (Karten, Tagesdialog), steht sie als „🚗 62 km · 0:45“.
  Das Format ist in EN und DE gleich und wird aus km/minutes erzeugt. Fehlt der Wert: „—“ wie bisher.
- Rad-nahe Events zeigen statt der Autozeit „🚲 by bike“ (DE „🚲 mit dem Rad“), im Detail die Zeile
  „By car“ entsprechend „By bike — close to home“ (DE „Mit dem Rad — nah an Home“). Sie bestehen
  jeden „Max drive“-Filter und stehen in der Sortierung „Travel“ ganz vorn.
- Filter „Max travel“ heißt jetzt „Max drive“ (DE „Max. Fahrzeit (Auto)“). Gleiche Spanne 30–240 min,
  Stufen und URL-Parameter `travel` unverändert. Sortierung „Travel“ nach Autominuten.
- Detaildialog: Die bisherige Zeile „From Duisburg“ heißt „By car“ (DE „Mit dem Auto“) und zeigt
  „62 km · 0:45“. Darunter steht „By train“ (DE „Mit dem Zug“) mit dem Zugtext wörtlich
  (deutsch, ADR-0010), nur wenn vorhanden.
- Die Sortieroption „Travel“ behält ihren Namen und sortiert nach Autominuten.
- i18n-Check grün.

**Doku und Aufräumen**
- Der Satz „Travel time from Duisburg not filled in.“ bzw. „; travel time from Duisburg not filled
  in.“ fliegt aus den drei `note`s (`data/2026.json` Menden und Wuppertal, `data/2027.json` Enni
  Moers). Der Rest der Notiz bleibt (in 2027 endet sie dann mit „Distances and fee not researched.“).
  Kein `changed` setzen (ADR-0019: nur Notiz).
- `agents.md` (Datenfluss, Modultabelle mit `car-times.mjs`, Hinweis, das Skript nie ungefragt auszuführen,
  außer beim Hinzufügen neuer Orte. Im Abschnitt „Adding or updating dates“ einen Schritt ergänzen: neues Event → Koordinaten in `locations.json` und `car-times.mjs` laufen lassen) und `README.md` (Datenquellen, Fahrzeit = Auto ab Duisburg-Neudorf,
  ohne Verkehr, OSRM/OSM-Attribution) auf den neuen Stand bringen.
- Im Browser geprüft: Karte, Filter „Max drive“, Detail mit beiden Zeilen. Ist kein Browser verfügbar, im Bericht „im Browser nicht geprüft“ vermerken. Das ist kein Grund für Rot.
- Falls Idee 0019 (FR/ES) schon umgesetzt ist: neue Texte auch in `fr` und `es`. Sonst nur `en` und `de`.
- `npm run build` grün.

## Offene Fragen

- ~~Runner, 2026-12-01: **Plausibilitätskriterium „IRONMAN 70.3 Duisburg unter 20 min“ verfehlt** —
  zurückgesetzt, Lauf abgebrochen. `scripts/car-times.mjs` lief einmal durch (46 Orte, keine
  OSRM-Fehler). Alle anderen Werte sind plausibel (max. Höxter 217 km / 158 min; Moers 17 km / 19 min,
  Aachen 110 km / 77 min, Bielefeld 167 km / 102 min). IRONMAN Duisburg aber: **6 km / 37 min**.
  - Ursache (OSRM `steps=true`): Das Ziel 51.4043 / 6.7914 (`data/locations.json`, Regattabahn)
    wird auf einen namenlosen Weg im Sportpark Wedau gesetzt; dort rechnet OSRM mit Schritttempo
    (1 882 m in 1 355 s ≈ 5 km/h, offenbar zugangsbeschränkter Weg).
  - Möglichkeiten: (a) für die Fahrzeit einen eigenen Zielpunkt an der Zufahrt/am Parkplatz der
    Regattabahn verwenden (welcher? z. B. ein optionales `drive_to` in `locations.json` oder ein
    eigener Eintrag) — der Kartenpin bliebe am Wasser; (b) die Koordinate in `locations.json` selbst
    verschieben; (c) den Wert so übernehmen und das Kriterium streichen.
  - Entwurf gitignoriert: `.runner/0023-entwurf-car-times.mjs` und `.runner/0023-entwurf-travel-car.json`
    (alle 46 Werte). Sonst nichts geändert.~~
  - **Gelöst (User, 2026-12-01):** Ein Event, das per Rad in 20 min erreichbar ist, braucht keine
    Anfahrt per Auto/ÖPNV → Rad-Regel ≤ 5 km Luftlinie (siehe Kriterien), IRONMAN ohne Autozeit.

## Umsetzung

**2026-12-01, Runner.**

Neu:
- `scripts/car-times.mjs`: Entwurf übernommen, ergänzt um die Rad-Regel (`BIKE_KM = 5`, Haversine;
  rad-nahe Orte werden nicht abgefragt). Kopfkommentar mit Zweck, Aufruf und Regeln.
- `data/travel-car.json`: 45 Werte aus dem OSRM-Lauf des Entwurfs (`.runner/0023-entwurf-travel-car.json`),
  ohne IRONMAN, wie erlaubt. Kein neuer OSRM-Abruf.
- `migrations/0006_train.sql`: `train_text`, `train_km`, `train_min`, `travel_bike`.

Geändert:
- `scripts/build-data.mjs`:
  - `HOME`/`BIKE_KM` wie im Skript.
  - Aus dem bisherigen Zugwert wird `train`. `travel` ist jetzt der Autowert `{ km, minutes, text: null }`,
    bei rad-nahen Events `{ bike: true, km: null, minutes: null, text: null }`.
  - Abbruch bei unbekanntem Namen, bei fehlendem Wert für einen Ort mit Koordinaten, bei Autowert für
    ein rad-nahes Event und bei nicht ganzzahligen Werten.
  - Die Seed-Zeile `events` ist um die vier Spalten erweitert.
- `worker/src/index.js`: `travel` mit `bike` aus `travel_bike`, dazu `train`. Gleiche Form wie das
  statische JSON. Kein `db:*` ausgeführt.
- `src/util.js`: `fmtTravel` ersetzt durch `fmtDrive` („110 km · 1:17“).
- `src/views.js`:
  - Karten und Tagesdialog zeigen „🚗 110 km · 1:17“ bzw. „🚲 by bike“.
  - Detail: „By car“ bzw. „By bike — close to home“, darunter „By train“ mit dem Zugtext wörtlich,
    nur wenn vorhanden.
- `src/main.js`: Der Filter lässt rad-nahe Events immer durch. Die Sortierung „Travel“ nutzt die
  Autominuten, Rad zuerst.
- `index.html` und `src/i18n.js`: „Max drive“ / „Max. Fahrzeit (Auto)“ / FR / ES; neue Schlüssel
  `travel.bike`, `detail.byCar`, `detail.byBike`, `detail.bikeNear`, `detail.byTrain` in allen vier
  Tabellen. `list.byTrain` und `detail.from` sind entfernt.
- Notizen: Der Satz zur fehlenden Fahrzeit ist aus Menden und Wuppertal (2026) sowie Enni Moers (2027)
  entfernt. Kein `changed`.
- `agents.md`: Datenfluss, Modultabelle, Recherche-Schritt 8 (neues Event → Koordinaten +
  Skript); Schritt 9 = `data:build` mit der neuen Prüfung.
- `README.md`: Datenzeile `travel-car.json` (Auto ab Duisburg-Neudorf, ohne Verkehr, OSRM/OSM-Attribution),
  Einleitung. Die überholte offene Frage „Is Duisburg still the reference point …“ ist entfernt.

Test: `npm run build` grün (i18n 96 Schlüssel gleich).

Geprüft:
- **Plausibilität** (Stichproben):
  - Moers 17 km / 0:19
  - Aachen 110 km / 1:17
  - Bielefeld 167 km / 1:42
  - Maximum Höxter 158 min (< 4 h)
  - IRONMAN 2,4 km Luftlinie → Rad, nicht in der Datei
- **Fehlerfälle `build-data`** (Datei vorübergehend geändert und zurückgesetzt): IRONMAN mit Autowert,
  fehlendes „Bonn Triathlon“ und unbekanntes „Foo“ brechen jeweils mit klarer Meldung ab.
- **Im Browser** (Chrome headless; EN 1280 hell, DE 375 dunkel):
  - Karten: „Aachen · 🚗 110 km · 1:17“, „Duisburg · 🚲 by bike / mit dem Rad“.
  - Detail ABRAXAS: „By car 110 km · 1:17“ + „By train 112 km / 1:20 Zug“.
  - Detail Enni: nur „By car“, weil es keinen Zugwert gibt.
  - Detail IRONMAN: „By bike: close to home“.
  - Filter heißt „Max drive“ / „Max. Fahrzeit (Auto)“. Bei 60 min bleiben 14 Rennen 2027, alle
    ≤ 0:56 plus IRONMAN (Rad); `?travel=60`.
  - Sortierung Travel: IRONMAN zuerst, dann Ratingen 0:18, Moers 0:19 …
  - Karte mit `travel=60`: 14 Pins + Home, keine Konsolenfehler.

Hinweise:
- IRONMAN zeigt im Detail weiter „By train: 0 km / 0:00“, wörtlich aus der Basisdatei (Kriterium: Zugzeile,
  wenn vorhanden).
- Der Home-Pin der Karte und seine Texte (`map.homeTitle`, `map.legendHome`) nennen weiter Duisburg Hbf.
  Das gehört zu Idee 0025 (Home-Pin Neudorf).
- `src/data.js` musste nicht geändert werden.
