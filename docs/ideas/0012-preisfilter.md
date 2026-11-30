# 0012: Preisfilter „Max fee“

Status: Agent Ready · Value: 5 · Stand: 2026-11-30
Quelle: User, 2026-11-30
Berührt: index.html, src/main.js, src/style.css, agents.md
Konflikte: –
Hängt ab von: –

## Idee

Ein Schieber „Max fee“ neben „Max travel“, damit man günstige Rennen findet. Er funktioniert wie
der Fahrzeit-Filter: ganz rechts „any“, Events ohne bekannten Preis bleiben sichtbar.

## Akzeptanzkriterien

- `index.html`: `<label class="field">Max fee <input type="range" id="fee" min="20" max="150"
  step="10" value="150"> <output id="fee-out">any</output></label>` in `.row-filters`, direkt
  nach „Max travel“.
- Anzeige: bei 150 „any“, sonst „≤ 60 €“.
- Filter in `matches()` (`src/main.js`): bei 150 kein Filter. Sonst bleibt eine Zeile, wenn
  `r.cost == null` oder `r.cost.min <= maxFee`. Verglichen wird nur `cost.min` (günstigster Start);
  `surcharge_eur` und `approx` werden ignoriert.
- Wirkt in allen Ansichten (Liste inkl. „Date TBA“-Gruppe, Kalender, Karte), wie die anderen Filter.
- Nicht gespeichert (wie die übrigen Filter). Auf Handybreite bricht die Filterleiste sauber um,
  ohne waagerechtes Scrollen.
- `agents.md`, Module Layout: `src/main.js` nennt „fee“ bei den Filtern.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
