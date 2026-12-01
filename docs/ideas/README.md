# Ideen — Backlog

**Eine Idee pro Datei**, nummeriert wie die ADRs: `NNNN-kebab-case.md`, vier Stellen, nie
umnummeriert, neue Ideen bekommen die nächste freie Nummer. Ideen sind lebendige Dokumente.
Sobald etwas **entschieden** ist, kommt es als ADR nach [../adrs/](../adrs/) und wird hier nur
verlinkt.

**Schnell ablegen geht vor Vollständigkeit:** Eine Rohidee darf aus Titel, Kopf und ein paar
Stichpunkten bestehen.

## Wie der Backlog funktioniert

- `Value` (0–10, 10 = am wertvollsten) und `Agent Ready` setzt **du oder die Hauptsitzung** ([ADR-0015](../adrs/0015-main-session-directs-the-backlog.md)).
  Die Hauptsitzung tut das nur, wenn keine Frage offen ist, sonst fragt sie. Sie schreibt keinen Code.
- Vor `Agent Ready` braucht die Idee **Akzeptanzkriterien** („Was ist fertig?“), und
  alle Konflikte sind gelöst (`Konflikte: ADR … (…) — gelöst: …`).
- Der **Runner** (zweites Terminal, `/runner`, [ADR-0014](../adrs/0014-idea-backlog-with-runner-agent.md)) nimmt die Agent-Ready-Idee mit dem höchsten
  Value. Bei Gleichstand nimmt er die ältere. Er arbeitet eine nach der anderen, bis keine mehr übrig ist.
  Protokoll: [RUNNER.md](RUNNER.md).
- Der Runner entscheidet nichts und schreibt keine ADRs. Bei offenen Fragen, Konflikten oder
  fehlenden Kriterien setzt er `Klärung nötig` und schreibt die Frage in die Idee. Ist der Test
  rot, setzt er seine Änderungen zurück und bricht den Lauf ab.
- Jede fertige Idee wird ein eigener git-Commit (`Idee NNNN: …`); pushen machst du.
- Eine Idee, die von einer unfertigen Idee abhängt, wird übersprungen.
- Vor jeder neuen Idee prüft er die Auslastung (5 h unter 80 %, Woche unter 60 %), damit für
  die Hauptsitzung genug übrig bleibt.

**Status:** Rohidee → Agent Ready → In Arbeit → Umgesetzt · außerdem Klärung nötig, Verworfen.

```mermaid
stateDiagram-v2
  state "Agent Ready" as AgentReady
  state "In Arbeit" as InArbeit
  state "Klärung nötig" as Klaerung
  [*] --> Rohidee
  Rohidee --> AgentReady: du oder Hauptsitzung (Kriterien da, Konflikte gelöst)
  AgentReady --> Klaerung: Runner, offene Frage oder Konflikt
  AgentReady --> InArbeit: Runner nimmt sie
  InArbeit --> Umgesetzt: Test grün
  InArbeit --> Klaerung: Test rot, zurückgesetzt
  Verworfen
```

Ein Lauf des Runners:

```mermaid
flowchart TD
  S(["/runner"]) --> L{"Auslastung 5 h unter 80 %<br/>und Woche unter 60 %?"}
  L -- nein --> Z
  L -- ja --> W{"Agent-Ready-Idee übrig,<br/>deren Abhängigkeiten umgesetzt sind?"}
  W -- nein --> Z([Ende])
  W -- ja --> H["höchster Value,<br/>bei Gleichstand die ältere"]
  H --> K{"Frage, Konflikt oder<br/>fehlende Kriterien?"}
  K -- ja --> KN["Klärung nötig,<br/>Frage in die Idee"]
  KN --> W
  K -- nein --> U[umsetzen, Test]
  U -- grün --> G["Umgesetzt (git: Commit)"]
  G --> L
  U -- rot --> R["zurücksetzen, Klärung nötig"]
  R --> A([Lauf abgebrochen])
```

---

## Agent Ready

| # | Idee | Value | Hinweis |
|---|---|---|---|

## In Arbeit

| # | Idee | Value | Seit |
|---|---|---|---|

## Klärung nötig

| # | Idee | Value | Frage |
|---|---|---|---|
| [0036](0036-reiter-anmeldungen.md) | Reiter „Anmeldungen“ | 8 | 4. Reiter passt am Handy nicht — wartet auf Bewertung in 0043, dann User |

