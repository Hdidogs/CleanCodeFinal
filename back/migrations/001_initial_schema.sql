CREATE TABLE cards (
  id UUID PRIMARY KEY,
  module VARCHAR NOT NULL,
  metric VARCHAR NOT NULL,
  threshold DOUBLE PRECISION NOT NULL,
  level VARCHAR NOT NULL,
  last_review_date DATE NULL,
  tags JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE review_sessions (
  id UUID PRIMARY KEY,
  session_date DATE UNIQUE NOT NULL
);

CREATE TABLE review_session_cards (
  session_id UUID NOT NULL REFERENCES review_sessions (id) ON DELETE CASCADE,
  card_id UUID NOT NULL REFERENCES cards (id) ON DELETE CASCADE,
  reviewed BOOLEAN NOT NULL DEFAULT FALSE,
  PRIMARY KEY (session_id, card_id)
);
