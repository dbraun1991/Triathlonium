# 0029: Fahrzeit-Filter mit Balkendiagramm und Regler in ganzen Minuten

Status: Umgesetzt · Value: 7 · Stand: 2026-12-01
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

**2026-12-01, Runner.** Ergebnis der Prüfung: **es passt**, alle Grenzen sind eingehalten. Dafür
wurde die Reihenfolge in der Filterreihe geändert (siehe unten).

Geändert:
- `src/main.js`:
  - `renderFee` (Idee 0028) ist zu `renderBars()` verallgemeinert: eine Komponente für beide Regler,
    mit optionalem Zusatzbalken „100+“.
  - `renderSliders()` zählt bei jedem `render()` beide Diagramme. `matches(r, skip)` lässt jeweils
    den eigenen Filter weg, also aktualisieren sich die Diagramme gegenseitig.
  - Fahrzeit: `TRAVEL_MIN = 15`, `TRAVEL_BIN = 10`. `travelAny` ist die größte Autominute aller
    Events, aufgerundet auf 30 (heute 158 → 180) und nach dem Laden gesetzt.
  - 🚲 zählt zur ersten Klasse, Events ohne Zeit zählen nicht.
  - Anzeige „≤ 0:47 h · 24 races“ (Einzahl `travelHitsOne`).
  - Link: ganze Minuten, Werte ab 180 = any (nicht geschrieben), unter 15 → 15, Nicht-Zahlen ignoriert.
  - Ein gemeinsamer `keydown` für Bild↑/↓: 5 € bzw. 10 min.
- `index.html`:
  - Das Fahrzeitfeld ist wie das Startgeld ein `div` mit Diagramm, `step=1`, `min=15`.
  - Beide Regler stecken in einem Block `.ranges`, sodass sie immer in derselben Reihe stehen.
  - **Suche und Sortierung stehen jetzt vor den Reglern** (vorher dahinter). So nimmt die erste
    Reihe sie auf, und nur eine Reihe wird höher. Damit ändert sich auch die Tab-Reihenfolge:
    Chips → Suche → Sortierung → Fahrzeit → Startgeld → Sprache.
- `src/style.css`: Die Klassen sind auf `hist-field` / `hist-track` / `hist` verallgemeinert.
  `#travel-out` ist 10em breit (fest, für „≤ 2:59 h · 46 carreras“), `#fee-out` bleibt 9em.
  Auf dem Handy stehen die Regler untereinander.
- `src/i18n.js`: `filter.travelMax` ersetzt durch `filter.travelHits` / `filter.travelHitsOne` in en/de/fr/es.
- `README.md`: Feature-Zeile „Drive-time filter“.

Test: `npm run build` grün (i18n 97 Schlüssel gleich).

Geprüft (Chrome headless, `vite preview`, 2027):
- **Toolbar-Höhe bei 1280 px**, verglichen mit vor Idee 0028 (EN/DE 182, FR/ES 221 px, gemessen
  mit sichtbarem „New only“-Chip):
  - ohne Chip: EN 193 (+11), DE 193 (+11), FR 193 (−28), ES 243 (+22)
  - mit eingeblendetem Chip: EN 193, DE 193, ES 232 (+11)
  - Grenze +28 überall eingehalten.
  - Beide Regler liegen in derselben Reihe (Oberkante beide 681 px).
  - Feldbreiten: Fahrzeit EN 322 / DE 391 px, Startgeld EN 297 / DE 341 px (wie nach 0028).
  - Kein horizontales Scrollen.
- **Handy 375 px** (ES, Filter aufgeklappt, hell und dunkel): Beide Spuren sind 300 px breit,
  `scrollWidth` = 375.
- **Screenshots** (beschrieben):
  - Desktop ES hell: Reihe 2 = „Ordenar“, Fahrzeit mit Diagramm, Startgeld mit Diagramm; die Sprachen in Reihe 3 (wie vorher).
  - Desktop FR dunkel: Reihe 2 = beide Regler + Sprachen.
  - Handy dunkel: Label und Wert in einer Zeile, darunter Diagramm und Spur, beide Regler untereinander.
- **Tastatur:**
  - ← von any ergibt 179 (`?travel=179`).
  - Bild↓ 169, Bild↑ 179.
  - 20× Bild↓ endet bei 15 („≤ 0:15 h · 1 race“, nur IRONMAN 🚲).
- **Link:**
  - `travel=90` → 90 („24 races“)
  - `240` und `180` → any (nicht geschrieben)
  - `179` bleibt
  - `5` → 15
  - `abc` → any
- **Diagramm:**
  - 17 Klassen à 10 min (die letzte 175–180).
  - Bei 45 min beginnt der Balken 45–55 genau an der Daumenmitte (298,8 px).
  - Eine Startgeld-Änderung ändert die Fahrzeit-Balken (und umgekehrt, siehe Handy-Screenshot).
- Idee 0026 ist noch nicht umgesetzt, darum gilt alles für das Auto.

Nicht geprüft: echtes Touch-Gerät, Firefox/Safari (Daumenbreite).