## Rohideen

| # | Idee | Value | Hinweis |
|---|---|---|---|

## Umgesetzt

| # | Idee | Value | Datum · Ergebnis |
|---|---|---|---|
| [0048](0048-karte-ringe-kontrast-dunkel.md) | Karte: Kontrast der Entfernungsringe im Dark Mode | 4 | 2026-12-01 · `#333` gestrichelt auf weißem Halo in beiden Themes: Linie ≥ 7,4 : 1 (vorher dunkel 1,02–1,25), Text 15,9 : 1 |
| [0047](0047-schwimmart-niederlaendisch-fluss.md) | Schwimmart: alles außer Pool = Freiwasser, Art des Gewässers | 5 | 2026-12-01 · `swim_water` (7 Arten, DE+NL), 3 NL-Rennen jetzt Freiwasser, 0 Wechsel Pool↔Freiwasser |
| [0046](0046-tabelle-mehrfachauswahl-distanz-status.md) | Tabelle: Distanz- und Statusfilter als Mehrfachauswahl | 5 | 2026-12-01 · Picker mit Checkboxen (native `popover`), ODER in der Spalte, `f.dist=a,b` |
| [0026](0026-anfahrt-toggle-oepnv-auto.md) | Anfahrt umschaltbar: Auto (Standard) / ÖPNV | 2 | 2026-12-01 · Transitous, 55 Venues ohne Lücke (Fußweg ≤ 30 min), `mode=transit`, Detail zeigt beide Zeiten, Migration 0008 |
| [0045](0045-grenzregion-rennen-eintragen.md) | Grenzregion: Rennen bis 90 min eintragen | 6 | 2026-12-01 · 11 Rennen (10 NL, 1 NI), Eupen 96 min und Apeldoorn 93 min ausgelassen; Geldrop ohne Venue |
| [0044](0044-grenzregion-datenmodell-karte-name.md) | Grenzregion: Feld `region`, Badge, Kartenausschnitt, Name | 6 | 2026-12-01 · `region` NL/BE/NI/RP/HE + Badge, Karte West 5,3 °E (Bild +15 %), Titel „NRW & border region“ |
| [0043](0043-ux-analyse-filter-anordnung.md) | UI/UX-Analyse der Filter inkl. Anordnung | 7 | 2026-12-01 · Ergebnis: Empfehlung C (Filter-Panel) unter ≈ 1100 px + A darüber, Quick Wins 1–5, 0036 als (d); wartet auf User-Entscheidung — [Bericht](../filter-ux-review.md) |
| [0042](0042-regler-ueberlaufen-mittlere-breite.md) | Regler-Paar läuft bei mittlerer Breite über | 6 | 2026-12-01 · `.ranges` bricht um, Preis darf umbrechen; 376–1279 px ohne Seiten-Scrollen |
| [0041](0041-scope-ausserhalb-nrw-einschaetzen.md) | Einschätzung: Rennen außerhalb NRWs? | 5 | 2026-12-01 · Ergebnis: Empfehlung B90 (NRW + außerhalb ≤ 90 min Auto, 14 Rennen), wartet auf User-Entscheidung — [Bericht](../scope-beyond-nrw-review.md) |
| [0035](0035-sprachwahl-dropdown-mit-flaggen.md) | Sprachwahl als Dropdown mit Flaggen neben Hell/Dunkel | 5 | 2026-12-01 · Desktop „🇬🇧 EN“ vor `#theme`, Handy nur Flagge in Zeile 1, Filters↔Theme 10 px |
| [0040](0040-ausgebuchte-ausblenden.md) | Filter „Ausgebucht/abgesagt ausblenden“ | 6 | 2026-12-01 · Chip neben New only, `bookable=1`, auch Countdown |
| [0039](0039-bug-seite-springt-beim-filtern.md) | Bug: Seite springt beim Filtern | 7 | 2026-12-01 · Mindesthöhe `#app` + Rücksprung an den Listenanfang, Toolbar 0 px Abweichung |
| [0038](0038-karte-fahrzeit-als-symbol.md) | Karte: Fahrzeit als Symbolform, Status als Füllung | 5 | 2026-12-01 · Inline-SVG Kreis/Quadrat/Dreieck/Stern/Raute, Füllart = Status, Legende mit Formen |
| [0037](0037-tabelle-anfahrt-filter-km.md) | Tabelle: Spaltenfilter Travel in km („max km“) | 3 | 2026-12-01 · `f.travel` = km, Sortierung bleibt nach Minuten |
| [0034](0034-regler-min-max-startgeld-fahrzeit.md) | Startgeld- und Fahrzeit-Regler mit zwei Griffen (Min/Max) | 6 | 2026-12-01 · zwei gestapelte Range-Inputs, `feemin=`/`travelmin=`, Chrome + Firefox geprüft |
| [0024](0024-karte-fahrzeit-und-ringe.md) | Karte: Pins nach Fahrzeit färben und km-Ringe | 6 | 2026-12-01 · zwei Schalter in der Karte, `drive=1`/`rings=1`, Fallback ohne Schalter |
| [0025](0025-home-pin-neudorf.md) | Home-Pin in Duisburg-Neudorf, Name nur beim Hover | 4 | 2026-12-01 · beide Kartenvarianten, Pin unter den Rennpins |
| [0027](0027-liste-als-tabelle.md) | Liste wahlweise als Tabelle | 5 | 2026-12-01 · sortier-/filterbare Spalten, Link-Zustand, sticky Kopf, 375 px im Container |
| [0029](0029-fahrzeit-histogramm-minuten-regler.md) | Fahrzeit-Filter: Balkendiagramm + Regler in ganzen Minuten | 7 | 2026-12-01 · passt: beide Regler in einer Reihe, Toolbar max. +22 px; Suche/Sortierung jetzt vor den Reglern |
| [0023](0023-fahrzeit-auto.md) | Fahrzeit mit dem Auto (OSRM, Rad-Regel ≤ 5 km) | 7 | 2026-12-01 · 45 Autowerte, IRONMAN 🚲, Zug nur noch im Detail |
| [0032](0032-anmeldetermine-als-liste-uxcheck.md) | UX-Prüfung: Anmeldetermine als Liste | 8 | 2026-12-01 · Ergebnis: Empfehlung C (eigener Reiter), wartet auf User-Entscheidung — [Review](../registration-list-review.md) |
| [0031](0031-anmeldestart-recherche-2027.md) | Recherche Anmeldestart 2027 | 8 | 2026-12-01 · 32/33 Seiten erreichbar, 15 Starts (10 mit Uhrzeit), 2× ausgebucht neu |
| [0030](0030-anmeldestart-feld-mit-uhrzeit.md) | Feld „Anmeldung“ (Datum, Uhrzeit oder „unbekannt“) | 8 | 2026-12-01 · Fälle 1–5 im Browser geprüft (EN/DE), Uhrzeit Berlin in 3 Zeitzonen |
| [0028](0028-startgeld-histogramm-euro-regler.md) | Startgeld-Filter: Balkendiagramm + Regler in ganzen Euro | 8 | 2026-12-01 · passt: Toolbar +11 px (EN/DE) / +22 px (FR/ES), Feld +30 px, Handy-Spur 300 px |
| [0019](0019-sprachen-fr-es.md) | Französisch und Spanisch | 4 | 2026-12-01 · Tabellen maschinell übersetzt, Auswahl auf dem Handy |
| [0022](0022-karte-interaktiv-leaflet.md) | Interaktive Karte (Leaflet) | 7 | 2026-12-01 · eigener Chunk, Haupt-Chunk +2,08 kB, Offline-Rückfälle geprüft |
| [0020](0020-karte-pins-orange.md) | Kartenpins orange, Status über Form | 5 | 2026-12-01 · Punkt / Ring / grauer Ring / ✕, nur Karte |
| [0021](0021-animations-schieber-flackern.md) | Bug: Animations-Schieber flackert | 6 | 2026-12-01 · beide Ursachen bestätigt; feste Breite + `updatePlaybackRate` |
| [0015](0015-sprachumschalter.md) | Sprachumschalter EN/DE | 5 | 2026-12-01 · `src/i18n.js` (84 Schlüssel), `?lang=`, Build prüft Schlüssel |
| [0017](0017-sortierung.md) | Liste sortieren (Datum/Preis/Fahrzeit) | 4 | 2026-12-01 · `#sort`, flache Liste, `sort=` im Link |
| [0018](0018-karte-name-beim-hover.md) | Karte: Name beim Hover | 6 | 2026-12-01 · sofortiges Label bei Hover/Fokus, klappt an Rändern nach innen |
| [0016](0016-filter-im-link.md) | Ansicht und Filter im Link | 6 | 2026-12-01 · Query-Parameter inkl. `race`, `replaceState` |
| [0014](0014-toolbar-mobil-kompakt.md) | Toolbar auf dem Handy kompakter | 6 | 2026-12-01 · „Filters (n)“-Knopf, 364 → 118 px |
| [0013](0013-kalender-renntage-sichtbar.md) | Kalender: Renntage am Wochenende farbig | 7 | 2026-12-01 · dunklere Distanztöne (≥ 5:1), Wochenende 5 % |
| [0006](0006-countdown-ohne-abgesagte.md) | „Next up“ ohne abgesagte Rennen | 2 | 2026-12-01 · Countdown überspringt `cancelled` |
| [0012](0012-preisfilter.md) | Preisfilter „Max fee“ | 5 | 2026-12-01 · Schieber 20–150 €, alle Ansichten |
| [0010](0010-design-review.md) | Design-Review im echten Browser | 5 | 2026-11-30 · `docs/design-review.md`, 9 Befunde, Rohideen 0013/0014 |
| [0011](0011-neu-seit-letztem-crawl.md) | „New“ seit dem letzten Re-Check | 6 | 2026-11-30 · Badge + Chip „New only“, 6 Editionen; Migration als 0005 |
| [0005](0005-date-tba-karten-anklickbar.md) | „Date TBA“-Karten anklickbar | 4 | 2026-11-30 · Detail des Vorjahres mit Hinweis statt Datum |
| [0008](0008-kartenansicht-osm.md) | Kartenansicht (OSM) | 7 | 2026-11-30 · Reiter „Map“, statisches Bild 150 KB, 46 Orte; Geo auch in D1/Worker |
| [0007](0007-anmeldestart-und-ausgebucht.md) | Anmeldestart und „Sold out“ | 8 | 2026-11-30 · 4 Anmeldestarts, 2 ausgebucht; Badges in Liste/Kalender/Detail |
| [0002](0002-status-cancelled.md) | Status „cancelled“ | 4 | 2026-11-30 · ITH-Hennesee 2026 abgesagt, durchgestrichen in Liste/Kalender/Detail |
| [0003](0003-date-tba.md) | Undatierte Jahre als „Date TBA“ | 5 | 2026-11-30 · Gruppe am Listenende, 13 Events für 2027, Karten nicht anklickbar |
| [0004](0004-dates-last-checked.md) | „Dates last checked“ über der Liste | 6 | 2026-11-30 · Zeile im Toolbar, `researched` über JSON und Worker/D1 |
| [0001](0001-organiser-website-fuer-alle-events.md) | Organiser-Website für alle Events | 6 | 2026-11-30 · `data/organisers.json`, 38/46 Events mit URL |

## Verworfen

| # | Idee | Grund |
|---|---|---|
| [0033](0033-researched-und-neu-badge.md) | „New“-Badges nach reiner Anmelde-Recherche | User: Verhalten ist ok |
| [0009](0009-fahrzeit-neue-events.md) | Fahrzeit ab Duisburg für 3 neue Events | ersetzt durch 0023 (Autozeiten für alle, ADR-0022) |

---

## Hintergrund (kein Backlog)

| Datei | Inhalt |
|---|---|
| [RUNNER.md](RUNNER.md) | Protokoll des Runner-Agenten (in allen Projekten gleich) |

## Vorlage

```markdown
# NNNN: Titel der Idee

Status: Rohidee · Value: – · Stand: YYYY-MM-DD
Quelle: Diktat YYYY-MM-DD / ADR … / Runner, YYYY-MM-DD, bei Idee NNNN
Berührt: – (Dateien, die eine Umsetzung ändert, z. B. index.html)
Konflikte: – (z. B. ADR 0002 (…) — gelöst: …)
Hängt ab von: – (z. B. Idee 0006)

## Idee

## Akzeptanzkriterien

(fehlt — vor „Agent Ready“ eintragen)

## Offene Fragen

## Umsetzung

(trägt der Runner ein)
```
