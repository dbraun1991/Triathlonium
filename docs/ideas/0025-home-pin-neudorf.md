# 0025: Home-Pin in Duisburg-Neudorf, Name nur beim Hover

Status: Umgesetzt · Value: 4 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („am map-home emoji kein Duisburg-Name, nur bei Hover. Setze das Home bitte auf Duisburg-Neudorf“)
Berührt: src/map.js, src/views.js, src/style.css, src/i18n.js, scripts/mkmap.py (nur Konstante `HOME`), README.md, agents.md
Konflikte: –
Hängt ab von: Idee 0022 (Leaflet-Karte, `src/map.js`), Idee 0023 (Fahrzeiten ab demselben Punkt)

## Idee

Der Home-Pin 🏠 zeigt heute dauerhaft das Schild „Duisburg“ und steht am Hbf. Er soll nur das Emoji
zeigen, der Name erscheint beim Hover. Und er steht künftig in Duisburg-Neudorf. Das ist auch der
Startpunkt der Autofahrzeiten (Idee 0023, ADR-0022) und der Ringe (Idee 0024).

## Akzeptanzkriterien

**Position**
- Home = Duisburg-Neudorf, **51.4260, 6.7910** (eine Konstante in `src/map.js`, nicht doppelt
  pflegen). Die Leaflet-Karte setzt den Home-Marker dort.
- Statischer Fallback (ADR-0021): `HOME_PIN` in `src/views.js` bekommt die passenden Prozentwerte
  auf `map-nrw.jpg`. Sie werden mit derselben Mercator-Formel wie `geo.x/y` in `build-data` aus
  `MAP_BOUNDS` berechnet (Rechnung im Bericht). In `scripts/mkmap.py` wird nur `HOME` auf
  `('Duisburg-Neudorf', 51.4260, 6.7910)` gesetzt. Das Bild wird **nicht** neu erzeugt.

**Anzeige**
- Ohne Hover zeigt der Home-Pin nur 🏠, kein Schild „Duisburg“, in beiden Kartenvarianten.
- Bei Mauszeiger über dem 🏠 erscheint sofort ein Label im Stil der Pin-Labels aus Idee 0018:
  „Duisburg-Neudorf“ (fett), darunter „Travel times start here“ (DE „Startpunkt der Fahrzeiten“).
  Es bleibt innerhalb der Karte. Dafür bekommt der Pin `pointer-events` für den Hover, bleibt aber
  nicht klickbar und blockiert keine Rennpins darunter (Rennpins liegen über dem Home-Pin).
- Das native `title` entfällt (kein doppelter Tooltip). Der Pin hat `role="img"` und
  `aria-label` mit demselben Text.
- Legende: Der Home-Eintrag nennt „Duisburg-Neudorf“ statt „Duisburg“ (EN/DE, ggf. FR/ES, falls
  0019 umgesetzt ist).
- Auf Touch-Geräten zeigt der Pin nur 🏠. Ein Antippen tut nichts.

**Doku und Prüfung**
- `README.md` und `agents.md`: Wo „Duisburg Hbf“ als Bezugspunkt der Karte steht, steht jetzt
  Duisburg-Neudorf (Fahrzeit-Texte übernimmt Idee 0023).
- Im Browser geprüft: 🏠 ohne Schild, Hover zeigt das Label, Position in Neudorf (südöstlich des Hbf,
  Richtung Universität), auch im Fallback. Ist kein Browser verfügbar, im Bericht „im Browser nicht
  geprüft“ vermerken.
- `npm run build` grün.

## Offene Fragen

–

## Umsetzung

**2026-12-01, Runner.**

Geändert:
- `src/map.js`:
  - `HOME = [51.4260, 6.7910]` (exportiert, einzige Stelle im Frontend).
  - Der Home-Marker zeigt nur 🏠 (`<b role="img" aria-label="Duisburg-Neudorf — …">`), ohne
    `title` und nicht fokussierbar.
  - Er liegt mit `zIndexOffset: -1000` unter den Rennpins und hat keinen Klick-Handler.
  - Das Label „**Duisburg-Neudorf** / Travel times start here“ ist ein Leaflet-Tooltip im Stil
    `pin-tip` (Idee 0018, `direction: 'auto'`, bleibt in der Karte). Es wird nur bei
    `(hover: hover)` gebunden; auf Touch-Geräten tut ein Antippen also nichts.
- `src/views.js`: `HOME_PIN = { left: 25.99, top: 50.57 }`. Der statische Pin ist nur 🏠,
  `role="img"` + `aria-label`; das Label (`.pin-label`, links ausgerichtet) erscheint bei Hover.
  Das `title` ist entfernt.
- `src/style.css`:
  - `.home-pin` ohne Schild und ohne `z-index`, steht im DOM vor den Pins, liegt also darunter.
  - Hover (nur `hover: hover`) zeigt das Label.
  - `.lmap .home-marker` nur noch das Emoji.
- `src/i18n.js`: `map.homeTitle` ersetzt durch `map.homeHint` („Travel times start here“ /
  „Startpunkt der Fahrzeiten“ / FR / ES). `map.legendHome` nennt „Duisburg-Neudorf“ in allen vier Sprachen.
- `scripts/mkmap.py`: nur `HOME = ('Duisburg-Neudorf', 51.4260, 6.7910)`, das Bild ist nicht neu erzeugt.
- `agents.md`: Modulzeile `mkmap.py` (Home-Pin Neudorf). In `README.md` stand kein „Duisburg Hbf“.

Rechnung `HOME_PIN` (Formel aus `build-data`, `MAP_BOUNDS` W 5.85 / O 9.47 / N 52.54 / S 50.31,
`mercY(lat) = asinh(tan(lat))`):
- left = (6.7910 − 5.85) / 3.62 = **25.99 %**
- top = (mercY(52.54) − mercY(51.4260)) / (mercY(52.54) − mercY(50.31)) = **50.57 %**
- Gegenprobe mit dem alten Hbf-Punkt (51.4297, 6.7762): 25.59 / 50.40, genau der bisherige Wert.

Test: `npm run build` grün.

Geprüft im Browser (Chrome headless, 1280 px):
- **Leaflet:**
  - Der Marker zeigt nur „🏠“, ohne `title`/`tabindex`; das `aria-label` stimmt. Die Legende lautet
    „🏠 Duisburg-Neudorf (travel times)“.
  - Bei Zoom 11 liegt 🏠 südöstlich der Duisburger Innenstadt, getrennt vom IRONMAN-Pin (Regattabahn).
  - Mauszeiger auf 🏠 zeigt „Duisburg-Neudorf / Travel times start here“. Headless Chrome meldet
    `hover: none`, darum ist `matchMedia` nur für diesen Test auf Maus gesetzt; ohne den Patch
    erscheint kein Label, wie für Touch gewollt.
  - Ein Klick auf 🏠 ändert nichts (kein Detail, Link gleich).
  - Auf der NRW-Übersicht trifft der Hover den IRONMAN-Pin, der über dem Home-Pin liegt.
- **Statischer Fallback** (Map-Chunk per DevTools blockiert):
  - Sichtbar nur „🏠“ bei 25.99 % / 50.57 %.
  - `role="img"` + `aria-label`, kein `title`.
  - Die Rennpins stehen im DOM danach, liegen also darüber.
  - Das Label (zum Test eingeblendet) bleibt innerhalb der Karte. Screenshot angesehen.

Nicht geprüft: echtes Touch-Gerät, echte Maus in einem sichtbaren Browser.
