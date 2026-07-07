-- V002__create_schema.sql
-- Schema completo GrindFuel

-- Users
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY,
    google_sub VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    last_login TIMESTAMP
);

-- User Profiles
CREATE TABLE IF NOT EXISTS user_profiles (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    age INT,
    height_cm DECIMAL(5,1),
    weight_kg DECIMAL(5,1),
    sex VARCHAR(10) CHECK (sex IN ('male', 'female')),
    activity_level VARCHAR(20) CHECK (activity_level IN ('sedentary','light','moderate','active','very_active')),
    goal VARCHAR(20) CHECK (goal IN ('cut','bulk','maintain')),
    target_kcal INT,
    target_protein_g INT,
    target_carbs_g INT,
    target_fat_g INT,
    target_water_ml INT,
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);

-- Foods
CREATE TABLE IF NOT EXISTS foods (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    barcode VARCHAR(50),
    kcal_100g DECIMAL(6,1) NOT NULL,
    protein_100g DECIMAL(5,1) NOT NULL,
    carbs_100g DECIMAL(5,1) NOT NULL,
    fat_100g DECIMAL(5,1) NOT NULL,
    fiber_100g DECIMAL(5,1),
    source VARCHAR(50) NOT NULL CHECK (source IN ('usda','openfoodfacts','user','ai')),
    external_id VARCHAR(255),
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_foods_name ON foods USING gin (to_tsvector('simple', name));
CREATE INDEX IF NOT EXISTS idx_foods_barcode ON foods(barcode) WHERE barcode IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_foods_source ON foods(source);

-- Meal Logs
CREATE TABLE IF NOT EXISTS meal_logs (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    meal_type VARCHAR(20) NOT NULL CHECK (meal_type IN ('breakfast','lunch','dinner','snack')),
    food_id UUID NOT NULL REFERENCES foods(id),
    grams DECIMAL(6,1) NOT NULL,
    kcal DECIMAL(6,1) NOT NULL,
    protein_g DECIMAL(5,1) NOT NULL,
    carbs_g DECIMAL(5,1) NOT NULL,
    fat_g DECIMAL(5,1) NOT NULL,
    raw_input TEXT,
    ai_parsed BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_meal_logs_user_date ON meal_logs(user_id, date);

-- Pantry
CREATE TABLE IF NOT EXISTS pantry (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    food_id UUID NOT NULL REFERENCES foods(id),
    quantity DECIMAL(8,2),
    package_weight_g DECIMAL(7,1),
    is_infinite BOOLEAN NOT NULL DEFAULT false,
    low_threshold DECIMAL(5,1),
    UNIQUE(user_id, food_id)
);

-- User Preferences
CREATE TABLE IF NOT EXISTS user_preferences (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    preference_text TEXT NOT NULL,
    category VARCHAR(50) NOT NULL CHECK (category IN ('dislike','intolerance','preference','combination')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_preferences_user ON user_preferences(user_id);

-- Weight History
CREATE TABLE IF NOT EXISTS weight_history (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    weight_kg DECIMAL(5,1) NOT NULL,
    UNIQUE(user_id, date)
);

CREATE INDEX IF NOT EXISTS idx_weight_history_user_date ON weight_history(user_id, date);

-- Refresh Tokens
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    revoked BOOLEAN NOT NULL DEFAULT false
);

CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user ON refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_hash ON refresh_tokens(token_hash) WHERE revoked = false;
