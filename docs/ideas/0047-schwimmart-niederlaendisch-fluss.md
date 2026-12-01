# 0047: Schwimmart auch für Fluss, Teich, Gracht und niederländische Begriffe erkennen

Status: Rohidee · Value: – · Stand: 2026-12-01
Quelle: Runner, 2026-12-01, bei Idee 0045 (zuerst als 0046 angelegt; umbenannt, weil die Hauptsitzung 0046 parallel vergeben hat)
Berührt: scripts/build-data.mjs (`swimType`)
Konflikte: –
Hängt ab von: –

## Idee

`swimType()` in `scripts/build-data.mjs` (ADR-0012) erkennt Freiwasser nur an deutschen Wörtern:
`badesee`, `see`, `kanal`, `rhein`, `hafen`, `talsperre`, `regattabahn`. Seit der Grenzregion (ADR-0025)
fehlen deshalb bei mehreren Rennen die Schwimmart und der Filter „Pool / Open water“:
- High Tech Triathlon: Teich / vijver
- Triathlon Eibergen: Fluss Berkel
- Stadstriatlon Zutphen: Vispoortgracht

Bei Wijchen und Geldrop ist das Gewässer unbekannt.

Mögliche Richtung (offen): Wörter wie `fluss`, `teich`, `gracht`, `vijver`, `plas`, `meer`, `rivier`, `zwembad`
ergänzen, oder ein explizites Feld `swim_type` in `new_events` erlauben.

## Akzeptanzkriterien

(fehlt — Hauptsitzung)

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
