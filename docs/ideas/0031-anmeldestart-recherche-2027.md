# 0031: Recherche Anmeldestart (Datum und Uhrzeit) für die Saison 2027

Status: Agent Ready · Value: 8 · Stand: 2026-12-01
Quelle: User, 2026-12-01 (Runner soll Anmeldetermine inkl. Uhrzeit recherchieren, eigene Idee) · [ADR-0024](../adrs/0024-registration-opens-with-time.md)
Berührt: data/2027.json
Konflikte: –
Hängt ab von: Idee 0030 (Format mit Uhrzeit in `build-data`)

## Idee

_Value 6 → 8 (User, 2026-12-01: hohe Prio, Vorstufe für Idee 0032)._

Für jedes Event mit 2027er-Edition die Veranstalterseite nach dem Anmeldestart absuchen und, wenn
dort ein fester Termin steht, `registration_opens` mit Uhrzeit eintragen.

## Akzeptanzkriterien

**Vorgehen (Recherche-Protokoll aus `agents.md`, ADR-0009/0017/0024)**
- Für jedes Event in `data/2027.json` (`updates` und `new_events`) die eigene Seite des Veranstalters
  lesen: Overlay-`url`, `organisers.json` oder `source_url`, dort Anmelde-/Ausschreibungsseite. Vereins-
  oder Presseberichte gelten nur, wenn sie den Veranstalter zitieren. Aggregatoren nie.
- Steht dort ein fester Tag: `registration_opens` mit `YYYY-MM-DD`. Steht auch eine Uhrzeit dabei:
  `YYYY-MM-DDTHH:MM`. „voraussichtlich“, „Anfang Dezember“ o. ä. kommen nur in die `note`. Nichts raten.
- Die Quelle muss belegt sein. Ist es nicht die `source_url` der Edition, kommt ein Satz in die `note`
  („Registration start: <url>“).
- Steht dort „ausgebucht/ausverkauft“: `sold_out: true` und in der `note`, was ausgebucht ist
  (ADR-0017).
- Bereits eingetragene Starts prüfen und, falls die Quelle eine Uhrzeit nennt, um sie ergänzen.
  Widerspricht die Quelle dem Datum, das Datum korrigieren und den alten Wert in der `note` nennen.
- **Kein `changed` setzen** (ADR-0019: Anmeldung ist keine Datumsänderung). `researched` in
  `data/2027.json` auf den Tag der Recherche setzen.
- Höchstens 1 Seitenabruf pro Sekunde, keine Formulare absenden, keine Logins.

**Ergebnis**
- Im Bericht eine Tabelle aller Events mit: gefunden (Datum/Uhrzeit), nur Text in der `note`, nichts
  gefunden, Seite nicht erreichbar. Dazu die Summen.
- Sind weniger als 50 % der Veranstalterseiten erreichbar (Netz, Sperren): zurücksetzen und
  `Klärung nötig` mit der Liste setzen.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
