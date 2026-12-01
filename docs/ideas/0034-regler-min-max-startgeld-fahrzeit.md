# 0034: Startgeld- und Fahrzeit-Regler mit zwei Griffen (Min/Max-Bereich)

Status: Umgesetzt · Value: 6 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („slider für geld und distanz sollen zwei handles bekommen für min/max range“) · „Distanz“ = Fahrzeit-Regler (`#travel`), die Renndistanz ist ein Chip-Filter ohne Regler
Berührt: index.html, src/main.js, src/style.css, src/i18n.js, README.md
Konflikte: Idee 0012/0028 (Startgeld nur „max“), Idee 0029 (Fahrzeit nur „max“) — gelöst: diese Idee erweitert beide um eine Untergrenze; Spanne, Schritt, Balkendiagramm und Link-Format für die Obergrenze bleiben
Hängt ab von: –

## Idee

Beide Histogramm-Regler (Startgeld, Fahrzeit) bekommen einen zweiten Griff. Man stellt einen
Bereich ein, z. B. 40–80 € oder 0:30–1:30 h, statt nur einer Obergrenze.

## Akzeptanzkriterien

**Bedienung**
- Je Regler zwei Griffe auf **einer** Spur, gebaut aus zwei übereinanderliegenden nativen
  `<input type="range">` (oder gleichwertig ohne Paket, ADR-0002). Spanne und Schritt wie heute:
  Startgeld `feeMin`–100 € in 1 €, Fahrzeit 15 min–`travelAny` in 1 min.
- Die Griffe können sich nicht überholen (unten ≤ oben, gleiche Werte erlaubt). Stehen beide am
  selben Ende, bleibt der Griff greifbar, mit dem man wieder auseinanderziehen kann (z. B. beide
  rechts → der untere liegt oben).
- Tastatur: jeder Griff einzeln fokussierbar, Pfeile ±1, Bild↑/Bild↓ ±5 € bzw. ±10 min wie heute.
  Eigene `aria-label` je Griff („Minimum fee“ / „Maximum fee“, „Minimum drive“ / „Maximum drive“),
  in allen Sprachtabellen.
- Die Spur zwischen den Griffen ist in der Akzentfarbe hervorgehoben, außerhalb neutral.

**Filterregel**
- Startgeld: `cost.min` liegt im Bereich. Untergrenze am linken Ende = keine Untergrenze, Obergrenze
  100 = keine Obergrenze (wie heute „any“). **Events ohne Startgeld bleiben sichtbar** (Regel aus
  Idee 0012 unverändert).
- Fahrzeit: `travel.minutes` im Bereich; Untergrenze am linken Ende (15) = keine Untergrenze.
  Rad-Events (≤ 5 km, `travel.bike`) zählen als 0 min: sichtbar, solange die Untergrenze am linken
  Ende steht, sonst ausgeblendet. Events ohne Fahrzeit bleiben sichtbar.
- Tabellen-Spaltenfilter (Idee 0027) bleiben unverändert (nur „max“).

**Anzeige**
- Feldbeschriftung ohne „Max“: EN „Fee“ / „Drive“, DE „Startgeld“ / „Fahrzeit“, FR/ES entsprechend.
- Ausgabe mit Trefferzahl wie heute: „40–80 € · 12 races“, nur unten „≥ 40 € · …“, nur oben
  „≤ 80 € · …“, nichts gesetzt „any“. Fahrzeit analog („0:30–1:30 h · …“). Einzahl beachten.
- Balkendiagramm: Balken im Bereich in Akzentfarbe, außerhalb grau. Zählung wie heute (alle
  anderen Filter, nicht der eigene).
- Kein Flackern der Breite (feste Breite der Ausgabe wie Idee 0021/0028; ggf. breiter, siehe Maße).
- Der Filter-Zähler „Filters (n)“ zählt je Regler höchstens 1, sobald eine der beiden Grenzen gesetzt ist.

**Link (Idee 0016)**
- Obergrenze wie heute `fee=<€>` / `travel=<min>`. Neu `feemin=<€>` / `travelmin=<min>`, nur
  geschrieben, wenn gesetzt. Werte werden auf die Spanne begrenzt; ist min > max, wird min = max.
  Nicht-Zahlen werden ignoriert. Alte Links funktionieren unverändert.

