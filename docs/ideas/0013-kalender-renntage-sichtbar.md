# 0013: Kalender — Renntage am Wochenende wieder farbig

Status: Agent Ready · Value: 7 · Stand: 2026-12-01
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

(trägt der Runner ein)
