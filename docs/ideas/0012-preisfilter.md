# 0012: Preisfilter „Max fee“

Status: Umgesetzt · Value: 5 · Stand: 2026-12-01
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

Runner, 2026-12-01.

- `index.html`: `<label class="field">Max fee …</label>` wie vorgegeben, direkt nach „Max travel“.
- `src/main.js`: `state.maxFee` (150), Bedingung in `matches()` (nur `cost.min`, `cost == null` bleibt),
  Input-Handler setzt „any“ / „≤ 60 €“ und rendert neu. Nicht in `localStorage`.
- `src/style.css`: keine Änderung nötig — `.field` bricht wie „Max travel“ um.
- `agents.md`: Module Layout nennt „fee“.

Prüfung:
- `npm run build` grün.
- Headless Chrome per DevTools-Protokoll (2027): „any“ 33 + 13 TBA; 60 € → „≤ 60 €“, 25 + 12 TBA
  (= Erwartung aus `events.json`), Kalender 17 markierte Tage, Map 25 Pins; 20 € → 6 + 2 (nur Rennen
  ohne Preis); zurück auf 150 → wieder 33 + 13; `localStorage` enthält nur `view`.
- 375 px (Gerät emuliert): `scrollWidth` 375 = Breite, „Max fee“ steht als eigene Zeile unter „Max travel“.

Nebenwirkung: Die sticky Toolbar ist bei 375 px jetzt 364 px hoch; als Nachtrag in Rohidee 0014 vermerkt.
