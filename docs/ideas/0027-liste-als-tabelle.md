# 0027: Liste wahlweise als Tabelle (sortier- und filterbare Spalten)

Status: Umgesetzt · Value: 5 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („Die Liste (monate) auch als tabelle (spreadsheet) toggle in dieser view, spalten sollen sortierbar und filterbar sein“; bestätigt 2026-12-01: Spaltenfilter wirken zusätzlich zur Toolbar)
Berührt: src/views.js, src/main.js, src/style.css, src/i18n.js, index.html, README.md, agents.md
Konflikte: ADR 0007 (Liste + eigener Kalender) — gelöst: kein neuer Reiter, nur eine zweite Darstellung im Reiter „List“ · ADR 0002 (kein Framework) — gelöst: Tabelle in Vanilla-JS, keine Grid-Bibliothek
Hängt ab von: Idee 0023 (Fahrzeit-Spalte = Autozeit, „🚲“ für rad-nahe Events)

## Idee

Im Reiter „List“ ein Umschalter „Cards | Table“. Die Tabelle zeigt dieselben Rennen (gleiche
Toolbar-Filter, gleiches Jahr) als Zeilen wie in einer Tabellenkalkulation. Jede Spalte lässt sich
per Klick auf den Kopf sortieren und über eine Filterzeile unter dem Kopf filtern.

## Akzeptanzkriterien

**Umschalter**
- Im Reiter „List“ ein Segment-Umschalter „Cards“ / „Table“ (DE „Karten“ / „Tabelle“),
  `aria-pressed`, per Tastatur bedienbar, nur sichtbar in der Listenansicht (wie `#sort-field`).
  Standard: Karten (heutige Monatsliste unverändert).
- Zustand im Link: `layout=table`, nur wenn Tabelle, per `replaceState` (Idee 0016). Kein
  `localStorage`. Unbekannter Wert = Karten.
- In der Tabelle ist die Auswahl „Sort“ (`#sort`, Idee 0017) ausgeblendet; die Tabelle sortiert
  über ihre Köpfe. Beim Zurückschalten gilt wieder `#sort`.

**Spalten** (in dieser Reihenfolge)
| Spalte | EN / DE | Inhalt | Sortiert nach |
|---|---|---|---|
| Datum | Date / Datum | „So 03.05.“ in der Locale, abgesagt durchgestrichen | ISO-Datum |
| Name | Race / Rennen | Eventname | Name (`localeCompare`, Locale) |
| Ort | Location / Ort | Ort | Ort |
| Distanzen | Distances / Distanzen | dieselben Distanz-Badges wie auf der Karte | kürzeste Distanzklasse (Sprint < Short < Middle) |
| Schwimmen | Swim / Schwimmen | Pool / Freiwasser wie Badge | Wert |
| Gebühr | Fee / Startgeld | `fmtCost` wie Karte | `cost.min` |
| Fahrzeit | Travel / Anfahrt | wie Karte (🚗 … bzw. 🚲; falls Idee 0026 umgesetzt: aktiver Modus) | Minuten, 🚲 zuerst |
| Status | Status / Status | Status-, Anmelde-, Ausverkauft- und New-Badges wie Karte | Status-Text |

- Leere Werte zeigen „—“ und stehen beim Sortieren immer am Ende (auf- wie absteigend), Gleichstand
  nach Datum.

**Sortieren**
- Klick (oder Enter/Leertaste) auf einen Spaltenkopf sortiert aufsteigend, nochmal absteigend,
  nochmal zurück auf Standard (Datum aufsteigend). Die Köpfe sind `<button>` in `<th>`, mit
  `aria-sort` am `<th>` und einem Pfeil ▲/▼ am aktiven Kopf.
- Zustand im Link: `tsort=<spalte>` und `tdir=desc` (nur wenn absteigend), Spaltenschlüssel
  `date name location dist swim fee travel status`; Standard wird nicht geschrieben.

