CREATE TABLE IF NOT EXISTS configs (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  config_version INTEGER NOT NULL,
  business JSONB NOT NULL,
  questions JSONB NOT NULL,
  modifiers JSONB NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS one_active_config ON configs (is_active) WHERE is_active;

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  config_version INTEGER NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  answers JSONB NOT NULL,
  estimate_low INTEGER NOT NULL,
  estimate_high INTEGER NOT NULL
);
