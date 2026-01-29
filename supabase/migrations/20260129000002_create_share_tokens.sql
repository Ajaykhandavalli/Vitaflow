-- Migration: Create share_tokens table and related functions
-- Purpose: Enable secure sharing of patient health reports via time-limited tokens

-- Table for share tokens
CREATE TABLE IF NOT EXISTS share_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  token VARCHAR(64) UNIQUE NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  view_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE
);

-- Enable RLS
ALTER TABLE share_tokens ENABLE ROW LEVEL SECURITY;

-- RLS Policies: Only the owner can manage their share tokens
CREATE POLICY "Users can view own share tokens" ON share_tokens
  FOR SELECT USING (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can create share tokens for own patients" ON share_tokens
  FOR INSERT WITH CHECK (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can update own share tokens" ON share_tokens
  FOR UPDATE USING (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can delete own share tokens" ON share_tokens
  FOR DELETE USING (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );

-- Allow anonymous users to read tokens for validation (needed for share link viewing)
CREATE POLICY "Anyone can read active tokens by token value" ON share_tokens
  FOR SELECT USING (
    is_active = TRUE AND expires_at > NOW()
  );

-- Indexes for performance
CREATE INDEX idx_share_tokens_patient ON share_tokens(patient_id);
CREATE INDEX idx_share_tokens_token ON share_tokens(token);
CREATE INDEX idx_share_tokens_expires ON share_tokens(expires_at) WHERE is_active = TRUE;

-- Function to validate a share token and return token details
CREATE OR REPLACE FUNCTION validate_share_token(p_token VARCHAR)
RETURNS JSON AS $$
DECLARE
  token_record RECORD;
  result JSON;
BEGIN
  SELECT * INTO token_record
  FROM share_tokens
  WHERE token = p_token
    AND is_active = TRUE
    AND expires_at > NOW();

  IF NOT FOUND THEN
    RETURN json_build_object(
      'valid', FALSE,
      'error', 'Token not found or expired'
    );
  END IF;

  -- Increment view count
  UPDATE share_tokens
  SET view_count = view_count + 1
  WHERE id = token_record.id;

  RETURN json_build_object(
    'valid', TRUE,
    'patient_id', token_record.patient_id,
    'start_time', token_record.start_time,
    'end_time', token_record.end_time,
    'expires_at', token_record.expires_at,
    'view_count', token_record.view_count + 1
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get shared report data (for public access via token)
CREATE OR REPLACE FUNCTION get_shared_report_data(p_token VARCHAR)
RETURNS JSON AS $$
DECLARE
  token_record RECORD;
  patient_record RECORD;
  settings_record RECORD;
  intake_data JSON;
  output_data JSON;
  vitals_data JSON;
  medication_data JSON;
  sleep_data JSON;
  summary JSON;
  result JSON;
BEGIN
  -- First validate the token
  SELECT * INTO token_record
  FROM share_tokens
  WHERE token = p_token
    AND is_active = TRUE
    AND expires_at > NOW();

  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', FALSE,
      'error', 'Invalid or expired share token'
    );
  END IF;

  -- Get patient info (limited fields for privacy)
  SELECT id, name INTO patient_record
  FROM patients
  WHERE id = token_record.patient_id;

  -- Get patient settings
  SELECT * INTO settings_record
  FROM patient_settings
  WHERE patient_id = token_record.patient_id;

  -- Get intake logs within the time range
  SELECT COALESCE(json_agg(row_to_json(i.*) ORDER BY i.logged_at DESC), '[]'::json) INTO intake_data
  FROM intake_logs i
  WHERE i.patient_id = token_record.patient_id
    AND i.logged_at >= token_record.start_time
    AND i.logged_at <= token_record.end_time;

  -- Get output logs within the time range
  SELECT COALESCE(json_agg(row_to_json(o.*) ORDER BY o.logged_at DESC), '[]'::json) INTO output_data
  FROM output_logs o
  WHERE o.patient_id = token_record.patient_id
    AND o.logged_at >= token_record.start_time
    AND o.logged_at <= token_record.end_time;

  -- Get vitals logs within the time range
  SELECT COALESCE(json_agg(row_to_json(v.*) ORDER BY v.logged_at DESC), '[]'::json) INTO vitals_data
  FROM vitals_logs v
  WHERE v.patient_id = token_record.patient_id
    AND v.logged_at >= token_record.start_time
    AND v.logged_at <= token_record.end_time;

  -- Get medication logs within the time range
  SELECT COALESCE(json_agg(row_to_json(m.*) ORDER BY m.logged_at DESC), '[]'::json) INTO medication_data
  FROM medication_logs m
  WHERE m.patient_id = token_record.patient_id
    AND m.logged_at >= token_record.start_time
    AND m.logged_at <= token_record.end_time;

  -- Get sleep logs within the time range
  SELECT COALESCE(json_agg(row_to_json(s.*) ORDER BY s.logged_at DESC), '[]'::json) INTO sleep_data
  FROM sleep_logs s
  WHERE s.patient_id = token_record.patient_id
    AND s.logged_at >= token_record.start_time
    AND s.logged_at <= token_record.end_time;

  -- Calculate summary statistics
  SELECT json_build_object(
    'intake_ml', COALESCE(SUM(fluid_ml), 0),
    'sodium_mg', COALESCE(SUM(sodium_mg), 0),
    'protein_g', COALESCE(SUM(protein_g), 0),
    'fat_g', COALESCE(SUM(fat_g), 0),
    'calories', COALESCE(SUM(calories), 0)
  ) INTO summary
  FROM intake_logs
  WHERE patient_id = token_record.patient_id
    AND logged_at >= token_record.start_time
    AND logged_at <= token_record.end_time;

  -- Add output total to summary
  SELECT summary || json_build_object(
    'output_ml', COALESCE(SUM(volume_ml), 0)
  ) INTO summary
  FROM output_logs
  WHERE patient_id = token_record.patient_id
    AND logged_at >= token_record.start_time
    AND logged_at <= token_record.end_time;

  -- Calculate net fluid
  summary := summary || json_build_object(
    'net_fluid_ml', (summary->>'intake_ml')::INTEGER - (summary->>'output_ml')::INTEGER
  );

  -- Increment view count
  UPDATE share_tokens
  SET view_count = view_count + 1
  WHERE id = token_record.id;

  -- Build final result
  RETURN json_build_object(
    'success', TRUE,
    'patient', json_build_object(
      'id', patient_record.id,
      'name', patient_record.name
    ),
    'settings', row_to_json(settings_record),
    'time_range', json_build_object(
      'start_time', token_record.start_time,
      'end_time', token_record.end_time
    ),
    'summary', summary,
    'logs', json_build_object(
      'intake', intake_data,
      'output', output_data,
      'vitals', vitals_data,
      'medication', medication_data,
      'sleep', sleep_data
    )
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create a share token (called by authenticated users)
CREATE OR REPLACE FUNCTION create_share_token(
  p_patient_id UUID,
  p_token VARCHAR,
  p_start_time TIMESTAMPTZ,
  p_end_time TIMESTAMPTZ,
  p_expires_hours INTEGER DEFAULT 168  -- Default 7 days
)
RETURNS JSON AS $$
DECLARE
  new_token_id UUID;
  expires_timestamp TIMESTAMPTZ;
BEGIN
  -- Verify the user owns this patient
  IF NOT EXISTS (
    SELECT 1 FROM patients
    WHERE id = p_patient_id AND user_id = auth.uid()
  ) THEN
    RETURN json_build_object(
      'success', FALSE,
      'error', 'Unauthorized: Patient not found or not owned by user'
    );
  END IF;

  -- Calculate expiration time
  expires_timestamp := NOW() + (p_expires_hours || ' hours')::INTERVAL;

  -- Insert the new token
  INSERT INTO share_tokens (patient_id, token, start_time, end_time, expires_at)
  VALUES (p_patient_id, p_token, p_start_time, p_end_time, expires_timestamp)
  RETURNING id INTO new_token_id;

  RETURN json_build_object(
    'success', TRUE,
    'token_id', new_token_id,
    'token', p_token,
    'expires_at', expires_timestamp
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to deactivate a share token
CREATE OR REPLACE FUNCTION deactivate_share_token(p_token_id UUID)
RETURNS JSON AS $$
BEGIN
  -- Verify ownership and update
  UPDATE share_tokens
  SET is_active = FALSE
  WHERE id = p_token_id
    AND patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid());

  IF NOT FOUND THEN
    RETURN json_build_object(
      'success', FALSE,
      'error', 'Token not found or unauthorized'
    );
  END IF;

  RETURN json_build_object('success', TRUE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Cleanup function to remove expired tokens (can be called by cron job)
CREATE OR REPLACE FUNCTION cleanup_expired_share_tokens()
RETURNS INTEGER AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM share_tokens
  WHERE expires_at < NOW() - INTERVAL '30 days';

  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
