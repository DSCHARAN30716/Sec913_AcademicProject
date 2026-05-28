-- PostgreSQL: align event module tables with JPA entities (idempotent)
-- Plain statements only (no DO $$ blocks — Spring splits on ';')

CREATE TABLE IF NOT EXISTS event_categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(255),
  color VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS events (
  id BIGSERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  start_date_time TIMESTAMP,
  end_date_time TIMESTAMP,
  datetime TIMESTAMP,
  venue VARCHAR(255),
  location VARCHAR(255),
  category_id BIGINT,
  max_participants INTEGER,
  current_participants INTEGER DEFAULT 0,
  banner_image_path VARCHAR(500),
  status VARCHAR(50) DEFAULT 'UPCOMING',
  visibility VARCHAR(50) DEFAULT 'PUBLIC',
  event_type VARCHAR(50) DEFAULT 'OFFLINE',
  recurrence_type VARCHAR(50) DEFAULT 'NONE',
  recurrence_interval INTEGER,
  recurrence_end_date TIMESTAMP,
  organizer_id BIGINT,
  interests VARCHAR(500),
  agenda TEXT,
  tags VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE events ADD COLUMN IF NOT EXISTS start_date_time TIMESTAMP;
ALTER TABLE events ADD COLUMN IF NOT EXISTS end_date_time TIMESTAMP;
ALTER TABLE events ADD COLUMN IF NOT EXISTS datetime TIMESTAMP;
ALTER TABLE events ADD COLUMN IF NOT EXISTS venue VARCHAR(255);
ALTER TABLE events ADD COLUMN IF NOT EXISTS location VARCHAR(255);
ALTER TABLE events ADD COLUMN IF NOT EXISTS category_id BIGINT;
ALTER TABLE events ADD COLUMN IF NOT EXISTS max_participants INTEGER;
ALTER TABLE events ADD COLUMN IF NOT EXISTS current_participants INTEGER DEFAULT 0;
ALTER TABLE events ADD COLUMN IF NOT EXISTS banner_image_path VARCHAR(500);
ALTER TABLE events ADD COLUMN IF NOT EXISTS status VARCHAR(50);
ALTER TABLE events ADD COLUMN IF NOT EXISTS visibility VARCHAR(50);
ALTER TABLE events ADD COLUMN IF NOT EXISTS event_type VARCHAR(50);
ALTER TABLE events ADD COLUMN IF NOT EXISTS recurrence_type VARCHAR(50);
ALTER TABLE events ADD COLUMN IF NOT EXISTS recurrence_interval INTEGER;
ALTER TABLE events ADD COLUMN IF NOT EXISTS recurrence_end_date TIMESTAMP;
ALTER TABLE events ADD COLUMN IF NOT EXISTS organizer_id BIGINT;
ALTER TABLE events ADD COLUMN IF NOT EXISTS interests VARCHAR(500);
ALTER TABLE events ADD COLUMN IF NOT EXISTS agenda TEXT;
ALTER TABLE events ADD COLUMN IF NOT EXISTS tags VARCHAR(500);
ALTER TABLE events ADD COLUMN IF NOT EXISTS created_at TIMESTAMP;
ALTER TABLE events ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP;

UPDATE events SET start_date_time = COALESCE(start_date_time, datetime) WHERE start_date_time IS NULL AND datetime IS NOT NULL;
UPDATE events SET end_date_time = COALESCE(end_date_time, datetime) WHERE end_date_time IS NULL AND datetime IS NOT NULL;
UPDATE events SET start_date_time = COALESCE(start_date_time, CURRENT_TIMESTAMP) WHERE start_date_time IS NULL;
UPDATE events SET end_date_time = COALESCE(end_date_time, start_date_time, CURRENT_TIMESTAMP) WHERE end_date_time IS NULL;
UPDATE events SET venue = COALESCE(venue, location, 'TBD') WHERE venue IS NULL;
UPDATE events SET title = COALESCE(NULLIF(TRIM(title), ''), 'Untitled Event') WHERE title IS NULL OR TRIM(title) = '';
UPDATE events SET organizer_id = COALESCE(organizer_id, (SELECT MIN(id) FROM users), 1) WHERE organizer_id IS NULL;
UPDATE events SET status = COALESCE(status, 'UPCOMING') WHERE status IS NULL;
UPDATE events SET visibility = COALESCE(visibility, 'PUBLIC') WHERE visibility IS NULL;
UPDATE events SET event_type = COALESCE(event_type, 'OFFLINE') WHERE event_type IS NULL;
UPDATE events SET recurrence_type = COALESCE(recurrence_type, 'NONE') WHERE recurrence_type IS NULL;
UPDATE events SET max_participants = COALESCE(max_participants, 0) WHERE max_participants IS NULL;
UPDATE events SET current_participants = COALESCE(current_participants, 0) WHERE current_participants IS NULL;
UPDATE events SET created_at = COALESCE(created_at, CURRENT_TIMESTAMP) WHERE created_at IS NULL;
UPDATE events SET updated_at = COALESCE(updated_at, CURRENT_TIMESTAMP) WHERE updated_at IS NULL;
UPDATE events SET datetime = COALESCE(datetime, start_date_time) WHERE datetime IS NULL AND start_date_time IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_events_start_date_time ON events(start_date_time);
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_events_organizer_id ON events(organizer_id);

CREATE TABLE IF NOT EXISTS event_images (
  id BIGSERIAL PRIMARY KEY,
  event_id BIGINT NOT NULL,
  image_path VARCHAR(500) NOT NULL,
  image_type VARCHAR(50) NOT NULL DEFAULT 'GALLERY',
  image_url VARCHAR(500) NOT NULL,
  file_size BIGINT,
  mime_type VARCHAR(50),
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  uploaded_by BIGINT
);

ALTER TABLE event_images ADD COLUMN IF NOT EXISTS event_id BIGINT;
ALTER TABLE event_images ADD COLUMN IF NOT EXISTS image_path VARCHAR(500);
ALTER TABLE event_images ADD COLUMN IF NOT EXISTS image_type VARCHAR(50);
ALTER TABLE event_images ADD COLUMN IF NOT EXISTS image_url VARCHAR(500);
ALTER TABLE event_images ADD COLUMN IF NOT EXISTS file_size BIGINT;
ALTER TABLE event_images ADD COLUMN IF NOT EXISTS mime_type VARCHAR(50);
ALTER TABLE event_images ADD COLUMN IF NOT EXISTS uploaded_at TIMESTAMP;
ALTER TABLE event_images ADD COLUMN IF NOT EXISTS uploaded_by BIGINT;

CREATE TABLE IF NOT EXISTS event_attendees (
  id BIGSERIAL PRIMARY KEY,
  event_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  attendance_status VARCHAR(50) NOT NULL DEFAULT 'REGISTERED',
  registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  checked_in_at TIMESTAMP,
  cancelled_at TIMESTAMP,
  cancel_reason VARCHAR(255),
  notes TEXT,
  UNIQUE (event_id, user_id)
);

ALTER TABLE event_attendees ADD COLUMN IF NOT EXISTS event_id BIGINT;
ALTER TABLE event_attendees ADD COLUMN IF NOT EXISTS user_id BIGINT;
ALTER TABLE event_attendees ADD COLUMN IF NOT EXISTS attendance_status VARCHAR(50);
ALTER TABLE event_attendees ADD COLUMN IF NOT EXISTS registered_at TIMESTAMP;
ALTER TABLE event_attendees ADD COLUMN IF NOT EXISTS checked_in_at TIMESTAMP;
ALTER TABLE event_attendees ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMP;
ALTER TABLE event_attendees ADD COLUMN IF NOT EXISTS cancel_reason VARCHAR(255);
ALTER TABLE event_attendees ADD COLUMN IF NOT EXISTS notes TEXT;

CREATE INDEX IF NOT EXISTS idx_event_images_event_id ON event_images(event_id);
CREATE INDEX IF NOT EXISTS idx_event_attendees_event_id ON event_attendees(event_id);
CREATE INDEX IF NOT EXISTS idx_event_attendees_user_id ON event_attendees(user_id);

CREATE TABLE IF NOT EXISTS registrations (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT,
  event_id BIGINT,
  registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE registrations ADD COLUMN IF NOT EXISTS user_id BIGINT;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS event_id BIGINT;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS registered_at TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_registrations_user_id ON registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_registrations_event_id ON registrations(event_id);
