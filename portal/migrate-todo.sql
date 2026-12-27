-- Admin to-do list: the admin's own items. Built-in items are counted live; marks for those live in settings.
CREATE TABLE IF NOT EXISTS admin_todos (id INTEGER PRIMARY KEY, text TEXT NOT NULL, created_by TEXT, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, done_at TEXT, canceled_at TEXT);
