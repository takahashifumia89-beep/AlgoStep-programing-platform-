CREATE TABLE course_progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('lesson', 'practice', 'assessment')),
  value TEXT NOT NULL,
  PRIMARY KEY (user_id, kind, value)
);

CREATE UNIQUE INDEX course_latest_assessment
ON course_progress (user_id) WHERE kind = 'assessment';
