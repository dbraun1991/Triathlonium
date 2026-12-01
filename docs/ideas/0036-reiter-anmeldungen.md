# 0036: Reiter „Anmeldungen“ — Liste der bekannten Anmeldestarts

Status: Rohidee · Value: 8 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („ich brauche eine idee für eine liste mit bekannten anmeldedaten, damit diese bekannt sind“) · Umsetzung der Empfehlung C aus Idee 0032 / [docs/registration-list-review.md](../registration-list-review.md)
Berührt: index.html, src/main.js, src/views.js, src/style.css, src/i18n.js, README.md, agents.md (Modultabelle)
Konflikte: –
Hängt ab von: Idee 0035 (Platz in der oberen Toolbar-Reihe auf dem Handy erst danach messbar)

## Idee

Ein vierter Ansichts-Reiter neben List / Calendar / Map zeigt alle Rennen chronologisch nach
**Anmeldestart** (Datum + Uhrzeit), damit man sieht, welche Anmeldung als Nächstes öffnet — gerade
bei Rennen, die in Minuten ausgebucht sind. Basis: Feld `registration_opens` (ADR-0024, Idee 0030),
Daten aus Idee 0031.

## Akzeptanzkriterien

_Entwurf. Die mit ❓ markierten Punkte sind Vorschläge der Hauptsitzung und warten auf den User
(siehe Offene Fragen)._

**Reiter**
- Vierter Tab im Segment „View“, `view=registrations` im Link (Idee 0016). Name ❓ (Vorschlag:
  EN „Sign-up“, DE „Anmeldung“, FR „Inscription“, ES „Inscripción“).
- Auf dem Handy 375 px bricht `.row-main` nicht um und scrollt nicht horizontal (mit dem Dropdown
  aus Idee 0035), in allen vier Sprachen.

**Inhalt**
- Rennen des gewählten Jahres ❓; alle Toolbar-Filter (Distanz, Schwimmen, Fahrzeit, Startgeld,
  Suche, New only) gelten.
- Gruppen in dieser Reihenfolge ❓:
  1. „Öffnet bald“ — Start in der Zukunft, aufsteigend; die nächsten 30 Tage hervorgehoben ❓
  2. „Offen“ — Start vorbei, nicht ausgebucht
  3. „Ausgebucht“ — `sold_out`
  4. „Start unbekannt“ — ohne `registration_opens`, eingeklappt ❓
- Pro Zeile: Anmeldestart (Datum, Uhrzeit wenn bekannt, Format wie Idee 0030), Rennname, Renndatum
  klar als Renndatum beschriftet, Status-Badge. Klick öffnet das Rennen-Detail wie in den anderen
  Ansichten ❓ (kein eigener Veranstalter-Link in der Zeile).
- Uhrzeiten sind Europe/Berlin; Hinweis „(Berlin time)“ ❓.
- Leere Gruppen werden nicht angezeigt; sind alle leer, der übliche Leer-Text.

**Rest**
- Kein neues Paket, Haupt-Chunk-Zuwachs im Bericht nennen.
- Alle Strings über `esc()`; neue Texte in `en`, `de`, `fr`, `es`, i18n-Check grün.
- Im Browser geprüft (Desktop und 375 px, hell/dunkel), Screenshots beschrieben.
- `README.md` und Modultabelle in `agents.md` anpassen. `npm run build` grün.

## Offene Fragen

Aus dem Review (0032), für den User:
1. **Name des Reiters** — „Sign-up“ / „Anmeldung“ / „Inscription“ / „Inscripción“, oder nur ein
   Icon 📝 auf dem Handy?
2. **Jahr** — nur Rennen des gewählten Jahres (Vorschlag) oder alle kommenden Anmeldungen
   unabhängig vom Jahr?
3. **Gruppen** — „Offen“ und „Ausgebucht“ als eigene Gruppen behalten? „Start unbekannt“
   (heute 16 Zeilen) standardmäßig eingeklappt?
4. **Veranstalter-Link** in jeder Zeile, oder reicht Klick → Detail (Vorschlag)?
5. **Zeitzonen-Hinweis** „(Berlin time)“ ja/nein?
6. **„Öffnet bald“** — alle künftigen Starts (Vorschlag, nächste 30 Tage hervorgehoben) oder nur
   die nächsten 30 Tage?

## Umsetzung

(trägt der Runner ein)
