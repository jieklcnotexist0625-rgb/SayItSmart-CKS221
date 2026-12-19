-- SayIt Smart — relational schema (M5 / M3 / M4). Owner: Lim Chin Jiek.
-- Five tables: users, children, packs, cards, attempts.
-- Re-runnable: drops and recreates everything. Applied by `npm run db:seed`.

DROP TABLE IF EXISTS attempts CASCADE;
DROP TABLE IF EXISTS cards CASCADE;
DROP TABLE IF EXISTS packs CASCADE;
DROP TABLE IF EXISTS children CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Staff, parents, administrators and one login row per child (children sign in with a picture PIN).
CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('child', 'teacher', 'parent', 'admin')),
  display_name  TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- A child profile. `parent_user_id` is the parent–child link the parent summary joins through.
CREATE TABLE children (
  id             SERIAL PRIMARY KEY,
  user_id        INTEGER UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  parent_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  display_name   TEXT NOT NULL,
  avatar         TEXT NOT NULL,
  pin_hash       TEXT NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE packs (
  id         SERIAL PRIMARY KEY,
  slug       TEXT NOT NULL UNIQUE,
  title      TEXT NOT NULL,
  subtitle   TEXT NOT NULL,
  emoji      TEXT NOT NULL,
  accent     TEXT NOT NULL DEFAULT 'mint',
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- One card. `activity_type` is the contract the client activity registry switches on;
-- `meta` carries type-specific data (e.g. the three choices for a matching card).
CREATE TABLE cards (
  id            SERIAL PRIMARY KEY,
  pack_id       INTEGER NOT NULL REFERENCES packs(id) ON DELETE CASCADE,
  word          TEXT NOT NULL,
  image         TEXT NOT NULL,
  audio_file    TEXT NOT NULL,
  activity_type TEXT NOT NULL DEFAULT 'flashcard',
  sort_order    INTEGER NOT NULL DEFAULT 0,
  meta          JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX cards_pack_idx ON cards(pack_id, sort_order);

-- Append-only attempt log. `client_attempt_id` is the idempotency key generated on the tablet.
CREATE TABLE attempts (
  id                BIGSERIAL PRIMARY KEY,
  client_attempt_id TEXT NOT NULL UNIQUE,
  child_id          INTEGER NOT NULL REFERENCES children(id),
  card_id           INTEGER NOT NULL REFERENCES cards(id),
  pack_id           INTEGER NOT NULL REFERENCES packs(id),
  activity_type     TEXT NOT NULL,
  correct           BOOLEAN NOT NULL DEFAULT TRUE,
  latency_ms        INTEGER,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX attempts_child_time_idx ON attempts(child_id, created_at DESC);
CREATE INDEX attempts_pack_idx ON attempts(pack_id);

-- Append-only guard: an attempt can be inserted but never changed or deleted.
CREATE OR REPLACE FUNCTION attempts_append_only() RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'attempts is append-only: % is not allowed', TG_OP;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER attempts_no_update_delete
  BEFORE UPDATE OR DELETE ON attempts
  FOR EACH ROW EXECUTE FUNCTION attempts_append_only();
