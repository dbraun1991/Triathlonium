# 0024: Karte — Pins nach Fahrzeit färben und km-Ringe (beides umschaltbar)

Status: Agent Ready · Value: 6 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („7 is nice, if feature and toggle-able“; „always travel times by car, and almost straight line km rings“)
Berührt: src/map.js, src/main.js, src/views.js, src/style.css, src/i18n.js, README.md
Konflikte: –
Hängt ab von: Idee 0022 (Leaflet-Karte), Idee 0023 (Autofahrzeiten)

## Idee

Auf der Leaflet-Karte gibt es zwei unabhängige Ebenen zum Einschalten: (1) Pins nach Autofahrzeit
ab Duisburg einfärben, (2) Ringe in Luftlinie um Duisburg. So sieht man auf einen Blick, was nah ist.

## Akzeptanzkriterien

**Umschalter**
- Zwei Checkboxen als Leaflet-Control oben rechts in der Karte: „Drive time“ und „Distance rings“
  (DE „Fahrzeit“ / „Entfernungsringe“, über `t()`). Beide sind standardmäßig aus, per Tastatur
  bedienbar und auf dem Handy (375 px) erreichbar, ohne die Zoom-Knöpfe zu überdecken.
- Zustand im Link wie bei Idee 0016: `drive=1`, `rings=1`, nur wenn an, per `replaceState`.
  Kein `localStorage`. Bleibt beim Filterwechsel und beim Wechsel List ↔ Map erhalten.

**Fahrzeit-Färbung**
- Wenn an, bekommt jeder Pin die Farbe seiner Autofahrzeit-Stufe: ≤ 30 min, ≤ 60 min, ≤ 90 min,
  > 90 min. Die Skala reicht von nah (kräftig) bis fern (blass) oder ist eine gut unterscheidbare
  sequenzielle Reihe, auf der Karte in hell und dunkel lesbar. Pins ohne Fahrzeit sind grau.
- Die Status-Form aus Idee 0020 (voll, Ring, Kreuz) bleibt erhalten. Nur die Farbe ersetzt das Orange.
  Aus = wieder Orange.
- Legende unter der Karte zeigt bei „an“ zusätzlich die vier Stufen mit Farbe.
- Das Hover-Label zeigt zusätzlich die Fahrzeit („🚗 0:45“).

**Ringe**
- Wenn an, erscheinen gestrichelte Kreise (`L.circle`, Radius in Metern) um Duisburg Hbf bei
  25, 50, 100 und 150 km Luftlinie. Jeder Ring hat eine kleine Beschriftung „25 km“ usw., die
  bei jedem Zoom lesbar bleibt.
- Die Ringe sind nicht klickbar (`interactive: false`) und blockieren keine Pins. Sie liegen unter den Pins.
- Die Legende nennt sie „Straight-line distance“ (DE „Luftlinie“), damit sie niemand mit Fahr-km verwechselt.

**Fallback und Rest**
- In der statischen Fallback-Ansicht (ADR-0021, ohne Leaflet) erscheinen die Umschalter nicht.
  Kein Fehler, auch wenn `drive=1`/`rings=1` im Link stehen.
- `README.md` (Abschnitt Features / teilbare Links) um die zwei Ebenen und die Parameter ergänzen.
- Im Browser geprüft: beide Umschalter an/aus, Link mit `drive=1&rings=1` öffnet sie direkt, 375 px
  ohne horizontales Scrollen. Ergebnis im Bericht.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
