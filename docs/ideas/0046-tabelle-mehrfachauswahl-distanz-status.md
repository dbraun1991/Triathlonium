# 0046: Tabelle — Spaltenfilter Distanz und Status als Mehrfachauswahl (Picker)

Status: Agent Ready · Value: 5 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („Distances und status filter bitte mit picker, damit mehr auswahlkombinationen möglich sind“)
Berührt: src/views.js, src/main.js, src/style.css, src/i18n.js, README.md
Konflikte: Idee 0027 (Spaltenfilter als einfaches `<select>`, ein Wert) — gelöst: für Distanz und Status jetzt mehrere Werte
Hängt ab von: – · Bezug: Filter-Review 0043 (offene Entscheidung 5: doppelte Tabellenfilter) — diese Idee ändert nur die Bedienung, nicht ob die Filter bleiben

## Idee

In der Tabelle (Idee 0027) sind die Spaltenfilter „Distance“ und „Status“ heute ein `<select>` mit
genau einem Wert. Man kann also nicht „Sprint **oder** Kurz“ oder „confirmed **oder** tentative“
wählen. Beide werden zu einem kleinen Picker mit Checkboxen.

## Akzeptanzkriterien

**Bedienung**
- Im Tabellenkopf statt des `<select>` ein Knopf, der eine Liste mit Checkboxen öffnet (eine je
  Wert, Werte wie heute aus `choices.dist` / `choices.status`). Ohne Auswahl zeigt der Knopf „All“
  (`table.all`); bei einem Wert dessen Namen; bei mehreren „2 selected“ / DE „2 ausgewählt“ (neuer
  Schlüssel, Einzahl nicht nötig, weil 1 den Namen zeigt). Unten in der Liste „Clear“ / „Zurücksetzen“.
- Eigenbau ohne Paket (ADR-0002), z. B. `<button aria-expanded>` + Panel oder das native
  `popover`-Attribut. Das Panel wird **nicht** vom horizontal scrollenden Tabellenrahmen (schmale
  Bildschirme) oder vom klebenden Kopf abgeschnitten.
- Tastatur: Knopf mit Enter/Leertaste öffnen, Pfeile oder Tab durch die Checkboxen, Leertaste
  umschalten, Escape schließt und setzt den Fokus auf den Knopf. Klick außerhalb schließt.
  `aria-expanded`, `aria-controls`, Gruppe mit `aria-label` = Spaltenname.
- Jede Änderung filtert sofort (kein „Anwenden“-Knopf). Das Panel bleibt dabei offen.

**Filterregel**
- Innerhalb einer Spalte **ODER**: Distanz = das Rennen hat mindestens eine der gewählten Klassen;
  Status = der Status ist einer der gewählten. Zwischen Spalten weiter UND.
- „Date TBA“-Zeilen fallen bei gesetztem Statusfilter heraus wie heute.

**Link (Idee 0016)**
- `f.dist=sprint,short`, `f.status=confirmed,tentative` (kommagetrennt, Reihenfolge wie in der Liste),
  nur wenn gesetzt. Unbekannte Werte werden ignoriert. Alte Links mit einem Wert (`f.dist=sprint`)
  funktionieren weiter.

**Rest**
- Monat, Schwimmen und die Zahl-/Textfilter bleiben wie sie sind.
- Neue Texte in `en`, `de`, `fr`, `es`, i18n-Check grün. `README.md` (Tabelle) anpassen.
- Im Browser geprüft: Desktop und 375 px (Panel innerhalb des Viewports, nicht abgeschnitten),
  hell/dunkel; Kombination Sprint + Kurz und confirmed + tentative ergibt die erwartete Zeilenzahl
  (gegen `events.json` nachgezählt); Link öffnet den Zustand direkt; Tastaturbedienung wie oben.
  Ist kein Browser verfügbar: `Klärung nötig`, denn Panel-Position und Tastatur sind der Kern.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
