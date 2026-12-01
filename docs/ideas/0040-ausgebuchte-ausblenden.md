# 0040: Filter „Ausgebuchte und abgesagte ausblenden“

Status: Umgesetzt · Value: 6 · Stand: 2026-12-01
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

**2026-12-01, Runner.**

Geändert:
- `index.html`: Chip `#bookable` direkt nach „✨ New only“, `aria-pressed="false"`, immer sichtbar.
- `src/main.js`:
  - `state.bookable` und `bookable(r)` (nicht `sold_out`, nicht `cancelled`).
  - In `matches()` wirkt der Filter nur auf Zeilen des gewählten Jahres. „Date TBA“-Zeilen tragen die Ausgabe des
    Vorjahrs und bleiben deshalb unberührt.
  - Liste, Tabelle, Kalender, Karte, Histogramme und Trefferzahlen gehen alle über `matches()`.
  - `countdown()` lässt bei aktivem Chip auch ausgebuchte Rennen weg. Der Chip ruft `countdown()` und `refilter()`
    auf (Idee 0039).
  - Link: `bookable=1` nur wenn an, jeder andere Wert gilt als aus.
  - „Filters (n)“ zählt den Chip mit.
- `src/i18n.js`: `filter.bookable` in en/de/fr/es.
- `README.md`: neue Feature-Zeile „Hide sold out/cancelled“, das Link-Beispiel enthält `bookable=1`.
- `src/style.css`: keine Änderung nötig (gleicher Chip-Stil).

Test: `npm run build` grün (i18n: 129 Schlüssel, en/de/fr/es gleich).

Geprüft in Chrome headless (`vite preview`). Zuerst unabhängig aus `events.json` gezählt:
- 2027: 33 datierte Rennen, davon ausgebucht BHTC Möhnesee, Bonn, Carglass Köln, IRONMAN 70.3 Duisburg.
- 2026: 45 datierte Rennen, davon abgesagt ITH-Hennesee.

Ergebnis im Browser:
- **2027, Chip an:**
  - Liste und Tabelle: Bonn, Köln, IRONMAN 70.3 Duisburg und Möhnesee fehlen.
  - Kalender: 33 → 29 Rennen. Karte: 33 → 29 Pins.
  - Link `?bookable=1`, „Filters (1)“.
- **2026, Chip an:** Hennesee fehlt in Liste und Tabelle, Kalender 45 → 44, Karte 45 → 44 Pins. Die 2026 nicht
  ausgebuchten Bonn/Köln/Duisburg/Möhnesee bleiben.
- Hennesee bleibt 2027 sichtbar: Die Ausgabe 2027 ist `confirmed`, abgesagt war nur 2026. Das ist korrekt.
- **Link:** `?bookable=1` öffnet direkt mit gedrücktem Chip, `bookable=yes` gilt als aus.
- **Tabelle** `f.status=cancelled&year=2026&bookable=1` zeigt den üblichen Leer-Text „No races match these filters.
  🏊💨“, ohne Fehler.
- **Tastatur:** Enter schaltet an, Leertaste wieder aus.
- **375 px**, Filter aufgeklappt: kein horizontales Scrollen (`scrollWidth` 375).
  - DE „Ausgebucht/abgesagt ausblenden“ endet bei 331 px, FR bei 305 px, ES bei 312 px.
  - Der Zähler zeigt „Filter (1)“ / „Filtres (1)“ / „Filtros (1)“.
- Countdown: Das nächste Rennen (ABRAXAS, 02.05.2027) ist weder ausgebucht noch abgesagt, deshalb ändert sich die
  Anzeige mit diesen Daten nicht. Die Regel steht in `countdown()`.
- Keine Konsolenfehler.

Nicht geprüft: Reiter „Anmeldungen“ (0036), den es noch nicht gibt. Er muss den Filter beim Umsetzen
übernehmen; über `matches()` geht das automatisch, wenn er die gleiche Filterkette nutzt.
