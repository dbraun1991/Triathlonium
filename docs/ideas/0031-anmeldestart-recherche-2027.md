# 0031: Recherche Anmeldestart (Datum und Uhrzeit) für die Saison 2027

Status: Umgesetzt · Value: 8 · Stand: 2026-12-01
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

**2026-12-01, Runner.** Geändert wurde nur `data/2027.json`: `registration_opens`, `sold_out` und
`note` bei 17 Events, `researched` = 2026-12-01. Kein `changed`. `npm run build` grün.

Vorgehen:
- Abgerufen wurden die Startseiten aus Overlay-`url`, `organisers.json` und `source_url` (33
  Events), danach Anmelde- und Ausschreibungsseiten, PDFs und News-Artikel der Veranstalter.
- Höchstens 1 Abruf pro Sekunde, nur GET, keine Formulare, keine Logins.
- Köln-News-Links nur über einen gerenderten Seitenaufruf gefunden.
- Aggregatoren nicht genutzt.

| Event | Ergebnis | Eintrag |
|---|---|---|
| ABRAXAS-Triathlon | nichts gefunden (Anmeldung „ab sofort möglich“, Start nicht genannt) | – |
| Drensteinfurt Triathlon | gefunden mit Uhrzeit | `2026-05-16T13:00` (Startseite) |
| ELE-Triathlon | gefunden, Datum | `2026-10-15` (News „Anmeldung ab heute offen“ vom 15.10.2026, in `note`) |
| Hagener IINJOY Triathlon | bestätigt, keine Uhrzeit | `2026-12-01` unverändert (Startseite + Ausschreibung) |
| Steinfurter Volksbank Triathlon | nichts gefunden (offen, Start nicht genannt) | – |
| Oelder Triathlon | Uhrzeit ergänzt | `2026-12-23T12:00` |
| Bonn Triathlon | gefunden mit Uhrzeit + ausgebucht | `2026-10-25T18:00`, `sold_out` (Einzel nach 15 min, dann Staffeln) |
| Reiling-Triathlon Harsewinkel | gefunden, Datum | `2026-12-01` (Artikel 30.11.2026, in `note`) |
| Aasee Triathlon | gefunden mit Uhrzeit | `2026-12-13T12:00` |
| indeland Triathlon | nichts gefunden (offen, Start nicht genannt) | – |
| Sparda Münster City Triathlon | gefunden mit Uhrzeit | `2027-02-01T18:00` |
| Steinbecker Triathlon | gefunden, Datum | `2026-11-01` (News „Anmeldestart … seit heute“); nicht ausgebucht (18.11.: noch Plätze) |
| Lipperlandtriathlon | nichts gefunden (Seite nur zu 2026) | – |
| ITH-Hennesee-Triathlon | nichts gefunden (offen bis 16.06.2027, Start nicht genannt) | – |
| Herbrand Niederrhein Triathlon N3T | gefunden mit Uhrzeit | `2026-12-01T20:00` |
| Bielefelder Triathlon | nichts gefunden | – |
| Saerbecker Triathlon | gefunden mit Uhrzeit | `2027-01-01T00:01` |
| 10K-Triathlon Verl | **Seite nicht erreichbar** (https: Zertifikat passt nicht, http: 423 Locked) | – |
| Stadtwerke-Bochum-Triathlon | gefunden, Datum | `2026-12-01` (Anmeldeseite, in `note`) |
| BHTC Moehnesee Triathlon | ausgebucht bestätigt, kein Start genannt | unverändert |
| Sassenberger Triathlon | nur Text in der `note` | Presse: Meldeportal ab 1.2.2027, kein Zitat des Veranstalters → nicht als Start eingetragen |
| Stadtwerke Borken Triathlon | keine Veranstalterseite in den Daten (nur Aggregator) | – |
| Covestro Triathlon | Uhrzeit ergänzt | `2027-01-01T10:00` (Ausschreibung-PDF, in `note`) |
| Menden Cross-Triathlon | nichts gefunden (nur Meldefristen) | – |
| IRONMAN 70.3 Duisburg | keine Veranstalterseite in den Daten (nur Presse) | unverändert (`sold_out`) |
| Nibelungen-Triathlon | nichts gefunden | – |
| Carglass Köln Triathlon | gefunden mit Uhrzeit + ausgebucht | `2026-11-18T11:11`, `sold_out` (Meldung 25.11.2026) |
| Weserberglandtriathlon Höxter | nichts gefunden (nur Ausschreibung 2026) | – |
| Willicher Triathlon | nur Text in der `note` („voraussichtlich ab 1. März 2027“, stand schon da) | unverändert |
| Vredener Sparkassen Triathlon | nichts gefunden (nur Meldeschluss) | – |
| Weseler Sparkassentriathlon | Uhrzeit ergänzt | `2027-02-01T12:00` |
| Stadtwerke-Ratingen-Triathlon | nichts gefunden (Portal offen, Start nicht genannt) | – |
| Enni-Triathlon Moers | nichts gefunden (offen, Start nicht genannt) | – |

**Summen** (33 Events):
- Erreichbar waren 31 der 33 Veranstalter-/Quellseiten (Verl nicht erreichbar; Borken hat nur einen
  Aggregator), also über 50 %.
- Start gefunden: 15, davon 10 mit Uhrzeit.
  - neu eingetragen: 11
  - Uhrzeit ergänzt: 3 (Oelde, Covestro, Wesel)
  - unverändert bestätigt: 1 (Hagen)
- Neu ausgebucht: 2 (Bonn, Köln).
- Nur Text in der `note`: 2 (Sassenberg, Willich).
- Nichts gefunden: 13.
- Nicht erreichbar oder keine Veranstalterseite: 3 (Verl, Borken, IRONMAN).
- Keine Datumsangabe widersprach einem bereits eingetragenen Start.

**Nebenwirkung:** `researched` = 2026-12-01, aber kein `changed` (wie gefordert). Laut ADR-0019 ist
damit kein Rennen mehr „New“: Badges und Filter „New only“ verschwinden. Das ist als Rohidee 0033
abgelegt.

Im Browser nicht eigens geprüft. Die Anzeige der neuen Werte deckt Idee 0030 ab, und der Build ist grün.
