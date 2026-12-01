# 0024: Karte — Pins nach Fahrzeit färben und km-Ringe (beides umschaltbar)

Status: Agent Ready · Value: 6 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („7 is nice, if feature and toggle-able“; „always travel times by car, and almost straight line km rings“)
Berührt: src/map.js, src/main.js, src/views.js, src/style.css, src/i18n.js, README.md
Konflikte: –
Hängt ab von: Idee 0022 (Leaflet-Karte), Idee 0023 (Autofahrzeiten), Idee 0025 (Home-Konstante)

## Idee

Auf der Leaflet-Karte gibt es zwei unabhängige Ebenen zum Einschalten: (1) Pins nach Autofahrzeit
ab Duisburg-Neudorf einfärben, (2) Ringe in Luftlinie um Duisburg-Neudorf. So sieht man auf einen Blick, was nah ist.

## Akzeptanzkriterien

**Umschalter**
- Zwei Checkboxen als Leaflet-Control oben rechts in der Karte: „Drive time“ und „Distance rings“
  (DE „Fahrzeit“ / „Entfernungsringe“, über `t()`). Beide sind standardmäßig aus, per Tastatur
  bedienbar und auf dem Handy (375 px) erreichbar, ohne die Zoom-Knöpfe zu überdecken.
- Zustand im Link wie bei Idee 0016: `drive=1`, `rings=1`, nur wenn an, per `replaceState`.
  Kein `localStorage`. Bleibt beim Filterwechsel und beim Wechsel List ↔ Map erhalten.

**Fahrzeit-Färbung**
- Wenn an, bekommt jeder Pin die Farbe seiner Autofahrzeit-Stufe (sequenziell, nah = dunkel):
  ≤ 30 min `#3b0f70`, ≤ 60 min `#8c2981`, ≤ 90 min `#de4968`, > 90 min `#fe9f6d`.
  Pins ohne Fahrzeit sind grau `#9a9a9a`. Heller Rand und Schatten wie bei 0020 bleiben.
  Rad-nahe Events (Idee 0023, „by bike“) bekommen die dunkelste Stufe `#3b0f70`; ihr Hover-Label zeigt „🚲“ statt der Zeit.
- Die Status-Form aus Idee 0020 (voll, Ring, Kreuz) bleibt erhalten. Nur die Farbe ersetzt das Orange.
  Aus = wieder Orange.
- Legende unter der Karte zeigt bei „an“ zusätzlich die vier Stufen mit Farbe: „≤ 30 min“,
  „≤ 60 min“, „≤ 90 min“, „> 90 min“ (in allen Sprachen gleich), davor „Drive time:“ (DE „Fahrzeit:“).
- Das Hover-Label zeigt zusätzlich die Fahrzeit („🚗 0:45“).

**Ringe**
- Wenn an, erscheinen gestrichelte Kreise (`L.circle`, Radius in Metern) um Home (Duisburg-Neudorf, Konstante aus Idee 0025) bei
  25, 50, 100 und 150 km Luftlinie: Linie `#444` (dunkles Theme `#ddd`), 1,5 px, Strich 6/4, ohne Füllung. Jeder Ring hat eine kleine Beschriftung „25 km“ usw., die
  bei jedem Zoom lesbar bleibt.
- Die Ringe sind nicht klickbar (`interactive: false`) und blockieren keine Pins. Sie liegen unter den Pins.
- Die Legende nennt sie „Straight-line distance“ (DE „Luftlinie“), damit sie niemand mit Fahr-km verwechselt.

**Fallback und Rest**
- In der statischen Fallback-Ansicht (ADR-0021, ohne Leaflet) erscheinen die Umschalter nicht.
  Kein Fehler, auch wenn `drive=1`/`rings=1` im Link stehen.
- `README.md` (Abschnitt Features / teilbare Links) um die zwei Ebenen und die Parameter ergänzen.
- Im Browser geprüft: beide Umschalter an/aus, Link mit `drive=1&rings=1` öffnet sie direkt, 375 px
  ohne horizontales Scrollen. Ergebnis im Bericht. Ist kein Browser verfügbar, im Bericht „im Browser nicht geprüft“ vermerken. Das ist kein Grund für Rot.
- Falls Idee 0019 (FR/ES) schon umgesetzt ist: neue Texte auch in `fr` und `es`. Sonst nur `en` und `de`.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
