# 0021: Bug — Animations-Schieber flackert je nach Geschwindigkeit

Status: Umgesetzt · Value: 6 · Stand: 2026-12-01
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

Runner, 2026-12-01.

**Nachgestellt (Headless Chrome per DevTools-Protokoll, 1280 px, vor der Änderung) — beide Ursachen treffen zu:**
1. Layout-Sprung: Pillenbreite 238,1 / 241,5 / 248,8 px je nach Text („1×“ / „0.5×“ / „0.25×“);
   der Schieber beginnt bei 1079 / 1075,6 / 1068,3 px — er rutscht um bis zu 10,7 px unter dem Zeiger weg.
2. Animations-Sprung: beim Wechsel 1 → 2 springen Läufer/Rad/Schwimmer um +439 / +792 / +305 px,
   bei 2 → 0,5 um −733 / +84 / −451 px usw.

**Änderung:**
- `src/style.css`: `.speed output` mit fester Breite `5ch`, rechtsbündig, `tabular-nums`. Alle
  `calc(… * var(--k, 1))` in den Hero-Animationen durch die festen Dauern ersetzt.
- `src/main.js`, `setSpeed()`: kein `--k` mehr; bei v > 0 `updatePlaybackRate(v)` für
  `hero.getAnimations({ subtree: true })`; 0 pausiert weiter über `.paused`. Kein neuer `localStorage`-Zugriff.

**Prüfung (nachher):**
- Alle 13 Werte 0 … 3: Pille links 980,3 px / Breite 252,7 px, Schieber links 1064,4 px — jeweils ein
  einziger Wert; Text passt in die Anzeige.
- Tempowechsel 2, 0,5, 3, 1,25, 1: Versatz der drei Athleten jeweils 0 px.
- Echtes Ziehen mit der Maus 0 → 3 → 0 (82 Schritte): Schieber-Position konstant, Wert ohne
  Rücksprünge, am Ende 0 und pausiert.
- „off“: keine Animation läuft weiter; „1×“: läuft wieder, `playbackRate` 1.
- Gespeichertes Tempo 2,5 beim Neuladen übernommen (Anzeige „2.5×“, `playbackRate` 2,5);
  `localStorage` nur `speed` wie bisher.
- `prefers-reduced-motion: reduce`: 0 Animationen im Hero.
- `npm run build` grün. Flackern mit echtem Auge im Browser nicht beurteilt — gemessen über Positionen.
