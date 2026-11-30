# 0020: Kartenpins in Orange, Status über die Form

Status: Agent Ready · Value: 5 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („die Karte ist recht grün gehalten, Bubbles bitte in Orange“)
Berührt: src/style.css, src/views.js
Konflikte: –
Hängt ab von: –

## Idee

Die meisten Pins sind `confirmed` und damit grün (#1a9d5a). Auf der grünen OSM-Karte gehen sie
unter. Alle Pins werden orange; den Status zeigt künftig die Form statt der Farbe.

## Akzeptanzkriterien

- Pins (`.pin.st-*`) und Legendenpunkte (`.map-legend .dot.st-*`) zeigen:
  - `confirmed`: volles Orange.
  - `tentative`: oranger Ring mit weißer Mitte.
  - `unverified`: grauer Ring mit weißer Mitte.
  - `cancelled`: grauer Punkt mit rotem Kreuz (✕), z. B. per CSS-Pseudo-Element.
- Ein kräftiges Orange (Richtwert `#f26b1d`), das sich vom Grün und Beige der Karte klar abhebt;
  jeder Pin behält einen hellen Rand bzw. Schatten, damit er auch auf Straßen und Städten erkennbar ist.
  Ring und Kreuz sind auch in der Handy-Größe (13 px) klar unterscheidbar.
- Legende unter der Karte nutzt dieselben Formen; Beschriftung unverändert.
- Die Klassen `st-*` gelten nur auf der Karte. Badges in Liste, Kalender und Detail (`s-*`) bleiben
  unverändert.
- Hover-Zustand (Vergrößern, Umriss) und das Hover-Label aus Idee 0018 funktionieren weiter.
- Kein neues Bild, `public/map-nrw.jpg` bleibt; `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
