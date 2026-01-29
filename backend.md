# VitaFlow Monitor - Backend Requirements (Supabase)

This document tracks all backend requirements for VitaFlow Monitor using **Supabase** as the backend platform.

## Overview

VitaFlow Monitor is a healthcare monitoring application for tracking patient vitals, fluid intake/output, medications, and sleep patterns. The backend is built on **Supabase** and includes:
- **Supabase Auth**: User authentication and patient profiles
- **Supabase Database (PostgreSQL)**: Real-time data storage with Row Level Security
- **Supabase Realtime**: Live updates across devices
- **Supabase Edge Functions**: AI-powered voice/text processing
- **Supabase Storage**: PDF report storage (optional)

---

## Supabase Project Setup

### 1. Environment Variables
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 2. Supabase Client Setup
```typescript
// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey)
```

---

## Database Schema (PostgreSQL)

### 1. Patients Table
```sql
CREATE TABLE patients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name VARCHAR(255) NOT NULL,
  date_of_birth DATE NOT NULL,
  sex TEXT CHECK (sex IN ('male', 'female', 'other')) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

-- Policy: Users can only see their own patients
CREATE POLICY "Users can view own patients" ON patients
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own patients" ON patients
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own patients" ON patients
  FOR UPDATE USING (auth.uid() = user_id);
```

### 2. Patient Settings Table
```sql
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

-- Enable RLS
ALTER TABLE patient_settings ENABLE ROW LEVEL SECURITY;

-- Policy: Users can manage settings for their patients
CREATE POLICY "Users can manage own patient settings" ON patient_settings
  FOR ALL USING (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );
```

### 3. Intake Logs Table
```sql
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

-- Enable RLS
ALTER TABLE intake_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own intake logs" ON intake_logs
  FOR ALL USING (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );

-- Index for time-range queries
CREATE INDEX idx_intake_logs_patient_logged ON intake_logs(patient_id, logged_at DESC);
```

### 4. Output Logs Table
```sql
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

-- Enable RLS
ALTER TABLE output_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own output logs" ON output_logs
  FOR ALL USING (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );

-- Index for time-range queries
CREATE INDEX idx_output_logs_patient_logged ON output_logs(patient_id, logged_at DESC);
```

### 5. Vitals Logs Table
```sql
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

-- Enable RLS
ALTER TABLE vitals_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own vitals logs" ON vitals_logs
  FOR ALL USING (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );

-- Index for time-range queries
CREATE INDEX idx_vitals_logs_patient_logged ON vitals_logs(patient_id, logged_at DESC);
```

### 6. Medication Logs Table
```sql
CREATE TABLE medication_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  medication_name VARCHAR(255) NOT NULL,
  dosage VARCHAR(100),
  notes TEXT,
  logged_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE medication_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own medication logs" ON medication_logs
  FOR ALL USING (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );

-- Index for time-range queries
CREATE INDEX idx_medication_logs_patient_logged ON medication_logs(patient_id, logged_at DESC);
```

### 7. Sleep Logs Table
```sql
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

-- Enable RLS
ALTER TABLE sleep_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own sleep logs" ON sleep_logs
  FOR ALL USING (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );

-- Index for time-range queries
CREATE INDEX idx_sleep_logs_patient_logged ON sleep_logs(patient_id, logged_at DESC);
```

### 8. Buddy AI Conversations Table (Optional)
```sql
CREATE TABLE ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  title VARCHAR(255) DEFAULT 'New Conversation',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE ai_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES ai_conversations(id) ON DELETE CASCADE NOT NULL,
  role TEXT CHECK (role IN ('user', 'assistant')) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own conversations" ON ai_conversations
  FOR ALL USING (
    patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
  );

CREATE POLICY "Users can manage messages in own conversations" ON ai_messages
  FOR ALL USING (
    conversation_id IN (
      SELECT id FROM ai_conversations WHERE patient_id IN (
        SELECT id FROM patients WHERE user_id = auth.uid()
      )
    )
  );
```

---

## Supabase Client Usage (Frontend)

