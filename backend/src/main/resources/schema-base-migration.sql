-- Core auth & task tables (must run before schema-events-migration.sql)

CREATE TABLE IF NOT EXISTS roles (
  role BIGINT PRIMARY KEY,
  rolename VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS menus (
  mid BIGINT PRIMARY KEY,
  icon VARCHAR(255),
  menu VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS rolesmapping (
  mid BIGINT NOT NULL,
  role BIGINT NOT NULL,
  PRIMARY KEY (mid, role)
);

CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  fullname VARCHAR(255),
  phone VARCHAR(255),
  email VARCHAR(255) UNIQUE,
  password VARCHAR(255),
  role INTEGER NOT NULL DEFAULT 1,
  status INTEGER NOT NULL DEFAULT 1
);

ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar VARCHAR(500);
ALTER TABLE users ADD COLUMN IF NOT EXISTS verification_token VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_token_expiry TIMESTAMP;

CREATE TABLE IF NOT EXISTS tasks (
  id BIGSERIAL PRIMARY KEY,
  task VARCHAR(255),
  task_desc VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS assigned_task (
  id BIGSERIAL PRIMARY KEY,
  assigned_by_id BIGINT,
  assigned_by_name VARCHAR(255),
  user_id BIGINT,
  user_name VARCHAR(255),
  template_id BIGINT,
  task VARCHAR(255),
  task_description VARCHAR(255),
  task_date DATE,
  status VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS user_interests (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT,
  interest VARCHAR(255)
);
