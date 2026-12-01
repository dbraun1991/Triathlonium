-- Kind of open water (ADR-0026, idea 0047): lake | river | canal | harbour | reservoir | pond | rowing,
-- NULL for pools and unrecognised venues. Same shape as public/data/events.json (ADR-0003).
ALTER TABLE events ADD COLUMN swim_water TEXT;
