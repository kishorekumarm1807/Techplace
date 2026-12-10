-- ============================================================
-- TechPlace – Placement Readiness System
-- MySQL Relational Database Schema
-- Compatible with MySQL 8.0+ and MySQL Workbench
-- ============================================================

CREATE DATABASE IF NOT EXISTS techplace
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE techplace;

-- 1. Users Table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    name VARCHAR(150) NOT NULL,
    email VARCHAR(200) DEFAULT '',
    college VARCHAR(200) DEFAULT '',
    course VARCHAR(150) DEFAULT '',
    department VARCHAR(150) DEFAULT '',
    study_year VARCHAR(50) DEFAULT '',
    target_role VARCHAR(100) DEFAULT 'Software Development Engineer',
    graduation_year VARCHAR(20) DEFAULT '2027',
    github_url VARCHAR(300) DEFAULT '',
    linkedin_url VARCHAR(300) DEFAULT '',
    bio TEXT,
    avatar_url MEDIUMTEXT,
    login_count INT DEFAULT 1,
    created_at BIGINT NOT NULL
) ENGINE=InnoDB;

-- 2. DSA / Coding Problems Table
CREATE TABLE IF NOT EXISTS dsa_problems (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    name VARCHAR(200) NOT NULL,
    category VARCHAR(100) NOT NULL,
    subtopic VARCHAR(150) DEFAULT '',
    difficulty VARCHAR(20) NOT NULL,
    platform VARCHAR(100) NOT NULL,
    notes TEXT,
    status VARCHAR(50) DEFAULT 'Completed',
    date_practiced VARCHAR(20) DEFAULT '',
    solved_at BIGINT NOT NULL,
    CONSTRAINT fk_dsa_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_dsa_user (user_id),
    INDEX idx_dsa_category (category)
) ENGINE=InnoDB;

-- 3. Core CS Topic Completion Progress Table
CREATE TABLE IF NOT EXISTS core_cs_progress (
    user_id VARCHAR(50) NOT NULL,
    topic_id VARCHAR(100) NOT NULL,
    completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, topic_id),
    CONSTRAINT fk_core_cs_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. Aptitude Topic Progress Table (Legacy Counter Storage)
CREATE TABLE IF NOT EXISTS aptitude_progress (
    user_id VARCHAR(50) NOT NULL,
    topic_id VARCHAR(100) NOT NULL,
    problems_solved INT NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, topic_id),
    CONSTRAINT fk_apt_progress_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. Individual Aptitude Problems Table
CREATE TABLE IF NOT EXISTS aptitude_problems (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    topic VARCHAR(100) NOT NULL,
    difficulty VARCHAR(20) NOT NULL DEFAULT 'Medium',
    platform VARCHAR(100) NOT NULL DEFAULT 'IndiaBIX',
    notes TEXT,
    date_practiced VARCHAR(20) DEFAULT '',
    status VARCHAR(50) DEFAULT 'Completed',
    created_at BIGINT NOT NULL,
    CONSTRAINT fk_apt_problem_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_apt_user (user_id),
    INDEX idx_apt_topic (topic)
) ENGINE=InnoDB;

-- 6. Quiz Questions Pool Table
CREATE TABLE IF NOT EXISTS quiz_questions (
    id VARCHAR(50) PRIMARY KEY,
    topic_id VARCHAR(100) NOT NULL,
    subject_or_type VARCHAR(50) NOT NULL,
    subject_id VARCHAR(50) DEFAULT '',
    difficulty VARCHAR(20) DEFAULT 'Medium',
    question_type VARCHAR(40) DEFAULT 'conceptual',
    question TEXT NOT NULL,
    options TEXT NOT NULL,
    correct_option_index INT NOT NULL,
    explanation TEXT,
    INDEX idx_quiz_topic (topic_id),
    INDEX idx_quiz_type (subject_or_type),
    INDEX idx_quiz_subject (subject_id),
    INDEX idx_quiz_difficulty (difficulty)
) ENGINE=InnoDB;

-- 7. Quiz Attempts & Results Table
CREATE TABLE IF NOT EXISTS quiz_attempts (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    topic_id VARCHAR(100) NOT NULL,
    topic_name VARCHAR(200) NOT NULL,
    type VARCHAR(50) NOT NULL,
    subject_id VARCHAR(50) DEFAULT '',
    difficulty VARCHAR(20) DEFAULT 'ALL',
    score INT NOT NULL,
    incorrect_count INT DEFAULT 0,
    total_questions INT NOT NULL,
    attempt_number INT NOT NULL,
    details_json MEDIUMTEXT,
    timestamp BIGINT NOT NULL,
    CONSTRAINT fk_quiz_attempt_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_attempt_user (user_id)
) ENGINE=InnoDB;

-- 8. Daily Study Activities Table
CREATE TABLE IF NOT EXISTS study_activities (
    id VARCHAR(50) PRIMARY KEY,
    user_id VARCHAR(50) NOT NULL,
    date VARCHAR(20) NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    timestamp BIGINT NOT NULL,
    CONSTRAINT fk_study_activity_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_activity_user (user_id),
    INDEX idx_activity_date (date)
) ENGINE=InnoDB;

-- 9. Optional Hard Practice Decision Preferences (Coding & Aptitude)
CREATE TABLE IF NOT EXISTS recommendation_preferences (
    user_id VARCHAR(50) NOT NULL,
    scope VARCHAR(30) NOT NULL,
    item_key VARCHAR(150) NOT NULL,
    choice VARCHAR(30) NOT NULL,
    updated_at BIGINT NOT NULL,
    PRIMARY KEY (user_id, scope, item_key),
    CONSTRAINT fk_rec_pref_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;
