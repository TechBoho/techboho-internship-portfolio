CREATE TABLE IF NOT EXISTS daily_activities (
    id BIGSERIAL PRIMARY KEY,
    activity_date DATE NOT NULL,
    title VARCHAR(200) NOT NULL,
    category VARCHAR(100) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'Completed',
    hours_worked NUMERIC(4,2) NOT NULL DEFAULT 0,
    description TEXT NOT NULL,
    challenges TEXT,
    solutions TEXT,
    evidence TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_hours_worked
        CHECK (hours_worked >= 0 AND hours_worked <= 24),

    CONSTRAINT valid_activity_status
        CHECK (status IN ('Planned', 'In Progress', 'Completed'))
);

CREATE INDEX IF NOT EXISTS idx_daily_activities_date
ON daily_activities (activity_date DESC);