# 0013: Kalender — Renntage am Wochenende wieder farbig

Status: Umgesetzt · Value: 7 · Stand: 2026-12-01
Quelle: Runner, 2026-11-30, bei Idee 0010 (docs/design-review.md, Befund 1, hoch)
Berührt: src/style.css
Konflikte: –
Hängt ab von: –

## Idee

Im Kalender überschreibt `.yd.weekend` (zwei Klassen) die Distanzfarbe `.d-sprint` / `.d-short` /
`.d-middle` (eine Klasse). Fast alle Rennen sind am Wochenende, daher steht die weiße Tageszahl im
hellen Thema auf blassem Grund und ist kaum lesbar; im dunklen Thema fehlt die Farbe ganz. Die
getönten Wochenenden wirken wie die „highlighted days“.

## Akzeptanzkriterien

- Renntage (`.yd.hit`) zeigen an jedem Wochentag die Farbe ihrer ersten Distanz, auch am Wochenende.
- Weiße Tageszahl auf Renntagen mit Kontrast ≥ 4,5:1 im hellen und dunklen Thema.
- Wochenend-Tönung bleibt nur an Tagen ohne Rennen und wird deutlich abgeschwächt (klar schwächer als
  ein Renntag, aber noch erkennbar), in hell und dunkel.
- Nur CSS; `npm run build` grün; Screenshot hell/dunkel 1280 px im Umsetzungsbericht beschrieben.

## Offene Fragen

- ~~Wochenend-Tönung ganz entfernen oder nur abschwächen?~~ **User, 2026-12-01: abschwächen.**

## Umsetzung

Runner, 2026-12-01. Nur `src/style.css`.

- `.yd.hit.d-sprint` / `.d-short` / `.d-middle` (drei Klassen, schlagen `.yd.weekend`) setzen die
  Distanzfarbe an jedem Wochentag.
- Kontrast: Weiß auf den bisherigen Farben erreicht nur 2,6 (Sprint `#2fb67c`), 2,5 (Short `#f08a24`)
  und 4,2:1 (Middle `#8b5cf6`). Im Kalender daher dunklere Töne derselben Farbfamilie:
  Sprint `#157f4f` (5,0:1), Short `#c2410c` (5,2:1), Middle `#6d28d9` (7,1:1). Die Badges in Liste
  und Dialogen behalten `--sprint` / `--short` / `--middle`.
- Wochenend-Tönung von 9 % auf 5 % Akzentfarbe abgeschwächt.

Prüfung:
- `npm run build` grün.
- Headless Chrome 1280 px, Kalender 2027, hell und dunkel: alle Renntage am Wochenende mit
  Hintergrund `rgb(21,127,79)` / `rgb(194,65,12)` / `rgb(109,40,217)`, Schrift weiß; Wochenende
  ohne Rennen `accent / 0.05`.
- Screenshot hell: grüne, orange und violette Kreise mit weißer Zahl, klar abgesetzt; Wochenenden
  als ganz zarte blaue Kreise noch erkennbar. Dunkel: gleiche Kreise gut sichtbar auf dunklen
  Monatskarten, Wochenend-Tönung sehr schwach, aber sichtbar.
- 2027 hat keinen Renntag unter der Woche; die Regel hängt nicht vom Wochentag ab (nicht eigens im Bild).
