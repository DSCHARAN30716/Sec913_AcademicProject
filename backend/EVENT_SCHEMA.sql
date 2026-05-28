-- Event Management Module - Database Schema
-- Run this script to set up the event management tables

-- 1. EVENT CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS event_categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(255),
    color VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. EVENTS TABLE (Enhanced) - Drop old table if it exists with wrong schema
DROP TABLE IF EXISTS events;

-- Create EVENTS table with correct schema
CREATE TABLE IF NOT EXISTS events (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_date_time DATETIME NOT NULL,
    end_date_time DATETIME NOT NULL,
    venue VARCHAR(255),
    category_id BIGINT,
    max_participants INT DEFAULT 0,
    current_participants INT DEFAULT 0,
    banner_image_path VARCHAR(500),
    status VARCHAR(50) DEFAULT 'UPCOMING',
    visibility VARCHAR(50) DEFAULT 'PUBLIC',
    event_type VARCHAR(50) DEFAULT 'OFFLINE',
    recurrence_type VARCHAR(50) DEFAULT 'NONE',
    recurrence_interval INT,
    recurrence_end_date DATETIME,
    organizer_id BIGINT NOT NULL,
    agenda TEXT,
    interests VARCHAR(500),
    tags VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_organizer_id (organizer_id),
    KEY idx_category_id (category_id),
    KEY idx_status (status),
    KEY idx_start_date_time (start_date_time),
    FOREIGN KEY (category_id) REFERENCES event_categories(id) ON DELETE SET NULL,
    FOREIGN KEY (organizer_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. EVENT IMAGES TABLE
CREATE TABLE IF NOT EXISTS event_images (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id BIGINT NOT NULL,
    image_path VARCHAR(500) NOT NULL,
    image_type VARCHAR(50) NOT NULL DEFAULT 'GALLERY',
    image_url VARCHAR(500) NOT NULL,
    file_size BIGINT,
    mime_type VARCHAR(50),
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    uploaded_by BIGINT,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_event_id (event_id),
    INDEX idx_image_type (image_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. EVENT ATTENDEES TABLE
CREATE TABLE IF NOT EXISTS event_attendees (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    attendance_status VARCHAR(50) DEFAULT 'REGISTERED',
    registered_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    checked_in_at TIMESTAMP NULL,
    cancelled_at TIMESTAMP NULL,
    cancel_reason VARCHAR(255),
    notes TEXT,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_event_user (event_id, user_id),
    INDEX idx_event_id (event_id),
    INDEX idx_user_id (user_id),
    INDEX idx_attendance_status (attendance_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Insert Default Categories
INSERT INTO event_categories (name, description, icon, color) VALUES
('Technology', 'Tech conferences, webinars, and hackathons', '💻', '#3B82F6'),
('Business', 'Business networking, conferences, and workshops', '💼', '#10B981'),
('Sports', 'Sports events, competitions, and tournaments', '⚽', '#EF4444'),
('Education', 'Educational seminars, workshops, and training', '📚', '#8B5CF6'),
('Music', 'Concerts, music festivals, and performances', '🎵', '#EC4899'),
('Art', 'Art exhibitions, galleries, and shows', '🎨', '#F59E0B'),
('Food', 'Food festivals, cooking classes, and tastings', '🍽️', '#F97316'),
('Health', 'Fitness, wellness, and health seminars', '❤️', '#06B6D4'),
('Social', 'Social gatherings, meetups, and parties', '🎉', '#6366F1'),
('Other', 'Other events and activities', '📌', '#6B7280')
ON DUPLICATE KEY UPDATE name=name;

-- 6. Create Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_events_status_type ON events(status, event_type);
CREATE INDEX IF NOT EXISTS idx_events_visibility ON events(visibility);
CREATE INDEX IF NOT EXISTS idx_events_date_range ON events(start_date_time, end_date_time);
CREATE INDEX IF NOT EXISTS idx_attendees_status ON event_attendees(attendance_status);

-- 7. Create Views for Common Queries
CREATE OR REPLACE VIEW upcoming_events AS
SELECT e.*, c.name as category_name, u.fullname as organizer_name
FROM events e
LEFT JOIN event_categories c ON e.category_id = c.id
LEFT JOIN users u ON e.organizer_id = u.id
WHERE e.status = 'UPCOMING' AND e.visibility = 'PUBLIC'
ORDER BY e.start_date_time ASC;

CREATE OR REPLACE VIEW event_statistics AS
SELECT 
    e.id,
    e.title,
    COUNT(DISTINCT ea.id) as total_attendees,
    SUM(CASE WHEN ea.attendance_status = 'ATTENDED' THEN 1 ELSE 0 END) as attended_count,
    SUM(CASE WHEN ea.attendance_status = 'REGISTERED' THEN 1 ELSE 0 END) as registered_count,
    SUM(CASE WHEN ea.attendance_status = 'CANCELLED' THEN 1 ELSE 0 END) as cancelled_count,
    e.max_participants,
    ROUND((COUNT(DISTINCT ea.id) * 100.0 / e.max_participants), 2) as occupancy_percentage
FROM events e
LEFT JOIN event_attendees ea ON e.id = ea.event_id
GROUP BY e.id, e.title, e.max_participants;

-- 8. Grant Permissions (if using specific user)
-- GRANT SELECT, INSERT, UPDATE, DELETE ON event_calendar.event_categories TO 'app_user'@'localhost';
-- GRANT SELECT, INSERT, UPDATE, DELETE ON event_calendar.events TO 'app_user'@'localhost';
-- GRANT SELECT, INSERT, UPDATE, DELETE ON event_calendar.event_images TO 'app_user'@'localhost';
-- GRANT SELECT, INSERT, UPDATE, DELETE ON event_calendar.event_attendees TO 'app_user'@'localhost';

-- Verification Queries
-- Check table creation
SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE();

-- Check event categories
SELECT COUNT(*) as category_count FROM event_categories;

-- Check for any migration errors
SHOW ERRORS;