### Authentication
```typescript
// Sign up
const { data, error } = await supabase.auth.signUp({
  email: 'user@example.com',
  password: 'password123'
})

// Sign in
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@example.com',
  password: 'password123'
})

// Sign out
await supabase.auth.signOut()

// Get current user
const { data: { user } } = await supabase.auth.getUser()
```

### Patient Profile & Settings
```typescript
// Get patient profile
const { data: patient } = await supabase
  .from('patients')
  .select('*, patient_settings(*)')
  .single()

// Update patient profile
const { error } = await supabase
  .from('patients')
  .update({ name: 'New Name' })
  .eq('id', patientId)

// Update settings
const { error } = await supabase
  .from('patient_settings')
  .update({ max_fluid_ml: 1800 })
  .eq('patient_id', patientId)
```

### Intake Logs
```typescript
// Get intake logs with time filter
const { data: intakeLogs } = await supabase
  .from('intake_logs')
  .select('*')
  .eq('patient_id', patientId)
  .gte('logged_at', startTime.toISOString())
  .lte('logged_at', endTime.toISOString())
  .order('logged_at', { ascending: false })

// Create intake log
const { data, error } = await supabase
  .from('intake_logs')
  .insert({
    patient_id: patientId,
    item_name: 'Grilled Chicken Salad',
    fluid_ml: 200,
    sodium_mg: 450,
    protein_g: 32,
    fat_g: 12,
    calories: 380,
    ai_estimated: false
  })
  .select()
  .single()

// Delete intake log
const { error } = await supabase
  .from('intake_logs')
  .delete()
  .eq('id', logId)
```

### Output Logs
```typescript
// Get output logs
const { data: outputLogs } = await supabase
  .from('output_logs')
  .select('*')
  .eq('patient_id', patientId)
  .gte('logged_at', startTime.toISOString())
  .lte('logged_at', endTime.toISOString())
  .order('logged_at', { ascending: false })

// Create output log
const { data, error } = await supabase
  .from('output_logs')
  .insert({
    patient_id: patientId,
    output_type: 'urine',
    volume_ml: 350,
    notes: ''
  })
  .select()
  .single()
```

### Vitals Logs
```typescript
// Get vitals logs
const { data: vitalsLogs } = await supabase
  .from('vitals_logs')
  .select('*')
  .eq('patient_id', patientId)
  .gte('logged_at', startTime.toISOString())
  .lte('logged_at', endTime.toISOString())
  .order('logged_at', { ascending: false })

// Get latest vitals
const { data: latestVitals } = await supabase
  .from('vitals_logs')
  .select('*')
  .eq('patient_id', patientId)
  .order('logged_at', { ascending: false })
  .limit(1)
  .single()

// Create vitals log
const { data, error } = await supabase
  .from('vitals_logs')
  .insert({
    patient_id: patientId,
    weight_kg: 71.2,
    blood_pressure_systolic: 125,
    blood_pressure_diastolic: 82,
    heart_rate: 72,
    o2_saturation: 98
  })
  .select()
  .single()
```

### Medication Logs
```typescript
// Get medication logs
const { data: medLogs } = await supabase
  .from('medication_logs')
  .select('*')
  .eq('patient_id', patientId)
  .gte('logged_at', startTime.toISOString())
  .lte('logged_at', endTime.toISOString())
  .order('logged_at', { ascending: false })

// Create medication log
const { data, error } = await supabase
  .from('medication_logs')
  .insert({
    patient_id: patientId,
    medication_name: 'Furosemide',
    dosage: '40mg'
  })
  .select()
  .single()
```

### Sleep Logs
```typescript
// Get sleep logs
const { data: sleepLogs } = await supabase
  .from('sleep_logs')
  .select('*')
  .eq('patient_id', patientId)
  .gte('logged_at', startTime.toISOString())
  .lte('logged_at', endTime.toISOString())
  .order('logged_at', { ascending: false })

// Create sleep log
const { data, error } = await supabase
  .from('sleep_logs')
  .insert({
    patient_id: patientId,
    duration_hours: 7.5,
    quality: 'good'
  })
  .select()
  .single()
```

