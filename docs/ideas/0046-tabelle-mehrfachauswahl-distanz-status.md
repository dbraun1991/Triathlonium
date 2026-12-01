# 0046: Tabelle — Spaltenfilter Distanz und Status als Mehrfachauswahl (Picker)

Status: Umgesetzt · Value: 5 · Stand: 2026-12-01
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

**2026-12-01, Runner.**

Geändert:
- `src/views.js`: Distanz und Status im Tabellenkopf sind jetzt ein Picker statt eines `<select>`.
  - Ein Knopf `.tpick` mit `popovertarget`, `aria-controls`, `aria-expanded` und `aria-label` = Spaltenname öffnet ein
    natives `popover`-Panel (Top Layer, `role="group"`, `aria-label` = Spaltenname).
  - Das Panel hat eine Checkbox je Wert (aus `choices.dist` / `choices.status`) und unten „Clear“.
  - Knopftext über `pickLabel()`: „all“ ohne Auswahl, der Name bei einem Wert, sonst „2 selected“.
- `src/main.js`:
  - Filterregel: ODER innerhalb der Spalte (`split(',')`), zwischen Spalten weiter UND. „Date TBA“-Zeilen fallen
    beim Statusfilter weiter heraus.
  - Link `f.dist=` / `f.status=` als Kommaliste in Listenreihenfolge. Unbekannte Werte fallen weg, alte Einzelwerte
    gehen weiter.
  - `onPick()` filtert bei jeder Änderung sofort. Das Panel bleibt offen, der Knopftext aktualisiert sich.
  - Panel-Position: Beim Öffnen sitzt es unter dem Knopf, innerhalb des Viewports (bei Platzmangel darüber).
    Beim Scrollen der Seite oder des Tabellenrahmens folgt es dem Knopf.
  - Esc und Klick außerhalb schließen nativ (Light Dismiss); der Fokus geht zurück auf den Knopf.
- `src/style.css`: Knopf im Stil der Filter-Selects mit „▾“. Panel mit `--surface`, Rand, Schatten, Zeilen ≥ 24 px.
  Die Checkboxen erben nicht die volle Breite der Filterfelder.
- `src/i18n.js`: `table.nSelected`, `table.reset` in en/de/fr/es.
- `README.md`: Zeile „Table layout“.

Test: `npm run build` grün (i18n 150 Schlüssel).

Geprüft in Chrome headless (`vite preview`, 2027, Tabelle). Nachgezählt aus `events.json`:
- Sprint **oder** Kurz = 39 von 42 datierten Rennen.
- confirmed **oder** tentative = 42 (alle datierten 2027 haben einen dieser beiden Status).
- Beides zusammen = 39.

Ergebnis im Browser:
- **1280 px:**
  - Distanz-Panel bei 538–687 / 423–554 direkt unter dem Knopf (Unterkante 419), im Viewport und oben auf
    (`elementFromPoint` trifft das Panel).
  - Sprint + Short ergibt **39** datierte Zeilen (+13 TBA), Knopf „2 selected“, `?f.dist=sprint,short`. Das Panel
    bleibt offen.
  - Status confirmed + tentative ergibt 39 datierte Zeilen, 0 TBA, `f.status=confirmed,tentative`.
- **375 px** (Tabelle in eigenem Scrollrahmen): Panels bei 154–304 bzw. 202–367 px, ganz im Viewport, nicht
  abgeschnitten, oben auf. Gleiche Zahlen.
- **Tastatur:** Enter öffnet (`aria-expanded=true`). Tab geht auf „Sprint“ im Panel, Leertaste setzt „Sprint“.
  Tab + Leertaste ergibt „2 selected“, das Panel bleibt offen. Esc schließt, der Fokus steht wieder auf dem Knopf,
  `aria-expanded=false`.
- Klick außerhalb schließt. „Clear“ im Panel leert die Auswahl (wieder 42 Zeilen, Knopf „all“).
- **Links:**
  - `f.dist=short,sprint&f.status=tentative,confirmed` wird zu `f.dist=sprint,short&f.status=confirmed,tentative`,
    die Checkboxen sind gesetzt.
  - Alter Link `f.dist=sprint` zeigt „Sprint“ mit 37 Zeilen. `f.dist=foo,middle` wird zu `middle` (13 Zeilen).
    `f.status=bogus` wird ignoriert.
- **Dunkel:** Panel #16202b mit Text #e8eef5, lesbar. Screenshots hell (1280) und dunkel (375) beschrieben: das Panel
  liegt über den Tabellenzeilen, Checkboxen links neben „Sprint / Short / Middle“, darunter „Clear“ in Akzentfarbe.
- Keine Konsolenfehler.

Nicht geprüft: Firefox und Safari. `popover` gibt es dort ab Firefox 125 / Safari 17.
