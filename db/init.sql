CREATE TABLE inventory (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        VARCHAR(200) NOT NULL CHECK (length(trim(name)) > 0),
  description TEXT NOT NULL DEFAULT '',
  photo_file  VARCHAR(100),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);