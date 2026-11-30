# 0021: Bug — Animations-Schieber flackert je nach Geschwindigkeit

Status: Agent Ready · Value: 6 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („der Animation-Slider flackert je nach gewählter Schnelligkeitszahl“)
Berührt: src/main.js, src/style.css
Konflikte: –
Hängt ab von: –

## Idee

Der Schieber „Animation“ im Hero (`#speed`, 0–3 in 0,25-Schritten) flackert bei manchen Werten.
Analyse der Hauptsitzung, zwei vermutliche Ursachen (nicht im Browser bestätigt):

1. **Layout-Sprung:** `.speed output` hat nur `min-width: 3ch`. „1×“ und „off“ passen hinein,
   „0.25×“ oder „1.75×“ nicht. Die Pille ist rechts verankert und wird nach links breiter. Dadurch
   rutscht der Schieber unter dem Mauszeiger weg, der Wert springt, die Breite ändert sich wieder,
   und das Ganze schaukelt sich auf.
2. **Animations-Sprung:** `setSpeed()` setzt `--k = 1/v` und damit die `animation-duration`. Ändert
   sich die Dauer mitten im Lauf, rechnet der Browser den Fortschritt neu, und Läufer, Wellen und
   Wolken springen an eine andere Stelle.

## Akzeptanzkriterien

- Zuerst im Browser nachstellen (z. B. headless Chrome wie bei Idee 0011) und im Bericht festhalten,
  welche Ursache(n) zutreffen.
- Die Anzeige hat eine feste Breite für den längsten Text („0.25×“), mit `tabular-nums`. Pille und
  Schieber verschieben sich bei keinem Wert von 0 bis 3 um auch nur einen Pixel.
- Ein Geschwindigkeitswechsel ändert nur das Tempo, die Position bleibt. Weg dafür: `playbackRate`
  der laufenden Animationen im Hero (`hero.getAnimations({ subtree: true })`) statt `--k` bzw. der
  Dauer. 0 pausiert wie bisher, `prefers-reduced-motion` gilt weiter.
- Ziehen über den ganzen Bereich 0 → 3 → 0 läuft ohne Flackern; „off“ und „1×“ funktionieren wie vorher.
- Gespeicherter Wert beim Laden wird wie bisher übernommen (vorhandener `localStorage`-Zugriff
  bleibt, **kein neuer**).
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
