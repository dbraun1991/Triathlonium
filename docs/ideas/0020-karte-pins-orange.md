# 0020: Kartenpins in Orange, Status über die Form

Status: Umgesetzt · Value: 5 · Stand: 2026-12-01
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

Runner, 2026-12-01. Nur `src/style.css` (`src/views.js` brauchte keine Änderung — Pins und Legende
tragen schon `.dot.st-<status>`).

- Die globalen `.st-*`-Farben ersetzt durch Regeln nur für `:is(.pin, .map-legend) .dot.st-*`:
  confirmed volles Orange `#f26b1d` mit weißem Rand; tentative weißer Kern, 3 px oranger Ring;
  unverified weißer Kern, 3 px grauer Ring (`#6b7785`); cancelled hellgrauer Punkt mit rotem ✕ aus
  `::before`/`::after` (`#d32f2f`). Ringe zusätzlich mit weißem Außenrand + Schatten.
- Legendenpunkte 13 px (vorher 10 px) mit denselben Formen; Beschriftung unverändert.

Prüfung (Headless Chrome per DevTools-Protokoll):
- Berechnete Stile je Status in Pin und Legende wie oben, Pin 16 px (1280) bzw. 13 px (375).
- Badges in der Liste (`s-*`) unverändert: grün / orange / grau / rot wie vorher.
- Screenshots 2026 (3 confirmed, 41 unverified, 1 cancelled = ITH-Hennesee) und 2027 (31 confirmed,
  2 tentative), jeweils 1280 px und 375 px vergrößert: orange Pins heben sich klar von Grün/Beige ab,
  Ringe und Kreuz bei 13 px unterscheidbar; Legende zeigt alle vier Formen.
- Hover (mit Zeigegerät-Flags): Label erscheint weiter (`display: block`).
- `public/map-nrw.jpg` unverändert; `npm run build` grün.

Hinweis: Das rote ✕ ist bei 16 px eher fein; gut erkennbar, aber das kleinste Merkmal der vier.
