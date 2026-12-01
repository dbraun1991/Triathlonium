-- Public-transport time from home (ADR-0023, idea 0026), from data/travel-transit.json.
-- NULL = no connection or by bike. Same shape as public/data/events.json (ADR-0003).
-- The reference time and the service are rows in meta ('transit_reference', 'transit_source').
ALTER TABLE events ADD COLUMN transit_min INTEGER;
ALTER TABLE events ADD COLUMN transit_transfers INTEGER;
ALTER TABLE events ADD COLUMN transit_approx INTEGER; -- 1 = estimate (train time + 10 min)