**Passt es? (Prüfung im Browser vor dem Fertigmelden)**
- Desktop 1280 px: Toolbar-Höhe höchstens +4 px gegenüber heute, Feldbreite höchstens +40 px.
- Handy 375 px: im Filterbereich kein horizontales Scrollen, Spur ≥ 200 px, beide Griffe mit dem
  Daumen getrennt greifbar (Griffe nicht kleiner als heute).
- Chrome geprüft; Firefox, falls verfügbar (übereinanderliegende Range-Inputs verhalten sich dort
  anders). Maße und beschriebene Screenshots (hell/dunkel, Desktop/375 px) im Bericht.
- Wird eine Grenze gerissen oder ist kein Browser verfügbar: zurücksetzen, `Klärung nötig` mit Maßen.

**Rest**
- Neue Texte in `en`, `de`, `fr`, `es`; i18n-Check grün.
- `README.md` (Features: Startgeld-/Fahrzeit-Filter) anpassen.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

**2026-12-01, Runner.** Ergebnis: alle Kriterien erfüllt, alle Maßgrenzen eingehalten.

Geändert:
- `index.html`: Je Regler zwei übereinanderliegende native `<input type="range">` (`#fee-min` + `#fee`,
  `#travel-min` + `#travel`) in derselben `.hist-track`. Jedes Input hat ein eigenes `aria-label` über
  `data-i18n-aria`. Die Feldbeschriftung lautet jetzt `filter.fee` / `filter.travel`, also ohne „Max“.
- `src/main.js`:
  - `state.minFee` / `state.minTravel`; eine Grenze am Reglerende gilt als „nicht gesetzt“
    (`feeLo/feeHi/travelLo/travelHi`).
  - Filter in `inFee()` / `inTravel()`: Unbekanntes Startgeld und fehlende Zeit bleiben sichtbar. 🚲 zählt
    als 0 min und fällt nur bei gesetzter Untergrenze heraus.
  - `rangeLabel()` erzeugt „40–80 € · n“ / „≥ …“ / „≤ …“ / „any“ und beachtet die Einzahl (`filter.hitsOne`).
  - Die Griffe können sich nicht überholen: Beim `input` wird gegen den anderen Griff geklemmt.
    Bild↑/Bild↓ wirken auf alle vier Inputs.
  - `renderBars(lo, hi)`: Ein Balken ist farbig, wenn seine Klasse den Bereich überschneidet. Die Funktion
    setzt außerdem `--lo`/`--hi` für die Spur und die Klasse `top` am Min-Griff, sobald dieser in der rechten
    Hälfte steht. Dann bleibt er auch dann greifbar, wenn beide Griffe rechts am Ende stehen.
  - Link: `feemin=` / `travelmin=` werden nur geschrieben, wenn gesetzt. Sie werden auf die Spanne und auf
    ≤ max begrenzt, Nicht-Zahlen werden ignoriert.
  - Der Filter-Zähler zählt je Regler höchstens 1.
- `src/style.css`:
  - Die Inputs haben `appearance: none`, eine transparente Spur und `pointer-events: none`; nur der Daumen
    nimmt Zeiger an. Die Inputs bekommen `z-index` 1/2, sonst läge die gezeichnete Spur über dem ersten Input.
  - Die Spur ist ein `::before` mit Verlauf: zwischen `--lo` und `--hi` in Akzentfarbe, außen
    `--muted` 35 %.
  - Eigener Daumen: 16 px auf dem Desktop (wie der native), 22 px am Handy (≤ 520 px).
    `--hist-pad` = halbe Daumenbreite, die Balken bleiben ausgerichtet.
  - Feste Ausgabebreite 12,2em bzw. 15,2em, Platz für „99–99 € · 46 carreras“ und
    „2 h 59–2 h 59 · 46 courses“.
- `src/i18n.js`, in en/de/fr/es:
  - `filter.maxTravel/maxFee` → `filter.travel/fee`.
  - `filter.travelHits*/feeHits*` → `filter.time`, `filter.{fee,travel}{Range,From,To}`,
    `filter.hits`/`filter.hitsOne`.
  - Neu: vier `…MinAria/…MaxAria`.
- `README.md`: Feature-Zeilen zu Fahrzeit- und Startgeld-Filter sowie das Link-Beispiel um `feemin` ergänzt.

Test: `npm run build` grün (i18n: 127 Schlüssel, en/de/fr/es gleich).

