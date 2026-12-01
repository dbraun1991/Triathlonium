# 0030: Feld „Anmeldung“ (Datum, Uhrzeit oder „unbekannt“) im Tagesdialog und Detail

Status: Agent Ready · Value: 8 · Stand: 2026-12-01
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

(trägt der Runner ein)
