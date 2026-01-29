-- Migration: Initial Core Tables for VitaFlow Monitor
-- Creates all core tables for patient health monitoring
-- Note: Uses IF NOT EXISTS to handle cases where tables may already exist

-- ============================================
-- 1. PATIENTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name VARCHAR(255) NOT NULL,
  date_of_birth DATE NOT NULL,
  sex TEXT CHECK (sex IN ('male', 'female', 'other')) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Users can view own patients" ON patients
    FOR SELECT USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "Users can insert own patients" ON patients
    FOR INSERT WITH CHECK (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "Users can update own patients" ON patients
    FOR UPDATE USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "Users can delete own patients" ON patients
    FOR DELETE USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ============================================
-- 2. PATIENT SETTINGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS patient_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL UNIQUE,
  max_fluid_ml INTEGER DEFAULT 1500,
  max_sodium_mg INTEGER DEFAULT 2000,
  max_protein_g INTEGER DEFAULT 60,
  max_fat_g INTEGER DEFAULT 50,
  target_dry_weight_kg DECIMAL(5,2) DEFAULT 70.0,
  day_start_hour INTEGER DEFAULT 6 CHECK (day_start_hour >= 0 AND day_start_hour <= 23),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE patient_settings ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Users can manage own patient settings" ON patient_settings
    FOR ALL USING (
      patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ============================================
-- 3. INTAKE LOGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS intake_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  item_name VARCHAR(255) NOT NULL,
  fluid_ml INTEGER DEFAULT 0 CHECK (fluid_ml >= 0),
  sodium_mg INTEGER DEFAULT 0 CHECK (sodium_mg >= 0),
  protein_g DECIMAL(5,2) DEFAULT 0 CHECK (protein_g >= 0),
  fat_g DECIMAL(5,2) DEFAULT 0 CHECK (fat_g >= 0),
  calories INTEGER DEFAULT 0 CHECK (calories >= 0),
  ai_estimated BOOLEAN DEFAULT FALSE,
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE intake_logs ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Users can manage own intake logs" ON intake_logs
    FOR ALL USING (
      patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

CREATE INDEX IF NOT EXISTS idx_intake_logs_patient_logged ON intake_logs(patient_id, logged_at DESC);

-- ============================================
-- 4. OUTPUT LOGS TABLE
-- ============================================
DO $$ BEGIN
  CREATE TYPE output_type AS ENUM ('urine', 'bowel', 'emesis', 'sweat', 'other');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS output_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  output_type output_type DEFAULT 'urine',
  volume_ml INTEGER NOT NULL CHECK (volume_ml >= 0),
  notes TEXT,
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE output_logs ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Users can manage own output logs" ON output_logs
    FOR ALL USING (
      patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

CREATE INDEX IF NOT EXISTS idx_output_logs_patient_logged ON output_logs(patient_id, logged_at DESC);

-- ============================================
-- 5. VITALS LOGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS vitals_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  weight_kg DECIMAL(5,2) CHECK (weight_kg IS NULL OR weight_kg > 0),
  blood_pressure_systolic INTEGER CHECK (blood_pressure_systolic IS NULL OR blood_pressure_systolic > 0),
  blood_pressure_diastolic INTEGER CHECK (blood_pressure_diastolic IS NULL OR blood_pressure_diastolic > 0),
  heart_rate INTEGER CHECK (heart_rate IS NULL OR heart_rate > 0),
  o2_saturation DECIMAL(4,1) CHECK (o2_saturation IS NULL OR (o2_saturation >= 0 AND o2_saturation <= 100)),
  left_calf_cm DECIMAL(5,2) CHECK (left_calf_cm IS NULL OR left_calf_cm > 0),
  right_calf_cm DECIMAL(5,2) CHECK (right_calf_cm IS NULL OR right_calf_cm > 0),
  left_thigh_cm DECIMAL(5,2) CHECK (left_thigh_cm IS NULL OR left_thigh_cm > 0),
  right_thigh_cm DECIMAL(5,2) CHECK (right_thigh_cm IS NULL OR right_thigh_cm > 0),
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE vitals_logs ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Users can manage own vitals logs" ON vitals_logs
    FOR ALL USING (
      patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

CREATE INDEX IF NOT EXISTS idx_vitals_logs_patient_logged ON vitals_logs(patient_id, logged_at DESC);

-- ============================================
-- 6. MEDICATION LOGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS medication_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  medication_name VARCHAR(255) NOT NULL,
  dosage VARCHAR(100),
  notes TEXT,
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE medication_logs ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Users can manage own medication logs" ON medication_logs
    FOR ALL USING (
      patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

CREATE INDEX IF NOT EXISTS idx_medication_logs_patient_logged ON medication_logs(patient_id, logged_at DESC);

-- ============================================
-- 7. SLEEP LOGS TABLE
-- ============================================
DO $$ BEGIN
  CREATE TYPE sleep_quality AS ENUM ('poor', 'fair', 'good', 'excellent');
EXCEPTION WHEN duplicate_object THEN null;
END $$;

CREATE TABLE IF NOT EXISTS sleep_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  duration_hours DECIMAL(4,2) NOT NULL CHECK (duration_hours >= 0 AND duration_hours <= 24),
  quality sleep_quality,
  notes TEXT,
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE sleep_logs ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Users can manage own sleep logs" ON sleep_logs
    FOR ALL USING (
      patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

CREATE INDEX IF NOT EXISTS idx_sleep_logs_patient_logged ON sleep_logs(patient_id, logged_at DESC);

-- ============================================
-- 8. AI CONVERSATIONS TABLE (for Buddy AI)
-- ============================================
CREATE TABLE IF NOT EXISTS ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  title VARCHAR(255) DEFAULT 'New Conversation',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ai_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES ai_conversations(id) ON DELETE CASCADE NOT NULL,
  role TEXT CHECK (role IN ('user', 'assistant')) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_messages ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Users can manage own conversations" ON ai_conversations
    FOR ALL USING (
      patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "Users can manage messages in own conversations" ON ai_messages
    FOR ALL USING (
      conversation_id IN (
        SELECT id FROM ai_conversations WHERE patient_id IN (
          SELECT id FROM patients WHERE user_id = auth.uid()
        )
      )
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- ============================================
-- 9. DAILY TASKS TABLES
-- ============================================
CREATE TABLE IF NOT EXISTS daily_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  task_text VARCHAR(255) NOT NULL,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS daily_task_completions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id UUID REFERENCES daily_tasks(id) ON DELETE CASCADE NOT NULL,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  completed_date DATE NOT NULL,
  completed_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(task_id, completed_date)
);

ALTER TABLE daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_task_completions ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  CREATE POLICY "Users can view own daily tasks" ON daily_tasks
    FOR SELECT USING (
      patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "Users can insert own daily tasks" ON daily_tasks
    FOR INSERT WITH CHECK (
      patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "Users can update own daily tasks" ON daily_tasks
    FOR UPDATE USING (
      patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "Users can delete own daily tasks" ON daily_tasks
    FOR DELETE USING (
      patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "Users can view own task completions" ON daily_task_completions
    FOR SELECT USING (
      patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "Users can insert own task completions" ON daily_task_completions
    FOR INSERT WITH CHECK (
      patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
  CREATE POLICY "Users can delete own task completions" ON daily_task_completions
    FOR DELETE USING (
      patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

CREATE INDEX IF NOT EXISTS idx_daily_tasks_patient ON daily_tasks(patient_id);
CREATE INDEX IF NOT EXISTS idx_daily_task_completions_date ON daily_task_completions(patient_id, completed_date);
CREATE INDEX IF NOT EXISTS idx_daily_task_completions_task ON daily_task_completions(task_id);

-- ============================================
-- 10. DASHBOARD SUMMARY FUNCTION
-- ============================================
CREATE OR REPLACE FUNCTION get_dashboard_summary(
  p_patient_id UUID,
  p_start_time TIMESTAMPTZ,
  p_end_time TIMESTAMPTZ
)
RETURNS JSON AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'net_fluid_ml', COALESCE(
      (SELECT SUM(fluid_ml) FROM intake_logs
       WHERE patient_id = p_patient_id
       AND logged_at BETWEEN p_start_time AND p_end_time), 0
    ) - COALESCE(
      (SELECT SUM(volume_ml) FROM output_logs
       WHERE patient_id = p_patient_id
       AND logged_at BETWEEN p_start_time AND p_end_time), 0
    ),
    'intake_ml', COALESCE(
      (SELECT SUM(fluid_ml) FROM intake_logs
       WHERE patient_id = p_patient_id
       AND logged_at BETWEEN p_start_time AND p_end_time), 0
    ),
    'output_ml', COALESCE(
      (SELECT SUM(volume_ml) FROM output_logs
       WHERE patient_id = p_patient_id
       AND logged_at BETWEEN p_start_time AND p_end_time), 0
    ),
    'sodium_mg', COALESCE(
      (SELECT SUM(sodium_mg) FROM intake_logs
       WHERE patient_id = p_patient_id
       AND logged_at BETWEEN p_start_time AND p_end_time), 0
    ),
    'protein_g', COALESCE(
      (SELECT SUM(protein_g) FROM intake_logs
       WHERE patient_id = p_patient_id
       AND logged_at BETWEEN p_start_time AND p_end_time), 0
    ),
    'fat_g', COALESCE(
      (SELECT SUM(fat_g) FROM intake_logs
       WHERE patient_id = p_patient_id
       AND logged_at BETWEEN p_start_time AND p_end_time), 0
    ),
    'calories', COALESCE(
      (SELECT SUM(calories) FROM intake_logs
       WHERE patient_id = p_patient_id
       AND logged_at BETWEEN p_start_time AND p_end_time), 0
    )
  ) INTO result;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 11. TRENDS DATA FUNCTION
-- ============================================
CREATE OR REPLACE FUNCTION get_trends_data(
  p_patient_id UUID,
  p_days INTEGER
)
RETURNS JSON AS $$
DECLARE
  result JSON;
  start_date TIMESTAMPTZ;
BEGIN
  start_date := NOW() - (p_days || ' days')::INTERVAL;

  SELECT json_build_object(
    'vitals', (
      SELECT json_agg(row_to_json(v))
      FROM (
        SELECT id, weight_kg, blood_pressure_systolic, blood_pressure_diastolic,
               heart_rate, o2_saturation, left_calf_cm, right_calf_cm,
               left_thigh_cm, right_thigh_cm, logged_at
        FROM vitals_logs
        WHERE patient_id = p_patient_id AND logged_at >= start_date
        ORDER BY logged_at ASC
      ) v
    ),
    'daily_intake', (
      SELECT json_agg(row_to_json(d))
      FROM (
        SELECT DATE(logged_at) as date,
               SUM(fluid_ml) as fluid_ml,
               SUM(sodium_mg) as sodium_mg,
               SUM(protein_g) as protein_g,
               SUM(fat_g) as fat_g,
               SUM(calories) as calories
        FROM intake_logs
        WHERE patient_id = p_patient_id AND logged_at >= start_date
        GROUP BY DATE(logged_at)
        ORDER BY DATE(logged_at) ASC
      ) d
    ),
    'daily_output', (
      SELECT json_agg(row_to_json(o))
      FROM (
        SELECT DATE(logged_at) as date,
               SUM(volume_ml) as volume_ml
        FROM output_logs
        WHERE patient_id = p_patient_id AND logged_at >= start_date
        GROUP BY DATE(logged_at)
        ORDER BY DATE(logged_at) ASC
      ) o
    ),
    'sleep', (
      SELECT json_agg(row_to_json(s))
      FROM (
        SELECT id, duration_hours, quality, logged_at
        FROM sleep_logs
        WHERE patient_id = p_patient_id AND logged_at >= start_date
        ORDER BY logged_at ASC
      ) s
    )
  ) INTO result;

  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 12. AUTO-CREATE PATIENT SETTINGS TRIGGER
-- ============================================
CREATE OR REPLACE FUNCTION create_patient_settings()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO patient_settings (patient_id)
  VALUES (NEW.id)
  ON CONFLICT (patient_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_patient_created ON patients;
CREATE TRIGGER on_patient_created
  AFTER INSERT ON patients
  FOR EACH ROW
  EXECUTE FUNCTION create_patient_settings();

-- ============================================
-- 13. SEED DEFAULT DAILY TASKS FUNCTION
-- ============================================
CREATE OR REPLACE FUNCTION seed_default_daily_tasks(p_patient_id UUID)
RETURNS VOID AS $$
BEGIN
  INSERT INTO daily_tasks (patient_id, task_text, sort_order)
  VALUES
    (p_patient_id, 'Weigh every morning (Post-void).', 1),
    (p_patient_id, 'Measure Calves & Thighs.', 2),
    (p_patient_id, 'Stick to Low Sodium goals.', 3)
  ON CONFLICT DO NOTHING;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION trigger_seed_daily_tasks()
RETURNS TRIGGER AS $$
BEGIN
  PERFORM seed_default_daily_tasks(NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_patient_created_seed_tasks ON patients;
CREATE TRIGGER on_patient_created_seed_tasks
  AFTER INSERT ON patients
  FOR EACH ROW
  EXECUTE FUNCTION trigger_seed_daily_tasks();

-- ============================================
-- 14. UPDATED_AT TRIGGER FUNCTION
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_patients_updated_at ON patients;
CREATE TRIGGER update_patients_updated_at
  BEFORE UPDATE ON patients
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_patient_settings_updated_at ON patient_settings;
CREATE TRIGGER update_patient_settings_updated_at
  BEFORE UPDATE ON patient_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_ai_conversations_updated_at ON ai_conversations;
CREATE TRIGGER update_ai_conversations_updated_at
  BEFORE UPDATE ON ai_conversations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_daily_tasks_updated_at ON daily_tasks;
CREATE TRIGGER update_daily_tasks_updated_at
  BEFORE UPDATE ON daily_tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
