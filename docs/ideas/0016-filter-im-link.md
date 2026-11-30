# 0016: Ansicht und Filter im Link (teilbare URL)

Status: Umgesetzt · Value: 6 · Stand: 2026-12-01
Quelle: User, 2026-12-01
Berührt: src/main.js, agents.md, README.md
Konflikte: – (kein neuer `localStorage`-Zugriff; der vorhandene für Ansicht und Theme bleibt)
Hängt ab von: Idee 0012 (Parameter `fee`)

## Idee

Die URL spiegelt Ansicht, Jahr, alle Filter und ein geöffnetes Rennen. So kann man eine gefilterte
Ansicht oder ein einzelnes Rennen als Link teilen oder als Lesezeichen speichern.

## Akzeptanzkriterien

- Query-Parameter (kein Hash), nur gesetzt, wenn vom Standard abweichend:
  `view` (`list`|`calendar`|`map`), `year`, `dist` (kommagetrennt: `sprint,short,middle`),
  `swim` (`pool,open-water`), `travel` (Minuten, Schieberwert), `fee` (€, Schieberwert),
  `q` (Suchtext), `new=1` („New only“), `race` (Event-`id` des offenen Detaildialogs).
  Ohne Abweichung ist die URL sauber (nur der Pfad `/Triathlonium/`).
- Jede Änderung aktualisiert die URL mit `history.replaceState` (keine neuen History-Einträge).
- Beim Laden werden die Parameter gelesen und die Bedienelemente entsprechend gesetzt (Chips
  `aria-pressed`, Schieber + Anzeige, Suchfeld, Jahr, Ansicht). `view` aus der URL hat Vorrang vor
  dem gespeicherten Wert. Ungültige Werte (unbekanntes Jahr, unbekannte Klasse, Zahl außerhalb des
  Schiebers, unbekannte `race`-id) werden still ignoriert; es gilt dann der Standard.
- `race`: Öffnen des Detaildialogs setzt `race=<id>` (Jahr aus `year`), Schließen entfernt es. Ein Link
  mit `race` öffnet nach dem Laden den Dialog dieses Rennens im gewählten Jahr (bei „Date TBA“ wie
  bei Idee 0005).
- Kein neuer `localStorage`-Zugriff. Das Theme kommt nicht in die URL.
- `agents.md` (Module Layout, `src/main.js`) und README nennen die URL-Parameter kurz.
- Werte aus der URL gelangen nur über `esc()` bzw. als Text/`value` ins DOM; `npm run build` grün.

## Offene Fragen

–

## Umsetzung

Runner, 2026-12-01.

- `src/main.js`:
  - `writeUrl()` schreibt nur abweichende Werte (`view`, `year` ≠ Standardjahr, `dist`/`swim` in fester
    Reihenfolge mit lesbaren Kommas, `travel`, `fee`, `q`, `new=1`, `race`) per `history.replaceState`;
    aufgerufen aus `render()` und beim Öffnen/Schließen des Dialogs.
  - `readUrl()` liest beim Laden, prüft jeden Wert (bekannte Ansicht/Jahr/Klasse/Schwimmart; Schieber
    nur im Bereich und auf dem Raster; `new=1` nur, wenn es neue Editionen gibt) und setzt Chips,
    Schieber + Anzeige, Suchfeld. URL-`view` schlägt den gespeicherten Wert.
  - `open(id)` öffnet ein Rennen des gewählten Jahres oder — bei „Date TBA“ — das Vorjahresdetail
    (Idee 0005), setzt `race`; das `close`-Ereignis des Dialogs entfernt es; Tagesdialog setzt keins.
  - Anzeige-Texte der Schieber in `travelLabel` / `feeLabel` zusammengefasst.
- Kein neuer `localStorage`-Zugriff, Theme nicht in der URL.
- `agents.md` (Module Layout) und `README.md` („How it works“) nennen die Parameter.

Prüfung (Headless Chrome per DevTools-Protokoll, gebauter Stand):
- Ohne Parameter: URL bleibt `/Triathlonium/`.
- `?view=map&year=2026&dist=short,middle&swim=open-water&travel=90&fee=60&q=see&new=1` → Map, 2026,
  Chips Short/Middle/Open water/New only gedrückt, „≤ 1:30 h“, „≤ 60 €“, Suchfeld „see“.
- Ungültig (`view=globe&year=1999&dist=ultra,sprint&swim=lake&travel=999&fee=55&race=nope`) → nur
  `sprint` bleibt, alles andere Standard, kein Dialog; URL danach `?dist=sprint`.
- `?race=bonn-triathlon` öffnet Bonn 2027; `?race=dalkeman` öffnet das TBA-Vorjahresdetail.
- `?q=<img src=x onerror=…>` → nur als `value` im Suchfeld, kein `img` im DOM.
- Bedienen (Chip, Ansicht, Jahr, Schieber, Dialog auf/zu, zurück auf Standard): URL folgt jeweils,
  am Ende wieder sauber; `history.length` wächst dabei nicht; `localStorage` nur `view`.
- `npm run build` grün.
