# 0028: Startgeld-Filter mit Balkendiagramm und Regler in ganzen Euro

Status: Umgesetzt · Value: 8 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („bei verschiedenen Seiten habe ich ein balkendiagramm bzgl. der Daten gesehen und einen freien Regler bzgl. ganzen euros. geht sowas gut in diesem UI/UX konzept? bitte vom runner prüfen lassen, hoher value weil rückläufer“) · Prüfung der Hauptsitzung, 2026-12-01: Stufe 20 € ohne Treffer, 80–140 € ändern fast nichts, 30–40 € (19 Rennen) zu grob
Berührt: index.html, src/main.js, src/style.css, src/i18n.js, README.md
Konflikte: Idee 0012 (Schieber 20–150 €, 10er-Schritte) — gelöst: diese Idee ersetzt nur Spanne/Schritt/Anzeige, Filterregel (`cost.min`, unbekannt bleibt sichtbar) bleibt
Hängt ab von: –

## Idee

Wie bei Buchungsseiten: Über dem Startgeld-Schieber ein kleines Balkendiagramm, wie viele Rennen
in welchem Preisbereich liegen. Der Schieber läuft in ganzen Euro. Balken bis zum eingestellten
Wert sind farbig, darüber grau. So sieht man sofort, wo sich die Preise ballen.

Der Runner **prüft zuerst, ob es ins Toolbar-Konzept passt** (siehe „Passt es?“). Wenn nicht,
baut er es nicht halb, sondern setzt `Klärung nötig` mit Screenshots/Maßen.

## Akzeptanzkriterien

**Regler**
- `#fee`: Schritt **1 €**. Linkes Ende = günstigstes bekanntes `cost.min` aller Events (alle
  Jahre), abgerundet auf 5 € (heute 25 €). Rechtes Ende = **100 € = „any“** (zeigt alles, auch
  110/190/496 €). Werte dazwischen: „≤ 37 €“ wie bisher über `filter.feeMax`.
- Filterregel unverändert (Idee 0012): `cost.min <= Wert`, Events ohne Startgeld bleiben sichtbar.
- Neben dem Wert die Trefferzahl: „≤ 37 € · 24 races“ (DE „24 Rennen“, Einzahl beachten), bei
  „any“ ohne Zahl.
- Link: `fee=<ganze Euro>` wie bisher; Werte ≥ 100 = any (nicht geschrieben), Werte unter dem
  linken Ende werden auf das linke Ende gesetzt, Nicht-Zahlen ignoriert. Alte Links (`fee=40`)
  funktionieren weiter.
- Tastatur: Pfeiltasten 1 €, Bild↑/Bild↓ 5 € (falls der Browser es nicht selbst tut, per
  `keydown`). Kein Flackern der Breite (fester Platz wie Idee 0021).

**Balkendiagramm**
- Direkt über der Reglerspur, genauso breit wie die Spur und an ihr ausgerichtet (Balken für x € steht
  über der Reglerposition für x €). Klassen à **5 €**; der letzte Balken „100+“ sammelt alles ab 100 €.
- Gezählt werden die Rennen, die **alle anderen** aktiven Filter (Jahr, Distanz, Schwimmen, Fahrzeit,
  Suche, New only) erfüllen, nicht aber den Startgeld-Filter selbst. Das Diagramm aktualisiert sich bei
  jeder Filteränderung. Events ohne Startgeld zählen nicht mit.
- Höhe höchstens **28 px**, Balkenhöhe relativ zur größten Klasse, kleine Lücke zwischen den Balken,
  keine Achsen, keine Beschriftung. Balken ≤ Wert: Akzentfarbe des Reglers; darüber: neutrales Grau
  (Kontrast der Akzentbalken zum Hintergrund ≥ 3:1), helles und dunkles Theme.
- Inline-SVG oder `div`s, kein Diagramm-Paket (ADR-0002). `aria-hidden="true"` (die Information steht
  in der Trefferzahl). Klicks auf das Diagramm tun nichts.

**Passt es? (Prüfung vor dem Fertigmelden)**
- Desktop (1280 px): Die Toolbar wird dadurch höchstens **28 px** höher, Felder bleiben in einer
  sauberen Reihe, das Startgeld-Feld ist nicht breiter als heute + 40 px.
- Handy (375 px): Im „Filters (n)“-Bereich (Idee 0014) passt es ohne horizontales Scrollen, der
  Regler ist mit dem Daumen bedienbar (Spur ≥ 200 px).
- Screenshots (Desktop, 375 px, hell/dunkel) im Bericht beschreiben, Maße nennen.
- Wird eine Grenze gerissen: zurücksetzen, `Klärung nötig` mit den Maßen und einem Vorschlag
  (z. B. Diagramm nur im aufgeklappten Filterbereich). Ist kein Browser verfügbar: ebenfalls
  `Klärung nötig` („im Browser nicht prüfbar“), denn hier ist die Prüfung der Kern der Idee.

**Rest**
- Neue Texte in allen Sprachtabellen (`en`, `de`, `fr`, `es`), i18n-Check grün.
- `README.md` (Features: Startgeld-Filter) anpassen.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

**2026-12-01, Runner.** Ergebnis der Prüfung: **es passt**, alle Grenzen eingehalten.