---

## Supabase Realtime Subscriptions

```typescript
// Subscribe to all log changes for a patient
const subscription = supabase
  .channel('patient-logs')
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'intake_logs',
    filter: `patient_id=eq.${patientId}`
  }, (payload) => {
    console.log('Intake log change:', payload)
    // Update local state
  })
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'output_logs',
    filter: `patient_id=eq.${patientId}`
  }, (payload) => {
    console.log('Output log change:', payload)
  })
  .subscribe()

// Unsubscribe when component unmounts
subscription.unsubscribe()
```

---

## Supabase Edge Functions

### AI Text Processing Function
```typescript
// supabase/functions/process-text/index.ts
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  const { text, patient_id } = await req.json()

  // Use OpenAI/Anthropic API to parse text
  // Return structured entries

  return new Response(
    JSON.stringify({
      parsed_entries: [
        {
          type: 'intake',
          item_name: 'parsed item',
          fluid_ml: 300,
          // ...
        }
      ]
    }),
    { headers: { 'Content-Type': 'application/json' } }
  )
})
```

### Invoke Edge Function from Frontend
```typescript
const { data, error } = await supabase.functions.invoke('process-text', {
  body: {
    text: "Ate a tuna sandwich, drank 300ml water. BP 120/80, weight 70.5kg.",
    patient_id: patientId
  }
})
```

---

## Dashboard Summary View (PostgreSQL Function)

```sql
-- Create a function for dashboard summary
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
```

### Call from Frontend
```typescript
const { data, error } = await supabase.rpc('get_dashboard_summary', {
  p_patient_id: patientId,
  p_start_time: startTime.toISOString(),
  p_end_time: endTime.toISOString()
})
```

---

## TypeScript Types Generation

Generate types from your Supabase schema:

```bash
npx supabase gen types typescript --project-id your-project-id > src/lib/database.types.ts
```

---

## Integration Checklist

### Phase 1: Setup
- [ ] Create Supabase project
- [ ] Set up environment variables
- [ ] Install `@supabase/supabase-js`
- [ ] Create Supabase client (`src/lib/supabase.ts`)
- [ ] Generate TypeScript types

### Phase 2: Database
- [ ] Run all table creation migrations
- [ ] Enable RLS on all tables
- [ ] Create RLS policies
- [ ] Create indexes for performance
- [ ] Create dashboard summary function

### Phase 3: Authentication
- [ ] Implement sign up flow
- [ ] Implement sign in flow
- [ ] Implement sign out
- [ ] Create patient profile on first sign up
- [ ] Add auth state listener

### Phase 4: Replace Mock Data
- [ ] Replace `src/data/mockData.ts` with Supabase queries
- [ ] Update `PatientContext` to use Supabase
- [ ] Update all form submissions to use Supabase inserts
- [ ] Connect time range filter to Supabase queries

### Phase 5: Real-time
- [ ] Set up realtime subscriptions for logs
- [ ] Update UI when new logs are added from other devices

### Phase 6: Edge Functions
- [ ] Deploy AI text processing function
- [ ] Connect AI Voice tab to Edge Function
- [ ] Implement Buddy AI with Anthropic/OpenAI integration

### Phase 7: PDF & Sharing
- [ ] Store generated PDFs in Supabase Storage (optional)
- [ ] Create shareable links with temporary access tokens

---

## Security Considerations

1. **Row Level Security (RLS)**: All tables have RLS enabled - users can only access their own data
2. **Input Validation**: Check constraints on numeric fields prevent invalid data
3. **Auth**: Supabase Auth handles secure authentication
4. **API Keys**: Never expose service role key in frontend - use anon key only
5. **Edge Functions**: Use for sensitive operations like AI API calls

---

## Notes

- All timestamps stored in UTC (TIMESTAMPTZ)
- Frontend converts to local timezone for display
- Patient ID derived from authenticated user
- Supabase handles connection pooling and scaling
- Free tier: 500MB database, 1GB storage, 2GB bandwidth
