CREATE TABLE registrations (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 100),
  email TEXT NOT NULL CHECK (length(email) BETWEEN 3 AND 254),
  offered TEXT NOT NULL CHECK (offered IN ('anh', 'phap', 'trung', 'duc', 'nhat', 'han')),
  target TEXT NOT NULL CHECK (target IN ('anh', 'phap', 'trung', 'duc', 'nhat', 'han')),
  activity TEXT NOT NULL CHECK (activity IN ('tandem', 'ai', 'both')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CHECK (offered <> target),
  UNIQUE (email, activity)
);
