# 0029: Fahrzeit-Filter mit Balkendiagramm und Regler in ganzen Minuten

Status: Agent Ready · Value: 7 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („ja, auch für fahrzeug regler prüfen lassen“, nach Idee 0028) · Befund der Hauptsitzung, 2026-12-01: Autozeiten (Entwurf 0023) liegen bei 18–158 min, gleichmäßig verteilt. Beim heutigen Schieber (30–240 min) ändern die Stufen ab 165 min nichts mehr.
Berührt: index.html, src/main.js, src/style.css, src/i18n.js, README.md
Konflikte: Idee 0012/0023 (Schieber 30–240 min in 15er-Schritten, Parameter `travel`) — gelöst: nur Spanne, Schritt und Anzeige ändern sich. Die Filterregel bleibt: Events ohne Zeit bleiben sichtbar, 🚲-Events bestehen immer.
Hängt ab von: Idee 0023 (Autominuten, 🚲-Regel), Idee 0028 (dasselbe Balkendiagramm; der Code wird wiederverwendet, nicht kopiert)

## Idee

Dasselbe Muster wie beim Startgeld (Idee 0028), jetzt für die Fahrzeit: ein kleines Balkendiagramm
über dem Regler, der Regler läuft in ganzen Minuten.

## Akzeptanzkriterien

**Regler**
- `#travel`: Schritt **1 min**. Das linke Ende liegt bei 15 min. Das rechte Ende ist die größte Minute
  im aktiven Modus über alle Jahre, aufgerundet auf 30 min (heute mit dem Auto 180). Diese Position
  heißt **„any“**. Anzeige wie bisher „≤ 0:47“, dazu die Trefferzahl wie in 0028 („· 24 races“, DE
  „24 Rennen“).
- Die Filterregel bleibt unverändert: Events ohne Fahrzeit bleiben sichtbar, rad-nahe Events (🚲)
  bestehen jeden Wert.
- Link: `travel=<ganze Minuten>` wie bisher. Werte ab dem rechten Ende gelten als any und werden nicht
  geschrieben. Werte unter 15 werden auf 15 gesetzt, Nicht-Zahlen ignoriert. Alte Links (`travel=90`)
  funktionieren weiter.
- Tastatur: Pfeiltasten 1 min, Bild↑/Bild↓ 10 min. Die Feldbreite bleibt fest (Idee 0021).

**Balkendiagramm**
- Dieselbe Komponente wie in 0028, mit dem gleichen Aussehen, der gleichen Ausrichtung zur Spur und
  höchstens 28 px Höhe. Jede Klasse umfasst **10 min**. 🚲-Events zählen zur ersten Klasse. Events ohne
  Zeit zählen nicht mit.
- Gezählt wird mit allen anderen aktiven Filtern, ohne den Fahrzeit-Filter selbst. Das Diagramm
  aktualisiert sich bei jeder Filteränderung, auch beim Startgeld-Regler (und umgekehrt).
- Falls Idee 0026 (Auto/ÖPNV) schon umgesetzt ist, folgen Diagramm, rechtes Ende und Trefferzahl dem
  aktiven Modus. Beim Moduswechsel rastet ein gesetzter Wert auf das neue rechte Ende ein, wenn er
  darüber liegt. Ist 0026 noch nicht umgesetzt, gilt alles für das Auto (0026 bekommt dazu ein
  Kriterium).

**Passt es? (Prüfung vor dem Fertigmelden)**
- Desktop (1280 px): Beide Diagramme stehen in derselben Toolbar-Reihe. Die Toolbar wird insgesamt
  höchstens **28 px** höher als vor Idee 0028, also nicht noch einmal 28 px zusätzlich.
- Handy (375 px): Im Bereich „Filters (n)“ passt alles ohne horizontales Scrollen. Beide Spuren sind
  mindestens 200 px breit.
- Im Bericht die Screenshots beschreiben (Desktop und 375 px, jeweils hell und dunkel) und die Maße
  nennen.
- Wird eine Grenze gerissen oder ist kein Browser verfügbar: Änderungen zurücksetzen und `Klärung
  nötig` setzen, mit den Maßen und einem Vorschlag.

**Rest**
- Neue Texte in allen Sprachtabellen (`en`, `de`, `fr`, `es`), der i18n-Check ist grün.
- `README.md` anpassen (Features: Fahrzeit-Filter).
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
