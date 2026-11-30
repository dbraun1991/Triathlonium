-- Registration opening date and sold-out flag per edition (ADR-0017, idea 0007).
ALTER TABLE editions ADD COLUMN registration_opens TEXT;  -- ISO yyyy-mm-dd, NULL if unknown
ALTER TABLE editions ADD COLUMN sold_out INTEGER;         -- 1 = sold out, NULL otherwise
