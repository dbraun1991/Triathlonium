-- Re-check date that recorded or changed an edition (ADR-0019, idea 0011).
ALTER TABLE editions ADD COLUMN changed TEXT;  -- ISO yyyy-mm-dd, NULL if not recorded
