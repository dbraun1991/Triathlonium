-- Travel time = driving time by car (ADR-0022, idea 0023). travel_* now hold the car values
-- (travel_text stays NULL); the train value of the base export moves to train_*. travel_bike = 1
-- for venues within cycling reach of home (no car time). Same shape as public/data/events.json (ADR-0003).
ALTER TABLE events ADD COLUMN train_text TEXT;   -- raw "112 km / 1:20 Zug"
ALTER TABLE events ADD COLUMN train_km INTEGER;
ALTER TABLE events ADD COLUMN train_min INTEGER;
ALTER TABLE events ADD COLUMN travel_bike INTEGER; -- 1 = by bike, NULL otherwise
