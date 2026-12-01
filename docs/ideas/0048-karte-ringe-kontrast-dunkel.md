# 0048: Karte — Kontrast der Entfernungsringe im Dark Mode

Status: Agent Ready · Value: 4 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („Distance rings kontrast in dakmode prüfen“)
Berührt: src/style.css, src/map.js (falls ein zweiter Strich nötig ist), src/views.js (Legenden-Muster, falls nötig)
Konflikte: Idee 0024 (Ringfarbe `#444` hell / `#ddd` dunkel) — gelöst: diese Idee legt die Ringfarbe neu fest
Hängt ab von: –

## Idee

Vermutung der Hauptsitzung (zu prüfen): Im Dark Mode werden die Ringe `#ddd`
(`src/style.css`, `--ring`). Die OSM-Kacheln bleiben aber auch im Dark Mode **hell** (Land ≈ `#f2efe9`).
Hellgrau auf hellbeiger Karte ist kaum zu sehen. Die Ringfarbe richtet sich nach dem Theme,
müsste sich aber nach den Kacheln richten. Die Beschriftungen „25 km“ usw. haben `#ddd` auf einem
Schatten in der dunklen Fläche und sind vermutlich lesbar, aber ebenfalls zu prüfen.

## Akzeptanzkriterien

**Messen (vorher)**
- Im Browser (Chrome headless), Dark und Light, Zoom 7 und 10: Kontrast von Ringlinie und
  Ringbeschriftung gegen die typischen Kachelfarben (Land `#f2efe9`, Wald `#add19e`, Wasser `#aad3df`,
  Siedlung `#e0dfdf`, Ackerland `#eef0d5`) berechnen und im Bericht als Tabelle nennen. Screenshots
  beschrieben.

**Ziel (nachher)**
- Ringlinie in **beiden** Themes ≥ **3 : 1** gegen alle fünf Kachelfarben, Beschriftung ≥ **4,5 : 1**
  gegen ihren direkten Hintergrund (Text-Halo zählt als Hintergrund).
- Bevorzugt eine Lösung, die auf jedem Untergrund trägt: dunkle gestrichelte Linie (z. B. `#333`) mit
  hellem Halo darunter (zweiter, breiterer heller Strich, gleiche Strichelung oder durchgehend),
  unabhängig vom Theme. Beschriftung entsprechend: dunkler Text mit hellem Halo **oder** heller Text
  mit dunklem Halo — aber in beiden Themes gleich, weil die Kacheln gleich sind.
- Ringe bleiben unter den Pins, nicht klickbar, Strich 6/4 wie bisher; sie dürfen die Pin-Formen
  (Idee 0038) nicht überdecken oder mit ihnen verwechselt werden.
- Legende: das Ring-Muster entspricht der neuen Linie (heute `--muted`, gestrichelt) und ist in
  beiden Themes auf der Legendenfläche ≥ 3 : 1.
- Statische Fallback-Karte: nicht betroffen (keine Ringe).

**Prüfung**
- Messwerte vorher/nachher, Screenshots Dark und Light bei Zoom 7 und 10, beschrieben.
- Ist kein Browser verfügbar: Kontrast nur rechnerisch, im Bericht „im Browser nicht geprüft“.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
