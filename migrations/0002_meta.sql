-- Key/value metadata for the D1 mirror (idea 0004).
-- 'researched' = newest re-check date of all overlays, returned by GET /api/events.
CREATE TABLE meta (
  key TEXT PRIMARY KEY,
  value TEXT
);
