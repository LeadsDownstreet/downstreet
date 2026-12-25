-- Second sign-in step for admins (Dec 25): passkeys, authenticator app, recovery codes.
ALTER TABLE sessions ADD COLUMN mfa_at INTEGER;
ALTER TABLE sessions ADD COLUMN mfa_fails INTEGER NOT NULL DEFAULT 0;
ALTER TABLE sessions ADD COLUMN ua_hash TEXT;
ALTER TABLE sessions ADD COLUMN chal TEXT;
ALTER TABLE sessions ADD COLUMN chal_exp INTEGER;
CREATE TABLE IF NOT EXISTS admin_factors (
  id INTEGER PRIMARY KEY,
  contractor_id INTEGER NOT NULL REFERENCES contractors(id),
  kind TEXT NOT NULL,
  label TEXT,
  cred_id TEXT,
  public_key TEXT,
  alg INTEGER,
  sign_count INTEGER NOT NULL DEFAULT 0,
  secret TEXT,
  confirmed INTEGER NOT NULL DEFAULT 1,
  last_step INTEGER,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_used_at TEXT
);
CREATE INDEX IF NOT EXISTS factors_by_contractor ON admin_factors(contractor_id);
