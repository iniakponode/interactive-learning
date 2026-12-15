CREATE TABLE public_visits (
  day TEXT NOT NULL,
  course_id TEXT NOT NULL,
  page TEXT NOT NULL,
  views INTEGER NOT NULL,
  PRIMARY KEY (day, course_id, page)
) WITHOUT ROWID;
