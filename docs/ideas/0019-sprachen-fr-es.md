# 0019: Weitere Sprachen Französisch und Spanisch

Status: In Arbeit (Runner, 2026-12-01 00:58) · Value: 4 · Stand: 2026-12-01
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

(trägt der Runner ein)
