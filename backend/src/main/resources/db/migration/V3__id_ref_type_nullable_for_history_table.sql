-- This is to allowed Group can a history

ALTER TABLE history
MODIFY COLUMN id_ref_type BIGINT NULL;