-- Venue coordinates and their percent position on public/map-nrw.jpg (ADR-0018, idea 0008).
-- Kept in D1 so the API returns the same shape as public/data/events.json (ADR-0003).
ALTER TABLE events ADD COLUMN lat REAL;
ALTER TABLE events ADD COLUMN lon REAL;
ALTER TABLE events ADD COLUMN map_x REAL;  -- percent from the left edge of the map image
ALTER TABLE events ADD COLUMN map_y REAL;  -- percent from the top edge
