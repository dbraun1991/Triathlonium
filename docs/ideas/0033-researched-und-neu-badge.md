# 0033: „New“-Badges verschwinden nach einer reinen Anmelde-Recherche

Status: Verworfen · Value: – · Stand: 2026-12-01
Quelle: Runner, 2026-12-01, bei Idee 0031
Berührt: –
Konflikte: ADR 0019 (New = `changed` gleich dem letzten `researched`)
Hängt ab von: –

## Idee

Idee 0031 verlangt, `researched` in `data/2027.json` auf den Recherchetag zu setzen (2026-12-01).
Laut ADR-0019 gilt ein Rennen als „New“, wenn sein `changed` gleich dem letzten `researched` ist. Die
Anmelde-Recherche setzt aber kein `changed`, weil die Anmeldung keine Datumsänderung ist. Darum
erfüllt seit 0031 kein Rennen mehr die Bedingung. Die „New“-Badges und der Filter „New only“
verschwinden, obwohl die Datumsänderungen vom 2026-11-30 erst einen Tag alt sind.

Zu klären (Hauptsitzung/User): Soll `researched` nur bei einer Termin-Recherche gesetzt werden? Soll
es ein eigenes Feld für die Anmelde-Recherche geben? Oder soll „New“ ein Zeitfenster bekommen?

## Akzeptanzkriterien

(fehlt)

## Offene Fragen

–

**Entschieden (User, 2026-12-01):** „„New“-Badges sind weg ist ok.“ Das Verhalten nach ADR-0019 bleibt; keine Änderung.

## Umsetzung

–
