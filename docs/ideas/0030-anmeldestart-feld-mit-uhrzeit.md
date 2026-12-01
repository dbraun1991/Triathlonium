# 0030: Feld „Anmeldung“ (Datum, Uhrzeit oder „unbekannt“) im Tagesdialog und Detail

Status: Umgesetzt · Value: 8 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („bitte in der monats kachel (zoom) den anmeldetermin (datum & uhrzeit / unknown) als feld hinzufügen“; geklärt: gemeint sind Tagesdialog und Detail aus dem Kalender) · [ADR-0024](../adrs/0024-registration-opens-with-time.md)
Berührt: scripts/build-data.mjs, src/views.js, src/util.js, src/i18n.js, src/style.css, agents.md, README.md
Konflikte: ADR 0017 (nur Datum, nur als Badge) — gelöst: [ADR-0024](../adrs/0024-registration-opens-with-time.md)
Hängt ab von: –

## Idee

_Value 6 → 8 (User, 2026-12-01: hohe Prio, Vorstufe für Idee 0032)._

Der Anmeldestart wird zum festen Feld. Es steht in jedem Eintrag des Tagesdialogs und im
Detaildialog. Es zeigt Datum und Uhrzeit, wenn bekannt, sonst ausdrücklich „unbekannt“. Das
Datenformat erlaubt dafür eine optionale Uhrzeit.

## Akzeptanzkriterien

**Daten**
- `build-data` akzeptiert `registration_opens` als `YYYY-MM-DD` oder `YYYY-MM-DDTHH:MM`, prüft
  beides streng (echtes Datum, Stunde 00–23, Minute 00–59) und bricht sonst mit derselben Art
  Meldung ab wie heute. Die bestehenden vier Werte bleiben unverändert gültig.
- JSON, `seed.sql` und Worker geben den Wert unverändert als String weiter. Es gibt keine Migration,
  und `db:*` wird nicht ausgeführt.

**Feld „Registration“** (DE „Anmeldung“, FR/ES in allen Tabellen)
- Detaildialog: eine eigene Zeile im `<dl>`, direkt nach „Fee“. Tagesdialog: in jeder Rennkarte eine
  Zeile unter den Badges, „Registration: …“.
- Werte in dieser Reihenfolge:
  1. `sold_out` → „Sold out“ (DE „Ausgebucht“)
  2. Start mit Uhrzeit in der Zukunft → „opens Tue 1 Dec 2026, 10:00“ (DE „ab Di., 1. Dez. 2026,
     10:00 Uhr“). Datum und Uhrzeit kommen aus der Locale, die Uhrzeit als Ortszeit Europe/Berlin.
  3. Start nur mit Datum in der Zukunft (oder heute) → „opens Tue 1 Dec 2026 (time unknown)“ (DE
     „ab Di., 1. Dez. 2026 (Uhrzeit unbekannt)“)
  4. Start liegt in der Vergangenheit → „open since 1 Dec 2026“ (DE „offen seit 1. Dez. 2026“)
  5. nichts eingetragen → „unknown“ (DE „unbekannt“), gedämpft dargestellt
- „Zukunft“ wird mit Uhrzeit minutengenau gegen die aktuelle Zeit geprüft, ohne Uhrzeit tagesgenau
  (heute zählt als Zukunft, wie bisher bei der Badge).
- Bei Rennen ohne Termin („Date TBA“, Idee 0005) und bei abgesagten Rennen entfällt das Feld.
- Die Badge „Registration opens …“ (ADR-0017) bleibt unverändert und zeigt nur das Datum.
- Alles über `esc()`.

**Doku und Prüfung**
- `agents.md`, Recherche-Schritt 5: `registration_opens` mit Uhrzeit `YYYY-MM-DDTHH:MM`, wenn die
  Quelle sie nennt. Dazu der Verweis auf ADR-0024 und den ADR-Bereich 0001–0024. `README.md`: das Feld
  bei den Features.
- Im Browser geprüft: Tagesdialog (Tag mit mehreren Rennen) und Detail mit je einem Beispiel der
  Fälle 1, 3, 4 und 5. Für Fall 2 einen Wert mit Uhrzeit nur **lokal und vorübergehend** testen,
  nicht einchecken, denn es gibt noch keinen recherchierten Wert. Ist kein Browser verfügbar, im
  Bericht „im Browser nicht geprüft“ vermerken. Das ist kein Grund für Rot.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

**2026-12-01, Runner.**

