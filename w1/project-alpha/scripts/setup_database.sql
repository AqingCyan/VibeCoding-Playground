-- Database setup script for Project Alpha
-- Run this script as PostgreSQL superuser (postgres)

-- Create database
CREATE DATABASE project_alpha;

-- Create user
CREATE USER ticketuser WITH PASSWORD 'ticketpass';

-- Grant privileges
GRANT ALL PRIVILEGES ON DATABASE project_alpha TO ticketuser;

-- Connect to the database
\c project_alpha

-- Grant schema privileges
GRANT ALL ON SCHEMA public TO ticketuser;
