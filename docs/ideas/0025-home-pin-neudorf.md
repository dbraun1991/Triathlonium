# 0025: Home-Pin in Duisburg-Neudorf, Name nur beim Hover

Status: Agent Ready · Value: 4 · Stand: 2026-12-01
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

(trägt der Runner ein)
