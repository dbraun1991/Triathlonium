# 0013: Ansicht und Filter im Link (teilbare URL)

Status: Agent Ready · Value: 6 · Stand: 2026-12-01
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

(trägt der Runner ein)
