# 0044: Grenzregion — Feld `region`, Badge, Kartenausschnitt und Name (Code)

Status: Agent Ready · Value: 6 · Stand: 2026-12-01
Quelle: User, 2026-12-01 (Scope B90, Name, Badge) · [ADR-0025](../adrs/0025-scope-nrw-plus-border-region-90-min.md) · Bericht [scope-beyond-nrw-review.md](../scope-beyond-nrw-review.md)
Berührt: scripts/build-data.mjs, migrations/0008_region.sql (neu; nächste freie Nummer nehmen), worker/src/index.js, src/data.js, src/views.js, src/map.js, src/i18n.js, src/style.css, scripts/mkmap.py, public/map-nrw.jpg, README.md, agents.md
Konflikte: ADR-0011 (nur NRW) — gelöst: ADR-0025
Hängt ab von: –

## Idee

Technische Vorbereitung, damit Rennen aus der Grenzregion eingetragen werden können (Daten folgen in
Idee 0045): Datenfeld, Badge, größerer Kartenausschnitt, neuer Name.

## Akzeptanzkriterien

**Daten und Pipeline**
- `build-data` akzeptiert ein optionales Feld `region` an Events in `new_events` der Overlays. Erlaubt:
  `NL`, `BE`, `NI`, `RP`, `HE`. Andere Werte und `region` in der Basisdatei → Abbruch mit klarer
  Meldung. Ausgabe im JSON als `region` (fehlt bei NRW-Rennen).
- D1: Migration mit Spalte `region`, `seed.sql` füllt sie, der Worker liefert sie (gleiche Form wie
  das statische JSON). Keine `db:*`-Skripte ausführen.

**Anzeige**
- Badge bei Rennen mit `region`: 🇳🇱 für `NL`, 🇧🇪 für `BE`, sonst das Kürzel (`NI`, `RP`, `HE`) mit
  `title`/`aria-label` mit dem ausgeschriebenen Namen über `t()` (z. B. „Netherlands“ / „Niederlande“,
  „Lower Saxony“ / „Niedersachsen“). In Liste, Tabelle (bei Ort), Detail und Kartentooltip.
- Kein Länderfilter.
- Titel/Hero über `t()`: `doc.title` EN „Triathlonium — Triathlon Calendar NRW & border region“, DE
  „Triathlonium — Triathlon-Kalender NRW & Grenzregion“; `hero.eyebrow` EN „North Rhine-Westphalia &
  beyond“, DE „NRW und Umgebung“; FR/ES entsprechend. Hero darf auf dem Handy nicht umbrechen, wo er
  es heute nicht tut (sonst kürzere Form vorschlagen, `Klärung nötig`).

**Karte**
- `MAP_BOUNDS` in `scripts/build-data.mjs`, `src/map.js` und `scripts/mkmap.py` gleich: Westgrenze
  ≈ 5.3 °E (Eindhoven/Geldrop/Weert passen hinein), übrige Grenzen bleiben.
- `scripts/mkmap.py` einmal ausführen (Regeln dort: OSM-Kacheln, Tile-Policy, höchstens wie bisher)
  und `public/map-nrw.jpg` neu erzeugen; Home-Pin-Position aus der Ausgabe übernehmen. Bildgröße im
  Bericht (heute ~150 KB, höchstens +50 %).
- Startansicht der Leaflet-Karte zeigt NRW weiterhin vollständig.

**Doku**
- `agents.md`: Was-ist-das-Absatz und Konventionen (Scope ADR-0011 + ADR-0025), Datenfluss (`region`),
  ADR-Bereich 0001–0025. (ADR-Index und Vorwärts-Zeile in ADR-0011 hat die Hauptsitzung schon eingetragen.)
- `README.md`: Scope und Name.

**Prüfung**
- Mit einem **temporären** Test-Event (`region: "NL"`) lokal geprüft: Badge in Liste, Tabelle,
  Detail, Karte; danach wieder entfernt (nicht committen). Ungültige `region` bricht den Build ab.
- Im Browser geprüft (Desktop, 375 px), beschrieben. `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
