# 0019: Weitere Sprachen Französisch und Spanisch

Status: Umgesetzt · Value: 4 · Stand: 2026-12-01
Quelle: User, 2026-12-01
Berührt: src/i18n.js, scripts/check-i18n.mjs, src/main.js, index.html, src/style.css, agents.md, README.md
Konflikte: – (ADR-0020 sieht weitere Sprachen ausdrücklich vor: „one more table plus an entry in the switch“)
Hängt ab von: Idee 0015 (Sprachumschalter EN/DE)

## Idee

Neben Englisch und Deutsch gibt es die Oberfläche auch auf Französisch und Spanisch. Mechanik,
Regeln und Datenregel (Eventdaten bleiben deutsch) wie in ADR-0020 und Idee 0015.

## Akzeptanzkriterien

- `src/i18n.js`: Tabellen `fr` und `es` mit genau den Schlüsseln von `en`; Locales `fr-FR` und
  `es-ES` für Datum und Zahlen (Monatsnamen, Wochentage, Datumsformat kommen aus der Locale bzw. der
  Tabelle wie bei `de`).
- `scripts/check-i18n.mjs` prüft **alle** Tabellen gegen `en`; Build scheitert bei Abweichung.
- Umschalter: „EN | DE | FR | ES“ im selben Stil wie bei 0015. Auf 375 px kein horizontales Scrollen
  und kein zusätzlicher Zeilenumbruch der Toolbar gegenüber vorher (passt es nicht, dann auf schmalen
  Bildschirmen ein `<select>` mit denselben vier Einträgen).
- Sprachwahl: `?lang=fr|es` wird akzeptiert; ohne Parameter `navigator.language` mit `fr` → Französisch,
  `es` → Spanisch, `de` → Deutsch, sonst Englisch. Kein `localStorage`.
- Übersetzungen sind natürlich und knapp (keine Wort-für-Wort-Übersetzung); Fachbegriffe wie in der
  jeweiligen Triathlon-Szene üblich (z. B. FR „Sprint / Courte distance / Moyenne distance“, ES
  „Sprint / Distancia olímpica (short) / Media distancia“). Im Umsetzungsbericht steht, dass die Texte
  maschinell erstellt und nicht von Muttersprachlern geprüft sind.
- README nennt die vier Sprachen; `agents.md` Konvention „Neue UI-Texte in alle Tabellen“.
- Strings über `esc()` wie bisher; `npm run build` grün.

## Offene Fragen

–

## Umsetzung

Runner, 2026-12-01.

**Die französischen und spanischen Texte sind maschinell erstellt und nicht von Muttersprachlern geprüft.**

- `src/i18n.js`: Tabellen `fr` und `es` (je 86 Schlüssel wie `en`), Locales `fr-FR` / `es-ES`.
  Distanzklassen FR „Sprint / Courte distance / Moyenne distance“, ES „Sprint / Distancia olímpica /
  Media distancia“; Monatsnamen und Wochentags-Kürzel (FR „L,M,M,J,V,S,D“, ES „L,M,X,J,V,S,D“) in der
  Tabelle, Datum/Zahlen über die Locale.
- `scripts/check-i18n.mjs`: prüft jede Tabelle aus `LANGS` gegen `en`.
- `src/main.js`: Sprache aus `?lang=en|de|fr|es`, sonst die ersten zwei Buchstaben von
  `navigator.language`, sofern eine Tabelle existiert, sonst Englisch; `switchLang()` für Segment und Auswahl.
- `index.html`: Segment „EN | DE | FR | ES“; zusätzlich `<select id="lang-select">` mit denselben vier
  Einträgen.
- `src/style.css`: ≤ 520 px Auswahl statt Segment (sonst rutschte das Segment in DE bei 375 px in eine
  eigene Zeile); Chip-Gruppen brechen als ganze Chips um (vorher brachen „Courte distance“ usw.
  innerhalb des Chips um); spanischer Hero-Titel kleiner wie der deutsche (sonst drei Zeilen bei 1280 px).
- `agents.md`: Konvention „New UI texts go into all tables“. `README.md`: vier Sprachen, Hinweis
  „machine-translated“.

Prüfung (Headless Chrome per DevTools-Protokoll, gebauter Stand):
- `?lang=fr` / `?lang=es`: `<html lang>`, Titel, Countdown („Prochaine course : … dim. 2 mai (dans
  152 jours)“, „Próxima: … dom, 2 may (en 152 días)“), „Dates vérifiées le 30 nov. 2026“, Monat
  „Mai“ / „Mayo“, Detail mit „3,8 km“ und Langdatum der Locale.
- Suche nach englischen und deutschen UI-Wörtern in Text/`aria-label`/`title`/`placeholder`/`alt` in
  Liste, Kalender, Karte, Detail: ES keine; FR nur „Liste“ (französisch korrekt).
- Browsersprache: fr-FR → fr, es-ES → es, de-AT → de, it-IT → en; URL bleibt ohne `lang`.
- Umschalten per Segment (Desktop) und Auswahl (375 px) → `?lang=…`, `localStorage` leer.
- Toolbar 375 px (eingeklappt / aufgeklappt) vorher EN/DE 118 / 384 px; nachher EN 118 / 375,
  DE 118 / 375, FR/ES 118 / 415 px. Die eine Chip-Zeile mehr bei FR/ES kommt von den langen
  Distanznamen, nicht vom Umschalter. Desktop EN/DE 182 px wie vorher, FR/ES 221 px (längere
  Beschriftungen). Kein horizontales Scrollen bei 375 px in allen vier Sprachen.
- Hero: alle vier Sprachen zweizeilig bei 1280 px (EN einzeilig bei 375 px).
- Schlüsselprüfung: in einer Kopie fehlender Schlüssel in `es` und zusätzlicher in `fr` → Exit 1.
- `npm run build` grün, keine JS-Fehler.
