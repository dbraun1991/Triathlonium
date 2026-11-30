# 0018: Karte — Name beim Hover über einen Pin

Status: Umgesetzt · Value: 6 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („auf der Karte beim Mouseover einer Bubble zumindest den Namen anzeigen“)
Berührt: src/views.js, src/style.css
Konflikte: –
Hängt ab von: –

## Idee

Die Pins der Kartenansicht haben nur ein `title`-Attribut. Der Browser zeigt es erst nach einer
Verzögerung und klein an, viele merken es gar nicht. Beim Hover soll sofort ein sichtbares Label
mit dem Namen des Rennens erscheinen.

## Akzeptanzkriterien

- Hover mit der Maus **und** Tastaturfokus (`:focus-visible`) auf einem Pin zeigen sofort (ohne
  Verzögerung) ein Label direkt am Pin: Zeile 1 der Eventname (fett), Zeile 2 Ort und Datum im
  üblichen Format (z. B. „Aachen · Sun 3 May“).
- Das Label liegt über allen anderen Pins, bleibt innerhalb der Karte (Pins nahe dem rechten,
  linken oder oberen Rand: Label klappt nach innen) und erzeugt kein horizontales Scrollen bei
  375 px. Es wird durch das Vergrößern des Pins beim Hover nicht mitskaliert.
- Gut lesbar in hell und dunkel (gleiche Optik wie die `figcaption` oder Karten-Hintergrund mit Rand).
- Das native `title` am Pin entfällt, damit nicht zwei Tooltips erscheinen; `aria-label` bleibt
  unverändert. Klick öffnet weiterhin den Detaildialog. Auf Touch-Geräten ändert sich nichts.
- Name und Ort aus den Daten über `esc()`; keine Bibliothek; `npm run build` grün.

## Offene Fragen

–

## Umsetzung

Runner, 2026-12-01.

- `src/views.js`, `renderMap`: Pin = `<button class="pin">` mit `<span class="dot st-<status>">` und
  `<span class="pin-label" aria-hidden="true"><b>Name</b>Ort · Sun 2 May</span>` (alles über `esc()`).
  `title` entfällt, `aria-label` unverändert. Randlogik: `x < 30 %` → Label nach rechts ausgerichtet
  (`lab-l`), `x > 70 %` → nach links (`lab-r`), `y < 25 %` → unter dem Pin (`lab-b`).
- `src/style.css`: Farbe und Vergrößerung sitzen auf `.dot`, das Label skaliert nicht mit. Label im
  Karten-Stil (`--surface`, Rand `--line`, Schatten, max. 200 px), sofort sichtbar bei
  `:focus-visible` und — nur in `@media (hover: hover)` — bei `:hover`, damit sich auf Touch nichts
  ändert. Pin mit Label bekommt `z-index: 4`.

Prüfung (Headless Chrome per DevTools-Protokoll, gebauter Stand, `?view=map`):
- 33 Pins, 0 `title`, Statusfarben unverändert (grün/orange), kein Label ohne Hover.
- Headless meldet `(hover: none)`; mit `--blink-settings=primaryHoverType=2,…` (Maus) getestet:
  echte Mausbewegung über jeden Pin → Label sofort sichtbar, mit Name/Ort/Datum, innerhalb der Karte —
  1280 px hell 32/33 (der 33. lag in diesem Scrollzustand unter der sticky Toolbar), 375 px dunkel 33/33;
  kein horizontales Scrollen; nach dem Verlassen kein Label mehr.
- Der erste Lauf mit Schwelle 18 % zeigte Steinfurt bei 375 px oben abgeschnitten → Schwelle 25 %.
- Screenshots: Bochum-Label liegt im dichten Ruhrgebiet über den Nachbar-Pins (hell und dunkel);
  Steinfurt-Label klappt nach unten.
- Tastatur: Tab auf den ersten Pin zeigt das Label (`display: block`), Enter öffnet den Dialog;
  Mausklick öffnet ihn ebenfalls.
- Touch-Gerät nicht geprüft (nur über die Media-Query abgesichert). `npm run build` grün.
