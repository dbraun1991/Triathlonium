# 0040: Filter „Ausgebuchte und abgesagte ausblenden“

Status: Agent Ready · Value: 6 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („Möglichkeit hinzufügen "sold out" auszublenden, weil diese nicht mehr im "consideration set" sein können“; Nachtrag: „abgesagte auch unter diesen Knopf“)
Berührt: index.html, src/main.js, src/i18n.js, src/style.css (falls nötig), README.md
Konflikte: –
Hängt ab von: – · Bezug: Idee 0036 (Gruppe „Ausgebucht“ im Reiter Anmeldungen), Idee 0007 (`sold_out`), Idee 0002 (`cancelled`)

## Idee

Ausgebuchte und abgesagte Rennen kommen für eine Anmeldung nicht mehr in Frage. Ein Chip blendet
beide in allen Ansichten aus, damit nur noch Rennen übrig bleiben, die man wirklich buchen kann.

## Akzeptanzkriterien

- Neuer Chip neben „✨ New only“ in der Filterreihe: EN „Hide sold out/cancelled“, DE „Ausgebucht/abgesagt ausblenden“,
  FR „Masquer complets/annulés“, ES „Ocultar agotadas/canceladas“, `aria-pressed`, per Tastatur bedienbar.
  **Standard: aus** (ausgebuchte und abgesagte Rennen sind sichtbar wie heute).
- Wenn an, fallen alle Rennen mit `edition.sold_out === true` **oder** `edition.status === 'cancelled'` heraus: Liste, Tabelle, Kalender, Karte,
  Countdown „Next up“ und, falls schon vorhanden, Reiter „Anmeldungen“ (Idee 0036; dort verschwindet
  die Gruppe „Ausgebucht“). „Date TBA“-Zeilen sind nicht betroffen (haben weder `sold_out` noch einen
  Status in diesem Jahr).
- Teilweise ausgebuchte Rennen (z. B. Einzel voll, Staffeln frei): zählen als ausgebucht, solange
  die Daten `sold_out: true` haben. Keine Datenänderung in dieser Idee.
- Die Histogramme (Startgeld, Fahrzeit) und Trefferzahlen berücksichtigen den Filter wie alle anderen.
- Zählt als aktiver Filter in „Filters (n)“ (Idee 0014).
- Link (Idee 0016): `bookable=1`, nur wenn an, per `replaceState`; andere Werte = aus. Kein
  `localStorage`.
- Gibt es im gewählten Jahr kein ausgebuchtes oder abgesagtes Rennen, bleibt der Chip trotzdem sichtbar (einfach,
  vorhersehbar).
- Handy 375 px: im „Filters (n)“-Bereich ohne horizontales Scrollen.
- Neue Texte in `en`, `de`, `fr`, `es`, i18n-Check grün. `README.md` (Features, teilbare Links) anpassen.
- Im Browser geprüft (Jahr 2027: Bonn, Köln, IRONMAN 70.3 Duisburg, Möhnesee sind ausgebucht; 2026: ITH-Hennesee
  ist abgesagt): Chip an → diese fehlen in Liste, Tabelle, Kalender und Karte; Link mit `bookable=1`
  öffnet direkt so. Tabellen-Spaltenfilter „Status = cancelled“ zusammen mit dem Chip ergibt eine leere
  Liste mit dem üblichen Leer-Text (kein Fehler).
  Ist kein Browser verfügbar: im Bericht vermerken, kein Grund für Rot.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