**Filtern**
- Unter dem Kopf eine Filterzeile, je Spalte ein Feld; Label per `aria-label` mit dem Spaltennamen:
  - Datum: Auswahl Monat (alle / Jan … Dez, Locale)
  - Name, Ort: Textfeld „enthält“ (ohne Groß/Klein, ohne Akzente wie die Toolbar-Suche)
  - Distanzen, Schwimmen, Status: Auswahl mit den vorkommenden Werten (alle / …)
  - Gebühr, Fahrzeit: Zahl „max“ (€ bzw. min); Fahrzeit-🚲 besteht jeden Wert
- Die Toolbar-Filter (Jahr, Distanz, Schwimmen, Max travel, Max fee, Suche, New only) gelten weiter;
  die Spaltenfilter wirken zusätzlich. Sie sind nur in der Tabelle sichtbar und wirken nicht auf
  Karten, Kalender oder Karte.
- Zustand der Spaltenfilter im Link: `f.<spalte>=<wert>` (z. B. `f.location=dorf`, `f.fee=40`), nur
  gesetzte; per `replaceState`, beim Tippen ohne Fokusverlust (nicht die ganze Tabelle bei jedem
  Tastendruck neu aufbauen, oder Fokus und Cursor danach wiederherstellen).
- Knopf „Clear column filters“ (DE „Spaltenfilter löschen“), nur sichtbar, wenn einer gesetzt ist.
- Kein Treffer: dieselbe Leer-Meldung wie die Liste, Kopf und Filterzeile bleiben stehen.

**Zeilen**
- Klick oder Enter auf eine Zeile öffnet denselben Detaildialog wie die Karte (inkl. `race=` im
  Link). Die Zeile ist fokussierbar; vergangene Rennen sind gedimmt wie `.card.past`.
- Undatierte Rennen dieses Jahres (Idee 0003) stehen als eigene Zeilen am Ende mit „Date TBA“
  (Datum-Spalte), unabhängig von der Sortierung, und öffnen das Vorjahres-Detail (Idee 0005).
- Alle Werte über `esc()`.

**Layout**
- `<table>` mit `<caption>` (visuell versteckt, „Races {year}“ / „Rennen {year}“), Kopf bleibt beim
  Scrollen der Seite oben (`position: sticky`). Helles und dunkles Theme.
- 375 px: Die Tabelle scrollt waagerecht **in ihrem Container**, die Seite nicht; die Spalte
  „Race“ bleibt links stehen (sticky).

**Doku und Prüfung**
- `agents.md` (Modultabelle: `renderTable` in `src/views.js`, URL-Parameter `layout tsort tdir f.*`)
  und `README.md` (Features, teilbare Links).
- Im Browser geprüft: Umschalten, Sortieren je Spalte auf/ab, jeder Spaltenfilter, Link mit
  `layout=table&tsort=fee&f.location=…` öffnet genau so, Zeilenklick → Detail, 375 px ohne
  Seitenscrollen. Ist kein Browser verfügbar, im Bericht „im Browser nicht geprüft“ vermerken.
  Das ist kein Grund für Rot.
- Falls Idee 0019 (FR/ES) schon umgesetzt ist: neue Texte auch in `fr` und `es`. Sonst nur `en` und `de`.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

**2026-12-01, Runner.**

Geändert:
- `src/views.js`:
  - `TABLE_COLS` und `renderLayoutSwitch` (Segment „Cards | Table“ mit `aria-pressed`, steht oben
    im Listenreiter, ist also nur dort sichtbar).
  - `renderTableShell`: `<table>` mit versteckter `<caption>`, Köpfe als `<button>` in `<th>` mit
    `aria-sort` und ▲/▼, Filterzeile mit Monat, Text, Auswahl der vorkommenden Werte und Max-Zahl,
    jeweils mit `aria-label`.
  - `renderTableRows`: Zeilen `tabindex=0`, `data-id` bzw. `data-tba`, vergangene gedimmt,
    „Date TBA“ am Ende.
  - Gleiche Badges und Formate wie auf den Karten, alles über `esc()`.
  - Exportiert `statusLabel` / `swimLabel`.
