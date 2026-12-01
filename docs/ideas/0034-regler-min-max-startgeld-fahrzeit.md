# 0034: Startgeld- und Fahrzeit-Regler mit zwei Griffen (Min/Max-Bereich)

Status: Agent Ready · Value: 6 · Stand: 2026-12-01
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

(trägt der Runner ein)
