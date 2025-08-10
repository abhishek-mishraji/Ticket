-- User Table---------------------------------------
CREATE EXTENSION IF NOT EXISTS "pgcrypto";  -- Needed for gen_random_uuid()

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  mobile_number VARCHAR(15) UNIQUE,
  is_verified BOOLEAN DEFAULT FALSE,
  is_admin BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- end user table--------------------------------------------

-- Train Tickets Table---------------------------------------
CREATE TABLE train_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  train_number VARCHAR(10) NOT NULL,
  train_name VARCHAR(100) NOT NULL,
  origin VARCHAR(100) NOT NULL,
  destination VARCHAR(100) NOT NULL,
  boarding_time TIME NOT NULL,
  journey_date DATE NOT NULL,
  seat_number VARCHAR(10),
  coach_type VARCHAR(50),
  ticket_class VARCHAR(50),
  pnr_number VARCHAR(20),
  price DECIMAL(10,2) NOT NULL,
  is_booked BOOLEAN DEFAULT FALSE,
  booked_by UUID REFERENCES users(id),
  note TEXT,
  contact_public BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT journey_date_check CHECK (journey_date >= CURRENT_DATE)
);
-- end train tickets table--------------------------------------------