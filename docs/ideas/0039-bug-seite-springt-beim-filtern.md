# 0039: Bug — Seite springt, wenn ein Filter die Liste verkürzt

Status: Agent Ready · Value: 7 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („Page jumps on reduction of listed items via filter, please let fix by runner“)
Berührt: src/main.js, src/style.css
Konflikte: –
Hängt ab von: –

## Idee

Wird die Liste durch einen Filter kürzer, wird die Seite kürzer als die aktuelle Scrollposition.
Der Browser setzt die Scrollposition zurück, die Seite springt, und die sticky Toolbar mit dem
Bedienelement rutscht unter dem Finger/Mauszeiger weg. Das ist besonders beim Ziehen der Regler
(Idee 0028/0029/0034) störend, weil jede Bewegung neu rendert.

Vermutete Ursache (vom Runner zu bestätigen): Höhe von `#app` schrumpft unter
`scrollY + Viewport-Höhe`; dazu kann Scroll-Anchoring des Browsers kommen.

## Akzeptanzkriterien

**Erst reproduzieren**
- Im Browser (Chrome headless, `vite preview`) nachstellen und Ursache im Bericht nennen, mit
  Messwerten (`scrollY` und Position der Toolbar vor/nach dem Filtern). Lässt sich der Sprung
  nicht reproduzieren: `Klärung nötig` mit den Schritten, die probiert wurden.

**Verhalten danach**
- **Toolbar klebt oben** (nach unten gescrollt): Nach jeder Filteränderung (Chips, Regler, Suche,
  New only, Sortierung, Jahr, Spaltenfilter der Tabelle) bleibt die Toolbar an Ort und Stelle, und
  der Anfang der Ergebnisse steht direkt unter der Toolbar. Beim Ziehen eines Reglers bewegt sich
  die Seite nicht.
- **Toolbar klebt noch nicht** (Hero sichtbar): `scrollY` ändert sich durch das Filtern nicht.
- Dafür reicht in der Regel eine Mindesthöhe des Ergebnisbereichs (Viewport minus Toolbar-Höhe,
  `--tb-h` aus Idee 0027 ist vorhanden) plus, wenn die Toolbar klebt, ein Sprung an den
  Listenanfang. Keine Animation beim Zurücksetzen, nichts, was bei `prefers-reduced-motion` stört.
- Ein leeres Ergebnis („keine Rennen“) springt ebenso nicht.
- Gilt für Liste, Tabelle und Kalender; Karte und Reiter „Anmeldungen“ (Idee 0036, falls schon da)
  dürfen nicht schlechter werden. Ein offener Detail-Dialog ist nicht betroffen.
- Handy 375 px: gleiches Verhalten, auch mit aufgeklapptem „Filters (n)“-Bereich (Idee 0014).

**Prüfung**
- Im Browser geprüft, Desktop 1280 px und 375 px: weit unten in der Liste einen Chip setzen, der
  auf wenige Rennen filtert; Regler von „any“ ganz nach links ziehen; Suche mit Treffer 0. Je Fall
  Toolbar-Position vorher/nachher im Bericht (Abweichung 0 px).
- Ist kein Browser verfügbar: `Klärung nötig` („im Browser nicht prüfbar“), denn die Prüfung ist
  der Kern.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