Geprüft in Chrome 158 headless (DevTools-Protokoll, `vite preview`, Jahr 2027). Firefox 161 headless über WebDriver BiDi:
- **Maße Desktop 1280 px**, vorher (HEAD) → nachher:
  - Toolbar-Höhe: EN/DE/FR 193 → 193, ES 243 → 243 (±0).
  - Feld Fahrzeit: EN 322 → 358 (+36), DE 391 → 377, FR 391 → 361, ES 377 → 355 px.
  - Feld Startgeld: EN 297 → 308 (+11), DE 341 → 346 (+5), FR 353 → 357, ES 354 → 358 px.
  - Grenze +40 eingehalten. Beide Spuren liegen auf gleicher Höhe, kein horizontales Scrollen.
- **Handy 375 px**, Filter aufgeklappt, ES/FR, hell und dunkel:
  - `scrollWidth` 375, kein horizontales Scrollen.
  - Spuren 300 px (≥ 200), Felder 351 px.
  - Daumen 22 px (vorher nativ 16 px).
  - Touch-Ziehen (`dispatchTouchEvent`) am Min-Griff ergibt „≥ 57 €“.
- **Screenshots** (beschrieben):
  - Desktop hell EN „Drive 0:30–1:30 h · 11 races“ / „Fee 40–80 € · 11 races“: Spur zwischen den Griffen
    blau, außen grau, Balken im Bereich blau, außerhalb grau.
  - Desktop dunkel DE „Fahrzeit“ / „Startgeld“: gleich, gut lesbar.
  - Handy hell/dunkel ES: Label und Wert in einer Zeile, darunter Balken und Spur über 300 px mit zwei
    deutlich getrennten Griffen.
- **Maus (Chrome und Firefox gleich):**
  - Min 25→40 ergibt „≥ 40 €“, `?feemin=40`.
  - Max 100→80 ergibt „40–80 € · 20 races“.
  - Min auf 95 ziehen bleibt bei 80 stehen (kein Überholen), „80–80 €“.
  - `feemin=100` (beide rechts): Der Min-Griff liegt oben, Zurückziehen auf 60 klappt.
  - `fee=25` (beide links): Der Max-Griff lässt sich auf 60 ziehen.
- **Tastatur:**
  - Min → → ergibt 27, Bild↑ 32.
  - Tab springt zum Max-Griff. ← und Bild↓ ergeben 94, also „32–94 €“.
  - Fahrzeit-Min Bild↑ → ergibt „≥ 0:26 h“.
  - Firefox: → und Bild↑ ergeben 31.
- **Filterregel:** Mit `events.json` unabhängig nachgezählt (2027: 33 Rennen, 1 🚲, 6 ohne Startgeld).
  - 40–80 € = 20, 0:30–1:30 h = 19, ≤ 1:30 h = 24 (alter Link `travel=90`).
  - `travelmin=16` = 32 (🚲 fällt heraus), ≥ 100 € = 9 (inkl. der 6 ohne Startgeld).
  - Alles stimmt mit der Anzeige überein.
- **Link:**
  - `feemin=80&fee=50` → `fee=50&feemin=50`.
  - `feemin=abc` wird ignoriert.
  - `feemin=5` → links = nicht gesetzt, `feemin=300` → 100.
  - `travelmin=200` → 180, `travelmin=x` wird ignoriert.
  - Alte Links `fee=40` / `travel=90` bleiben unverändert.
- **Filter-Zähler:** Bei beiden Fahrzeitgrenzen steht „Filters (1)“. Mit Startgeld- und Fahrzeit-Bereich steht „Filters (2)“.
- **aria-label** in allen vier Sprachen geprüft (z. B. „Mindest-Fahrzeit“ / „Höchst-Startgeld“).
- Tabellen-Spaltenfilter wurden nicht angefasst. Keine Konsolenfehler.

Nicht geprüft / Hinweise:
- Echter Daumen auf einem Touch-Gerät; nur emuliert.
- Safari.
- Einzahl „1 race“ ist über `filter.hitsOne` umgesetzt, mit den 2027-Daten im Browser aber nicht erreicht.
- Ein Klick auf die Spur neben den Griffen bewegt nichts mehr. Bei übereinanderliegenden Inputs nehmen nur die
  Daumen Zeiger an, vorher sprang der Regler an die Klickstelle. Die Kriterien sagen dazu nichts.
- Bei gleichen Werten steht „80–80 €“ statt „80 €“. Die Kriterien legen dafür kein eigenes Format fest.