Geändert:
- `index.html`: Das Startgeld-Feld ist jetzt ein `div` (role="group", `aria-labelledby`) statt `label`.
  So tun Klicks auf das Diagramm nichts (bei einem `label` würden sie den Regler fokussieren).
  `#fee` hat `step=1`, `max=100`, und `#fee-hist` steht über der Spur.
- `src/main.js`: `FEE_ANY = 100`, `FEE_BIN = 5`. `feeMin` ist das günstigste `cost.min` aller Events,
  abgerundet auf 5 € (heute 25 €), und wird nach dem Laden gesetzt. `renderFee()` zählt je 5-€-Klasse
  die Rennen des Jahres, die alle Filter außer dem Startgeld erfüllen (`matches(r, skipFee)`); Events
  ohne Startgeld zählen nicht. Es zeichnet die Balken (Spans, Höhe relativ zur größten Klasse) und
  schreibt die Trefferzahl, `filtered().length`, also die datierten Rennen des Jahres wie
  „n Rennen“ im Kalender. Das läuft in jedem `render()`. Link: Ganze Zahlen werden auf
  [feeMin, 100] begrenzt, 100 = any wird nicht geschrieben, Nicht-Zahlen werden ignoriert.
  Bild↑/Bild↓ ±5 € per `keydown`, die Pfeiltasten nativ ±1 €.
- `src/i18n.js`: `filter.feeMax` ersetzt durch `filter.feeHits` / `filter.feeHitsOne` (Einzahl) in en/de/fr/es.
- `src/style.css`: Gleiches Padding oben und unten (16 px) hält den Regler auf der Mittellinie der
  Reihe; das Diagramm (16 px hoch) liegt absolut im oberen Padding. Ein Rand von 8 px (halbe
  Daumenbreite) richtet die Balken am Daumen aus, der Balken „100+“ füllt den rechten Rand.
  Spur 112 px. Die Ausgabe nutzt `.8rem`, Breite fest 9em. Auf dem Handy (≤ 520 px) stehen Label
  und Wert in einer Zeile, darunter die Spur mit `min(100%, 300px)`. Die Balken ≤ Wert haben
  `--accent`, der Regler bekommt `accent-color: var(--accent)`, die übrigen Balken sind grau
  (`--muted` 35 %).
- `README.md`: Feature-Zeile „Fee filter“.

Test: `npm run build` grün (i18n: 87 Schlüssel, en/de/fr/es gleich).

Geprüft in Chrome headless über das DevTools-Protokoll (`vite preview`, Daten aus der statischen Datei, Jahr 2027):
- **Maße Desktop 1280 px**, vorher → nachher.
  - Feldbreite: EN 267 → 297, DE 312 → 341, FR 323 → 353, ES 325 → 354 px, also +29 bis +30 (Grenze +40).
  - Toolbar-Höhe: EN/DE 182 → 193 (+11), FR/ES 221 → 243 (+22) px (Grenze +28).
  - Die Regler „Max travel“ und „Max fee“ liegen exakt auf gleicher Höhe (Oberkante beide 680,8 px).
  - Kein horizontales Scrollen.
- **Handy 375 px** (Filter aufgeklappt, ES = längste Texte):
  - Spur 300 px (≥ 200), Feld 351 px breit, `scrollWidth` = 375, kein horizontales Scrollen.
- **Screenshots** (beschrieben):
  - Desktop hell EN: Das Feld steht in der zweiten Filterreihe mit Suche, Sortierung und Sprachen.
    Die Balken sitzen direkt über der Spur, bis 99 € blau, „100+“ grau.
  - Desktop dunkel ES: gleiche Reihe mit „Viaje máx.“, die Balken in Blau und Grau sind gut lesbar.
  - Handy hell und dunkel ES: Erste Zeile „Inscripción máx. ≤ 45 € · 21 carreras“, darunter
    Diagramm und Spur über volle Breite.
- **Ausrichtung:** Bei 50 € beginnt der Balken 50–55 € bei x = 266,4 px, genau über der
  Daumenmitte (266,4 px). Im Zoom-Screenshot endet der farbige Bereich am Daumen.
- **Kontrast:** Akzent #1e9bd7 erreicht 3,1:1 auf Weiß und 5,2:1 auf der dunklen Fläche #16202b (berechnet).
- **Tastatur:**
  - ← von „any“ ergibt 99 und `?fee=99`.
  - Bild↓ 94, Bild↓ 89, Bild↑ 94.
  - 20× Bild↓ endet bei 25 („≤ 25 € · 6 races“), → ergibt 26.
- **Link:** `fee=150` → any, `fee=10` → 25, `fee=abc` → any, `fee=40` (alter Link) → 40 („≤ 40 € · 18 races“).
- **Einzahl:** über `filter.feeHitsOne` umgesetzt. Mit 2027-Daten nicht im Browser erreicht,
  der kleinste Wert war „2 races“ bei Middle + 50 €.
- **Klick:** Ein Mausklick auf das Diagramm ändert nichts (Wert, Link, Anzeige gleich).
- **Filter:** Ein Klick auf „Middle“ ändert die Balkenhöhen. Der Filter-Zähler zeigt „Filters (2)“.
- Keine Konsolenfehler.

Nicht geprüft: echter Daumen auf einem Touch-Gerät (nur 375 px emuliert), Firefox/Safari (Daumenbreite
kann dort abweichen, dann sitzen die Balken um wenige px versetzt).
