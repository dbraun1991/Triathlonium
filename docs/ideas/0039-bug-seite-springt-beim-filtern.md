# 0039: Bug — Seite springt, wenn ein Filter die Liste verkürzt

Status: Umgesetzt · Value: 7 · Stand: 2026-12-01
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

**2026-12-01, Runner.**

**Reproduziert** auf HEAD `de196ca`, Chrome headless, `vite preview`, Jahr 2027, ganz nach unten gescrollt:
- 1280 px, Liste, Suche ohne Treffer: `scrollY` 4513 → 385, die Toolbar-Oberkante springt von **0 auf 175 px**.
  In der Tabelle: 2902 → 481, Toolbar 0 → 79 px.
- 1280 px, Liste, Chip „Middle“: `scrollY` 4513 → 1939. Die Toolbar bleibt bei 0, aber man landet mitten in den
  Ergebnissen (`#app` beginnt bei −1186 px), nicht an ihrem Anfang. Der Regler „Startgeld“ ganz nach links
  ergibt 4513 → 1250.
- 375 px, Liste, Suche ohne Treffer: 8831 → 707.

**Ursache:** `#app` wird beim Filtern kürzer als `scrollY` + Viewport. Der Browser klemmt dann `scrollY` auf die
neue Seitenhöhe. Liegt die Seite danach unter Hero + Viewport, verlässt die sticky Toolbar ihren Platz und
rutscht nach unten. Sonst landet man irgendwo in oder hinter den Ergebnissen.

Geändert:
- `src/style.css`: `#app` hat `min-height: calc(100vh - var(--tb-h))` (border-box) und `overflow-anchor: none`.
  Die Seite ist damit immer mindestens so hoch, dass die Toolbar kleben kann.
- `src/main.js`: neues `keepPlace(update)` / `refilter()`. Klebt die Toolbar vor dem Rendern, scrollt es danach
  ohne Animation auf `app.offsetTop − Toolbar-Höhe`. Dann beginnen die Ergebnisse direkt unter der Toolbar.
  Sonst bleibt `scrollY` unverändert.
  - Benutzt für: Distanz- und Schwimm-Chips, New only, alle vier Regler-Griffe, Suche, Sortierung, Jahr,
    Spaltenfilter der Tabelle und „Filter löschen“ der Tabelle.
  - Nicht benutzt für: Ansicht, Karten/Tabelle, Tabellensortierung, Karten-Ebenen und Detail-Dialog.
    Diese Wege sind unverändert, die Kriterien nennen sie nicht.

Test: `npm run build` grün.

Geprüft in Chrome headless, 1280 px und 375 px (Handy mit aufgeklapptem „Filters“), jeweils ganz unten gescrollt.
Ansichten Liste, Tabelle, Kalender, Karte. Fälle: Chip Middle, Pool, Suche ohne Treffer, Sortierung Startgeld
(Liste), Jahr 2026, Fahrzeit-Min ganz rechts, Spaltenfilter Name ohne Treffer (Tabelle), New only:
- **Toolbar-Oberkante vorher/nachher in allen Fällen 0 → 0 px**, also 0 px Abweichung.
- Der Abstand zwischen Toolbar-Unterkante und `#app` ist danach **0 px**, die Ergebnisse beginnen direkt darunter
  (`scrollY` → 560).
- New only ist mit den heutigen Daten ausgeblendet, weil kein Rennen „neu“ ist. Ich habe es für den Test
  eingeblendet und geklickt (0 Treffer): ebenfalls 0 → 0 px, Abstand 0. Der Hinweis „No races match“ springt nicht.
- **Regler ziehen** (Startgeld max von 100 bis 25 in 16 Schritten): Toolbar-Oberkante und Regler bleiben bei jedem
  Schritt stehen (1280 px: 0/121, 375 px: 0/369).
- **Hero sichtbar** (`scrollY` 120, Toolbar noch nicht klebend): Chip, Pool, Suche ohne Treffer lassen
  `scrollY` bei 120 → 120 und die Toolbar bei 440 → 440, auf 1280 px und 375 px.
- Karte: Filtern setzt wie bei den anderen Ansichten an den Kartenanfang unter der Toolbar, sonst unverändert.
  Der Dialog ist nicht betroffen (`open()` rendert nicht).
- Keine Animation (`behavior: 'instant'`), also kein Problem mit `prefers-reduced-motion`.
- Keine Konsolenfehler.

Nicht geprüft: echter Finger am Handy (nur emuliert), Firefox/Safari. Reiter „Anmeldungen“ (0036) gibt es noch nicht.
