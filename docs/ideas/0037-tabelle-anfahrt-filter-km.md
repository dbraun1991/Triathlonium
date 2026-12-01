# 0037: Tabelle: Spaltenfilter „Travel“ in km („max km“) statt Minuten

Status: Umgesetzt · Value: 3 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („in der tabelle bei Travel bitte "max km", weil min auch das sprachliche gegenteil von max sein könnte anstelle einer zeiteinheit“)
Berührt: src/views.js, src/main.js, README.md (falls die Tabelle dort beschrieben ist)
Konflikte: Idee 0027 (Spaltenfilter Travel in Minuten) — gelöst: der User will km; Sortierung der Spalte bleibt nach Minuten
Hängt ab von: Idee 0034 (gleiche Dateien `src/main.js`; nacheinander)

## Idee

Der Zahlenfilter der Tabellenspalte „Travel“ zeigt heute den Platzhalter „max min“. „min“ liest sich
wie „Minimum“, nicht wie „Minuten“. Die Zelle zeigt ohnehin „🚗 42 km · 0:35 h“, deshalb filtert die
Spalte künftig nach Kilometern mit dem Platzhalter „max km“.

## Akzeptanzkriterien

- Platzhalter und `aria-label` des Travel-Filters nutzen die Einheit `km` (`t('table.max', { unit: 'km' })`
  → EN „max km“, DE „max. km“, FR „max. km“, ES „máx. km“). Der Startgeld-Filter bleibt „max €“.
- Filterregel in `tableMatch`: `travel.km <= Wert`. Rad-Events (`travel.bike`) bestehen immer, Events
  ohne km bleiben sichtbar (wie bisher bei unbekannten Werten).
- Link-Parameter bleibt `f.travel`, der Wert bedeutet jetzt km. Alte Links mit Minuten werden nicht
  umgerechnet (kurzlebig, die Tabelle ist von heute).
- Sortierung der Spalte und der Toolbar-Regler Fahrzeit (Minuten, Idee 0029/0034) bleiben unverändert.
- Im Browser kurz geprüft: Eingabe 30 → nur Rennen ≤ 30 km plus Rad-Events und unbekannte.
- `npm run build` grün, i18n-Check grün.

## Offene Fragen

–

## Umsetzung

**2026-12-01, Runner.**

Geändert:
- `src/views.js`: `num('travel', 'km')`. Platzhalter `t('table.max', { unit: 'km' })`, `aria-label` „Travel (km)“.
  Es kommt kein neuer i18n-Schlüssel dazu.
- `src/main.js` (`tableMatch`): Neue Regel `travel.km <= Wert`. 🚲 besteht immer, Events ohne km bleiben sichtbar.
  Der Kommentar nennt die Idee.
- `README.md`: Die Zeile „Table layout“ nennt jetzt „travel in km“.

Test: `npm run build` grün (i18n: 127 Schlüssel, en/de/fr/es gleich).

Geprüft in Chrome headless (`vite preview`, Jahr 2027, Tabelle):
- Eingabe „30“ im Travel-Filter ergibt `?layout=table&f.travel=30` und **5 Zeilen**:
  ELE 30 km, Moers 17 km, Covestro 23 km, Ratingen 18 km und IRONMAN 70.3 Duisburg (🚲).
  Unabhängig aus `events.json` nachgezählt: 5 von 33 (4 Rennen mit ≤ 30 km + 1 🚲, keine ohne km).
- Platzhalter: EN „max km“, DE/FR „max. km“, ES „máx. km“.
  `aria-label`: „Travel (km)“ / „Anfahrt (km)“ / „Trajet (km)“ / „Viaje (km)“.
  Der Startgeld-Filter zeigt weiter „max €“.
- Die Sortierung der Spalte Travel bleibt nach Minuten: 🚲 zuerst, dann aufsteigend nach Fahrzeit.
  Der Toolbar-Regler ist nicht angefasst.
- Keine Konsolenfehler.
