# 0043: UI/UX-Analyse der Filter inkl. Anordnung (Bericht, kein Code)

Status: Agent Ready · Value: 7 · Stand: 2026-12-01
Quelle: User, 2026-12-01 („Bitte eine ui7ux analyse der filter inkl. der anordnung via runner“)
Berührt: docs/filter-ux-review.md (neu), docs/ideas/0043-ux-analyse-filter-anordnung.md. **Kein Code**: Prototypen nur lokal, danach zurückgesetzt.
Konflikte: –
Hängt ab von: Idee 0042 (Überlauf bei mittlerer Breite behoben, damit die Analyse den reparierten Stand sieht) · Bezug: Idee 0036 (vierter Reiter passt am Handy nicht, Klärung nötig), 0014, 0016, 0027, 0028/0029/0034, 0035, 0040

## Idee

Die Toolbar ist in vielen kleinen Schritten gewachsen: Ansicht, Jahr, Filters-Knopf (Handy),
Sprache, Theme, Distanz-Chips, Schwimm-Chips, „New only“, „Ausgebucht/abgesagt ausblenden“, Suche,
Sortierung, zwei Bereichsregler mit Histogramm, „Dates last checked“, dazu Tabellen-Spaltenfilter
und Karten-Schalter. Diese Analyse prüft das Ganze als Einheit, ähnlich wie Idee 0010
(`design-review.md`) und 0032 (`registration-list-review.md`), und schlägt eine Anordnung vor.
Entscheiden tut der User; danach legt die Hauptsitzung die Umsetzungs-Ideen an.

## Akzeptanzkriterien

**Bestandsaufnahme** (in `docs/filter-ux-review.md`, Englisch)
- Jedes Bedienelement in Toolbar, Tabelle und Karte: was es tut, wo es steht, Standardwert,
  Link-Parameter, ob es in „Filters (n)“ zählt.
- Screenshots (beschrieben) bei **375, 600, 768, 1024 und 1280 px**, hell und dunkel, in EN und ES
  (längste Texte), Filter auf dem Handy auf- und zugeklappt. Höhe der klebenden Toolbar je Breite
  und Anteil am Viewport.

**Bewertung**, je Befund mit Schweregrad (high / medium / low) wie in `design-review.md`
- **Anordnung und Gruppierung:** Stehen zusammengehörige Filter zusammen (Was: Distanz, Schwimmen;
  Wo/Wie weit: Fahrzeit; Kosten: Startgeld; Status: New only, buchbar; Suche; Sortierung)? Ist die
  Reihenfolge sinnvoll (häufig genutzt zuerst)? Gehört die Sortierung zu den Filtern?
- **Klarheit:** Beschriftungen, Chips vs. Schalter (z. B. „New only“ vs. „ausblenden“ — gleiche
  Logik, gleiche Formulierung?), Einheiten, Trefferzahlen.
- **Rückmeldung:** Sieht man, wie viele Rennen übrig sind und welche Filter aktiv sind? Gibt es
  einen Weg, alle Filter zurückzusetzen? Was passiert bei 0 Treffern?
- **Handy/Tablet:** Höhe der klebenden Toolbar, Daumenreichweite, Umbrüche, horizontales Scrollen,
  der Platz in der oberen Reihe (Idee 0036: vierter Reiter passt nicht — Varianten a/c/d aus 0036
  hier mit bewerten).
- **Zusammenspiel:** Toolbar-Filter vs. Tabellen-Spaltenfilter (Doppelungen: Startgeld, Fahrzeit,
  Status), Karten-Schalter, Link-Zustand (Idee 0016).
- **Barrierefreiheit:** Tastaturreihenfolge, Fokus sichtbar, `aria`-Namen, Kontrast der Chips im
  aktiven/inaktiven Zustand, Zielgrößen ≥ 24 px.

**Vorschläge**
- 2–3 Anordnungs-Varianten (z. B. A: heutige Reihen geordnet; B: Filter in Gruppen mit kleinen
  Überschriften; C: Filter als ausklappbares Panel/Drawer auch auf dem Desktop), je als ASCII-Skizze
  oder Screenshot eines **lokalen Wegwerf-Prototyps** (Desktop und 375 px). Prototyp-Code wird
  nicht committet.
- Je Variante: Aufwand (betroffene Dateien), Risiko, Toolbar-Höhe.
- Kleine, unabhängige Verbesserungen (Quick Wins) getrennt auflisten.
- Am Ende **eine Empfehlung** mit Begründung und den offenen Entscheidungen für den User.
  Der Runner entscheidet nichts, legt keine Umsetzungs-Idee an und ändert keinen Code.

**Abschluss**
- Status `Umgesetzt`, im Index „Ergebnis: Empfehlung X, wartet auf User-Entscheidung“.
- Ist kein Browser verfügbar: `Klärung nötig` („im Browser nicht prüfbar“), denn die Screenshots
  sind der Kern.
- Arbeitsbaum außer den zwei Dateien oben (plus Index) sauber. `npm run build` grün (unverändert).

## Offene Fragen

–

## Umsetzung

(trägt der Runner ein)
