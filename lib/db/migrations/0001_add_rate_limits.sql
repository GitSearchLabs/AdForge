CREATE TABLE IF NOT EXISTS generation_usage (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_generation_usage_user_id ON generation_usage(user_id);
CREATE INDEX IF NOT EXISTS idx_generation_usage_created_at ON generation_usage(created_at);