Geändert:
- `scripts/build-data.mjs`: `validRegOpens` lässt `YYYY-MM-DD` (wie bisher über `validIso`) oder
  `YYYY-MM-DDTHH:MM` zu. Die Stunde muss 00–23 sein, die Minute 00–59, das Datum ein echtes Datum.
  Sonst gibt es einen Abbruch mit derselben Art Meldung. Der Wert geht unverändert als String in JSON
  und `seed.sql`; der Worker reicht ihn ebenfalls nur durch. Keine Migration, kein `db:*`.
- `src/util.js`: `berlinInstant(iso)` rechnet eine Berliner Ortszeit in einen Zeitpunkt um
  (Offset über `Intl`, auch bei Sommerzeit). `fmtTime(date)` gibt die Uhrzeit in Europe/Berlin
  in der Locale aus.
- `src/views.js`: `regField()` mit der Reihenfolge ausgebucht → ab Datum + Uhrzeit (minutengenau
  in der Zukunft) → ab Datum (Uhrzeit unbekannt) (heute oder später) → offen seit → unbekannt.
  - Detail: eigene `<dt>/<dd>` direkt nach „Entry fee“; „unknown“ gedämpft.
  - Tagesdialog: Zeile `.reg-line` unter den Badges.
  - Entfällt bei „Date TBA“ (`tbaYear`) und bei `cancelled`.
  - Die Badge (ADR-0017) nutzt jetzt nur den Datumsteil (`slice(0, 10)`). Verhalten und Anzeige
    bleiben gleich; ohne das wäre ein Wert mit Uhrzeit als ungültiges Datum erschienen.
  - Alles über `esc()`.
- `src/i18n.js`: `detail.reg`, `reg.line`, `reg.opensAt`, `reg.opensDay`, `reg.openSince`,
  `reg.unknown` in en/de/fr/es. „Ausgebucht“ nutzt `badge.soldOut`.
- `src/style.css`: `.reg-line`, `.reg-unknown` (gedämpft).
- `agents.md`: Recherche-Schritt 5 mit `YYYY-MM-DDTHH:MM` und ADR-0024. Der ADR-Bereich stand schon auf 0001–0024.
- `README.md`: Feature-Zeile „Registration field“.

Test: `npm run build` grün (i18n 93 Schlüssel gleich).

Geprüft:
- **Validierung** (Werte vorübergehend in `data/2027.json`, danach `git checkout`):
  - Abgelehnt: `2027-02-30`, `T24:00`, `T10:60`, `T9:00`, Leerzeichen statt `T`, `T10:00:00`.
  - Angenommen: `T23:59`, `T00:00`.
  - Die vier bestehenden Werte bauen unverändert.
- **Im Browser** (Chrome headless, EN und DE, 2027):
  - Fall 1 Detail BHTC Möhnesee: „Sold out“ / „Ausgebucht“.
  - Fall 3 Hagen (heute, 2026-12-01): „opens Tue, 1 Dec 2026 (time unknown)“ /
    „ab Di., 1. Dez. 2026 (Uhrzeit unbekannt)“.
  - Fall 5 ELE: „unknown“ / „unbekannt“, gedämpft.
  - Fall 4 und Fall 2 nur mit vorübergehenden lokalen Werten, nicht eingecheckt:
    - Covestro `2026-11-15` → „open since 15 Nov 2026“ / „offen seit 15. Nov. 2026“.
    - Wesel `2027-02-01T10:00` → „opens Mon, 1 Feb 2027, 10:00“ / „ab Mo., 1. Feb. 2027, 10:00 Uhr“.
  - Tagesdialog 23. 5. 2027 (3 Rennen): je eine Zeile „Anmeldung: …“ unter den Badges (unbekannt / ab … / unbekannt). Screenshot gesehen.
  - Die Zeile steht im Detail jeweils direkt nach „Entry fee“.
  - „Date TBA“-Detail ohne Feld.
- **Uhrzeit und Zeitzone:**
  - Browser-Zeitzone Berlin, New York und Tokio: Wesel (Winter) und `2027-07-01T10:00` (Sommer)
    zeigen immer „10:00“.
  - `2026-12-01T00:01` → „open since“ (minutengenau vorbei).
  - Die Badge zeigt nur das Datum.
  - Umrechnung zusätzlich in Node mit TZ=UTC und New York geprüft, auch an den Sommerzeitgrenzen.
- Abgesagte Rennen: In den Daten gibt es keines (2027). Der Ausschluss ist nur im Code geprüft, nicht im Browser.
- Die Datumsformate kommen aus der Locale. en-GB setzt ein Komma nach dem Wochentag
  („Tue, 1 Dec 2026“); das Beispiel in den Kriterien steht ohne Komma.
