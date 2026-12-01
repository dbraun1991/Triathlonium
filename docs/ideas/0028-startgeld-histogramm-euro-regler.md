# 0028: Startgeld-Filter mit Balkendiagramm und Regler in ganzen Euro

Status: Agent Ready · Value: 8 · Stand: 2026-12-01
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

(trägt der Runner ein)
