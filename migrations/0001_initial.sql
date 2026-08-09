-- AnyPay: Initial schema
-- Migration 0001

-- Users (recipients)
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  privy_user_id TEXT NOT NULL UNIQUE,
  handle TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  wallet_address TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_privy ON users(privy_user_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_handle ON users(handle);

-- Payment requests
CREATE TABLE IF NOT EXISTS payment_requests (
  id TEXT PRIMARY KEY,
  creator_user_id TEXT NOT NULL,
  public_slug TEXT NOT NULL UNIQUE,
  amount_usdc_atomic INTEGER NOT NULL,
  note TEXT,
  status TEXT NOT NULL DEFAULT 'OPEN',
  reserved_until TEXT,
  paid_attempt_id TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  expires_at TEXT,
  FOREIGN KEY (creator_user_id) REFERENCES users(id)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_payment_requests_slug ON payment_requests(public_slug);
CREATE INDEX IF NOT EXISTS idx_payment_requests_creator ON payment_requests(creator_user_id);
CREATE INDEX IF NOT EXISTS idx_payment_requests_status ON payment_requests(status);

-- Payment attempts
CREATE TABLE IF NOT EXISTS payment_attempts (
  id TEXT PRIMARY KEY,
  payment_request_id TEXT NOT NULL,
  payer_privy_user_id TEXT,
  payer_wallet TEXT NOT NULL DEFAULT '',
  origin_chain_id INTEGER NOT NULL DEFAULT 0,
  origin_currency TEXT NOT NULL DEFAULT '',
  relay_request_id TEXT,
  status TEXT NOT NULL DEFAULT 'CREATED',
  source_amount_atomic TEXT,
  source_amount_display TEXT,
  provider_fee_usd TEXT,
  app_fee_usd TEXT,
  origin_tx_hash TEXT,
  destination_tx_hash TEXT,
  failure_code TEXT,
  failure_message TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (payment_request_id) REFERENCES payment_requests(id)
);

CREATE INDEX IF NOT EXISTS idx_payment_attempts_request ON payment_attempts(payment_request_id);
CREATE INDEX IF NOT EXISTS idx_payment_attempts_relay ON payment_attempts(relay_request_id);
CREATE INDEX IF NOT EXISTS idx_payment_attempts_status ON payment_attempts(status);

-- Payment events (debugging / audit trail)
CREATE TABLE IF NOT EXISTS payment_events (
  id TEXT PRIMARY KEY,
  payment_attempt_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  provider_status TEXT,
  metadata_json TEXT,
  created_at TEXT NOT NULL,
  FOREIGN KEY (payment_attempt_id) REFERENCES payment_attempts(id)
);

CREATE INDEX IF NOT EXISTS idx_payment_events_attempt ON payment_events(payment_attempt_id);