- `src/main.js`:
  - State `layout`, `tsort`, `tdir`, `tf`. Link `layout=table`, `tsort`, `tdir=desc`, `f.<spalte>`,
    nur bei Tabelle und nur gesetzte Werte. Ungültige Werte werden verworfen.
  - `tableOrder`: Leere Werte immer am Ende, Gleichstand nach Datum. `localeCompare` mit Locale.
    Distanz nach der kürzesten Klasse, 🚲 zuerst.
  - `tableMatch`: Text ohne Groß/Klein und Akzente.
  - Kopf und Filterzeile werden nur bei Änderung von Sortierung, Jahr, Sprache oder Auswahlwerten neu
    gebaut. Beim Tippen ersetzt `fillTable` nur `<tbody>`, Fokus und Cursor bleiben.
  - `#sort` ist in der Tabelle ausgeblendet. Enter auf einer Zeile öffnet das Detail.
  - `--tb-h` (Toolbar-Höhe per `ResizeObserver`) für die Sticky-Kopfzeile.
- `src/style.css`: Tabellenstil (hell/dunkel über die Variablen); `thead` sticky unter der
  Toolbar. Bis 900 px scrollt die Tabelle in ihrem Container (Kopf oben, Spalte „Race“ links
  sticky). `.sr-only`.
- `src/i18n.js`: 16 neue Schlüssel (`layout.*`, `table.*`, `col.*`) in en/de/fr/es.
- `agents.md` (Modultabelle, URL-Parameter) und `README.md` (Features, teilbare Links).
- `index.html` musste nicht geändert werden: Der Umschalter steht im Listenreiter selbst.

Festgelegt, wo die Kriterien nichts sagen:
- Die Max-Filter für Startgeld und Fahrzeit lassen Rennen ohne Wert sichtbar, wie der
  Toolbar-Filter (Idee 0012).
- „Date TBA“-Zeilen fallen bei gesetztem Monats- oder Status-Filter weg (sie haben dieses Jahr weder
  Monat noch Status). Untereinander sind sie nach Name sortiert.

Test: `npm run build` grün (i18n 113 Schlüssel gleich).

Geprüft im Browser (Chrome headless, 2027):
- **Umschalten:** Karten → Tabelle setzt `?layout=table` und blendet `#sort` aus. Zurück zu den Karten
  entfernt die Tabellenparameter aus dem Link, `#sort` ist wieder da.
- **Sortieren** je Spalte auf/ab/zurück. `aria-sort` und Link (`tsort`, `tdir=desc`) stimmen, z. B.:
  - Fee ab: 496,15 € (IRONMAN), 190 €
  - Travel auf: IRONMAN 🚲 zuerst; ab: Höxter 2:38
  - Name ab: Willicher …
  - Location ab: Xanten
- **Jeder Spaltenfilter** (Fokus bleibt beim Tippen erhalten):
  - Monat 6 → 11
  - Name „tri“ → 43
  - Ort „furt“ → Drensteinfurt + Steinfurt
  - Distanz Middle → 11
  - Pool → 21
  - Fee ≤ 40 → 29
  - Travel ≤ 45 → 11
  - Status tentative → 2
  - Der Knopf „Clear column filters“ erscheint nur bei gesetztem Filter und leert die Felder.
- **Kein Treffer:** Die Leer-Meldung steht im Tabellenkörper, Kopf und Filterzeile bleiben.
- **Link** `?layout=table&tsort=fee&tdir=desc&f.location=dorf&f.fee=999&f.status=bogus` öffnet mit
  Fee ▼ und den Feldern „dorf“ / „999“. `bogus` wird verworfen.
- **Zeilen:** Ein Zeilenklick öffnet das Detail (`race=` im Link), Enter auf einer fokussierten Zeile
  ebenso. Eine „Date TBA“-Zeile öffnet das Vorjahres-Detail.
- **Sticky-Kopf:**
  - Desktop: Beim Scrollen bleibt der Kopf direkt unter der Toolbar (beide 193 px).
  - 375 px: Kopf oben im Container, „Rennen“ bleibt beim Wischen links stehen.
  - Kein Seitenscrollen (`scrollWidth` = 375).
  - Screenshots angesehen: Desktop dunkel, 375 px hell (DE).

Nicht geprüft: Firefox/Safari, echtes Touch-Gerät.
