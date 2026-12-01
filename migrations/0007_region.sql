-- Border-region races outside NRW (ADR-0025, idea 0044): NL, BE, NI, RP or HE; NULL for NRW races.
-- Same shape as public/data/events.json (ADR-0003).
ALTER TABLE events ADD COLUMN region TEXT;
