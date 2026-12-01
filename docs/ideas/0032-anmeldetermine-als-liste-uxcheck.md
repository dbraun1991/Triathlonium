# 0032: UI/UX-Prüfung: Anmeldetermine als Liste („Wann öffnet welche Anmeldung?“)

Status: Umgesetzt · Value: 8 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („Anmeldedaten auch als liste zur verfügung stellen - hier UI/UX task um die integration zu checken. ggf in listenansicht sinnvoll, verweis auf anderen task, recherchetask, hohe prio“)
Berührt: docs/registration-list-review.md (neu), docs/ideas/0032-anmeldetermine-als-liste-uxcheck.md. **Kein Code**: Prototypen nur lokal, danach zurückgesetzt.
Konflikte: –
Hängt ab von: Idee 0030 (Feld/Format mit Uhrzeit), Idee 0031 (Recherche, damit echte Daten vorliegen) · Bezug: Idee 0027 (Tabelle), Idee 0017 (Sortierung), Idee 0014 (Toolbar mobil)

## Idee

Man soll auf einen Blick sehen, welche Anmeldungen als Nächstes öffnen, mit Datum und Uhrzeit.
Gerade bei schnell ausgebuchten Rennen ist das wichtig. Wo das in die Seite passt, ist offen. Dieser
Task **prüft die Integration und schlägt eine Variante vor**. Die Entscheidung trifft der User,
danach legt die Hauptsitzung die Umsetzungs-Idee an (wie bei Idee 0010 → `docs/design-review.md`).

## Akzeptanzkriterien

**Varianten, die zu prüfen sind** (weitere eigene erlaubt)
- **A — in der Listenansicht:** Sortieroption „Registration“ (nächster Anmeldestart zuerst) und/oder
  ein Chip „Registration soon“ (öffnet in den nächsten 30 Tagen).
- **B — in der Tabelle (Idee 0027):** Spalte „Anmeldung“, sortier- und filterbar.
- **C — eigene Liste:** ein Abschnitt oder Reiter „Registrations“, chronologisch nach Anmeldestart,
  pro Zeile Datum + Uhrzeit, Rennen, Renndatum, Status (offen/ausgebucht), Link zum Veranstalter.
  Unbekannte Starts in einer eigenen Gruppe am Ende.
- **D — im Kalender:** Anmeldetage in den Monatskacheln markieren.

**Bewertung je Variante** (in `docs/registration-list-review.md`, Englisch wie `design-review.md`)
- Auffindbarkeit, Klarheit (Verwechslung Renndatum ↔ Anmeldedatum), Handy 375 px, Zusammenspiel
  mit den bestehenden Filtern, Sortierung, URL-Parametern (Idee 0016) und Idee 0027, Aufwand
  (betroffene Dateien), Risiko für die Main-Chunk-Größe.
- Mit echten Daten nach 0031: Wie viele Rennen haben einen Start, wie viele mit Uhrzeit, wie viele
  „unknown“? Trägt eine eigene Liste bei dieser Dichte?
- Pro Variante Screenshots eines **lokalen Wegwerf-Prototyps** oder eine Skizze (ASCII), Desktop und
  375 px. Prototyp-Code wird **nicht** committet. Nach der Prüfung ist der Arbeitsbaum außer den zwei
  Dateien oben sauber.
- Am Ende **eine Empfehlung** mit Begründung und den offenen Entscheidungen für den User (z. B.
  Name, Reiter ja/nein). Der Runner entscheidet nichts und legt keine Umsetzungs-Idee an.

**Abschluss**
- Status `Umgesetzt`, im Index „Ergebnis: Empfehlung X, wartet auf User-Entscheidung“.
- Ist kein Browser verfügbar: die Skizzen reichen, im Bericht „im Browser nicht geprüft“.
- `npm run build` grün (unverändert).

## Offene Fragen

–

## Umsetzung

**2026-12-01, Runner.** Ergebnis: [docs/registration-list-review.md](../registration-list-review.md),
**Empfehlung C** (eigener Reiter „Registrations“), wartet auf die Entscheidung des Users.

- Die Prototypen A, C und D liefen als Wegwerf-JS, das über das DevTools-Protokoll in die laufende
  Seite (`vite preview`, Chrome headless) eingespielt wurde. In `src/` gab es keine Änderung; der
  Code lag nur im Session-Scratchpad.
- Screenshots je Variante bei 1280 und 375 px (hell) angesehen und im Review beschrieben. Kein
  horizontales Scrollen (`scrollWidth` = Viewport).
- B nur als ASCII-Skizze, weil Idee 0027 noch nicht umgesetzt ist.
- Datendichte nach 0031:
  - 15/33 Starts bekannt, 10 davon mit Uhrzeit
  - 10 Starts noch bevorstehend, 6 davon in 30 Tagen
  - 4 ausgebucht, 16 unbekannt
  - 11 der 15 Starts liegen im Vorjahr. Deshalb ist D schwach.
- Befunde:
  - A verwechselt Renn- und Anmeldedatum: Die Datumskachel zeigt das Renndatum, die Reihenfolge folgt
    der Anmeldung. Außerdem steht der Start doppelt da (Badge + Zeile).
  - C ist klar. Auf dem Handy läuft der vierte Reiter allerdings unter den Theme-Button, der Name muss
    kürzer werden.
- Offene Entscheidungen für den User stehen im Review (Name, Bedeutung des Jahres, Gruppen,
  Link, Zeitzonen-Hinweis, „bald“-Fenster).
- `npm run build` grün und unverändert. Der Arbeitsbaum ist außer den zwei Dateien (plus Index) sauber.
- Keine Umsetzungs-Idee angelegt (wie gefordert).
