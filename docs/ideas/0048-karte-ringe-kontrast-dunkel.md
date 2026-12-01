# 0048: Karte — Kontrast der Entfernungsringe im Dark Mode

Status: Umgesetzt · Value: 4 · Stand: 2026-12-01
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

**2026-12-01, Runner.** Die Vermutung stimmt: Die Ringe richteten sich nach dem Theme, die OSM-Kacheln bleiben aber
hell.

**Kontrast der Ringlinie gegen die Kachelfarben (berechnet, WCAG):**

| Linie | Land #f2efe9 | Wald #add19e | Wasser #aad3df | Siedlung #e0dfdf | Acker #eef0d5 |
|---|---|---|---|---|---|
| vorher hell `#444` | 8,49 | 5,75 | 6,07 | 7,32 | 8,38 |
| **vorher dunkel `#ddd`** | **1,18** | **1,25** | **1,18** | **1,02** | **1,17** |
| nachher (beide Themes) `#333` | 11,01 | 7,45 | 7,88 | 9,50 | 10,87 |

Dazu jetzt ein heller Halo `#fff`, 4 px breit, 85 % deckend, unter der gestrichelten Linie. Er trägt auch auf
dunklen Flächen wie Straßen und dem Kartenrand.

**Beschriftungen:**
- Vorher hell `#444` auf weißem Halo: 9,74 : 1. Vorher dunkel `#ddd` auf einem Halo in `--surface` #16202b (dunkle
  Flecken auf heller Karte): 12 : 1, aber als dunkler Klecks auf der hellen Karte.
- Nachher in beiden Themes `#222` auf weißem Halo: **15,9 : 1**.

**Legende:**
- Vorher gestrichelt in `--muted`: 5,46 : 1 hell, 6,45 : 1 dunkel.
- Nachher dieselbe Linie wie auf der Karte als kleines SVG: `#333` gestrichelt auf weißem Halo. Gegen `--surface`:
  hell 12,6 : 1 (Linie), dunkel 16,5 : 1 (Halo); ≥ 3 : 1 in beiden Themes.

Geändert:
- `src/map.js`: Je Ring jetzt zwei Kreise: der Halo (`home-ring-halo`, Gewicht 4, durchgehend), darüber die Linie
  (`home-ring`, 1,5, Strich 6/4 wie bisher).
  - Beide liegen in der Overlay-Ebene unter den Pins, sind nicht klickbar und haben keine Füllung, können also nicht
    mit den Pin-Formen (0038) verwechselt werden.
- `src/style.css`:
  - Die themenabhängige Variable `--ring` ist entfernt. Linie `#333`, Halo `#fff`.
  - Beschriftung `#222` mit weißem Text-Halo, in beiden Themes gleich.
  - `.ring-swatch` ist jetzt ein Inline-Element ohne eigenen Rahmen.
- `src/views.js`: Das Legenden-Muster ist ein Inline-SVG (Halo + gestrichelte Linie).

Test: `npm run build` grün.

Geprüft in Chrome headless, vorher (HEAD `8a68217`) und nachher, hell und dunkel, Zoom 7 und 10, mit `rings=1`.
- Computed Styles vorher: hell Linie #444, dunkel #ddd ohne Halo. Nachher: in beiden Themes Linie #333, Halo #fff,
  Text #222 mit weißem Schatten.
- **Screenshots** (beschrieben):
  - Vorher dunkel, Zoom 7: Die Ringe sind auf der hellen Karte praktisch unsichtbar; nur „25 km / 50 km / 100 km“
    erscheinen als dunkle Flecken.
  - Nachher dunkel, Zoom 7: vier deutliche gestrichelte Ringe mit hellem Saum, gut sichtbar über Wald, Siedlung
    (Ruhrgebiet) und Wasser. Die Beschriftungen sind dunkel auf weißem Halo. Die Pins liegen sichtbar über den Ringen.
  - Nachher dunkel, Zoom 10 (Dortmund/Hagen): Die Ringbögen sind klar sichtbar, auch über rosa Autobahnen und grauen
    Siedlungsflächen.
  - Hell sieht genauso aus wie dunkel, weil die Ringe nicht mehr vom Theme abhängen.
- Keine Konsolenfehler.

Die statische Fallback-Karte ist nicht betroffen (keine Ringe).
