-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Patients Table
CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name VARCHAR(255) NOT NULL,
  date_of_birth DATE NOT NULL,
  sex TEXT CHECK (sex IN ('male', 'female', 'other')) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own patients" ON patients
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own patients" ON patients
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own patients" ON patients
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own patients" ON patients
  FOR DELETE USING (auth.uid() = user_id);

-- 2. Patient Settings Table
CREATE TABLE patient_settings (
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

CREATE POLICY "Users can manage own patient settings" ON patient_settings
  FOR ALL USING (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );

-- 3. Intake Logs Table
CREATE TABLE intake_logs (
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

CREATE POLICY "Users can manage own intake logs" ON intake_logs
  FOR ALL USING (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );

CREATE INDEX idx_intake_logs_patient_logged ON intake_logs(patient_id, logged_at DESC);

-- 4. Output Logs Table
CREATE TYPE output_type AS ENUM ('urine', 'bowel', 'emesis', 'sweat', 'other');

CREATE TABLE output_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  output_type output_type DEFAULT 'urine',
  volume_ml INTEGER NOT NULL CHECK (volume_ml >= 0),
  notes TEXT,
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE output_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own output logs" ON output_logs
  FOR ALL USING (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );

CREATE INDEX idx_output_logs_patient_logged ON output_logs(patient_id, logged_at DESC);

-- 5. Vitals Logs Table
CREATE TABLE vitals_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  weight_kg DECIMAL(5,2) CHECK (weight_kg > 0),
  blood_pressure_systolic INTEGER CHECK (blood_pressure_systolic > 0),
  blood_pressure_diastolic INTEGER CHECK (blood_pressure_diastolic > 0),
  heart_rate INTEGER CHECK (heart_rate > 0),
  o2_saturation DECIMAL(4,1) CHECK (o2_saturation >= 0 AND o2_saturation <= 100),
  left_calf_cm DECIMAL(5,2) CHECK (left_calf_cm > 0),
  right_calf_cm DECIMAL(5,2) CHECK (right_calf_cm > 0),
  left_thigh_cm DECIMAL(5,2) CHECK (left_thigh_cm > 0),
  right_thigh_cm DECIMAL(5,2) CHECK (right_thigh_cm > 0),
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE vitals_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own vitals logs" ON vitals_logs
  FOR ALL USING (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );

CREATE INDEX idx_vitals_logs_patient_logged ON vitals_logs(patient_id, logged_at DESC);

-- 6. Medication Logs Table
CREATE TABLE medication_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  medication_name VARCHAR(255) NOT NULL,
  dosage VARCHAR(100),
  notes TEXT,
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE medication_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own medication logs" ON medication_logs
  FOR ALL USING (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );

CREATE INDEX idx_medication_logs_patient_logged ON medication_logs(patient_id, logged_at DESC);

-- 7. Sleep Logs Table
CREATE TYPE sleep_quality AS ENUM ('poor', 'fair', 'good', 'excellent');

CREATE TABLE sleep_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  duration_hours DECIMAL(4,2) NOT NULL CHECK (duration_hours >= 0 AND duration_hours <= 24),
  quality sleep_quality,
  notes TEXT,
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE sleep_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own sleep logs" ON sleep_logs
  FOR ALL USING (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );

CREATE INDEX idx_sleep_logs_patient_logged ON sleep_logs(patient_id, logged_at DESC);

-- 8. Dashboard Summary Function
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
