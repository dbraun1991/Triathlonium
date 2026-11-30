# 0018: Karte — Name beim Hover über einen Pin

Status: Agent Ready · Value: 6 · Stand: 2026-12-01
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

(trägt der Runner ein)
