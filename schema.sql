CREATE TABLE IF NOT EXISTS cards (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 serial text,
 name text,
 national text,
 faculty text,
 student text,
 phone text,
 delivered_by text,
 delivered_at timestamptz
);
CREATE INDEX IF NOT EXISTS cards_national ON cards(national);
CREATE INDEX IF NOT EXISTS cards_serial ON cards(serial);
CREATE INDEX IF NOT EXISTS cards_student ON cards(student);
CREATE TABLE IF NOT EXISTS users (
 username text PRIMARY KEY,
 salt text NOT NULL,
 hash text NOT NULL
);
