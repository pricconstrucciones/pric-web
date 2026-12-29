-- Consultas comerciales. Aplicar una vez en la base D1 (ver docs/LEADS.md).
CREATE TABLE IF NOT EXISTS leads (
  id           TEXT PRIMARY KEY,
  created_at   TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'nuevo' CHECK (status IN ('nuevo','contactado','calificado','descartado','ganado')),
  vertical     TEXT NOT NULL,
  name         TEXT NOT NULL,
  phone        TEXT NOT NULL,
  phone_digits TEXT NOT NULL,
  email        TEXT, company TEXT, province TEXT, locality TEXT, interest TEXT, model TEXT, project_type TEXT,
  activity     TEXT, capacity TEXT, use_case TEXT, land TEXT, budget TEXT, timeframe TEXT, message TEXT,
  page         TEXT, form_id TEXT,
  utm_source   TEXT, utm_medium TEXT, utm_campaign TEXT, utm_term TEXT, utm_content TEXT,
  consent_at   TEXT NOT NULL,
  dedupe_hash  TEXT NOT NULL,
  ip_hash      TEXT,
  notified_at  TEXT
);
CREATE INDEX IF NOT EXISTS leads_created ON leads (created_at);
CREATE INDEX IF NOT EXISTS leads_dedupe ON leads (dedupe_hash, created_at);
CREATE INDEX IF NOT EXISTS leads_phone ON leads (phone_digits, created_at);
