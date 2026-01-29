-- Create AI Conversations table
CREATE TABLE IF NOT EXISTS ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  title VARCHAR(255) DEFAULT 'New Conversation',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create AI Messages table
CREATE TABLE IF NOT EXISTS ai_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES ai_conversations(id) ON DELETE CASCADE NOT NULL,
  role TEXT CHECK (role IN ('user', 'assistant')) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on AI conversations
ALTER TABLE ai_conversations ENABLE ROW LEVEL SECURITY;

-- Enable RLS on AI messages
ALTER TABLE ai_messages ENABLE ROW LEVEL SECURITY;

-- Policy: Users can manage conversations for their patients
DO $$ BEGIN
  CREATE POLICY "Users can manage own conversations" ON ai_conversations
    FOR ALL USING (
      patient_id IN (SELECT id FROM patients WHERE user_id = auth.uid())
    );
EXCEPTION WHEN duplicate_object THEN null;
END $$;

-- Policy: Users can manage messages in their conversations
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

-- Index for faster conversation lookups
CREATE INDEX IF NOT EXISTS idx_ai_conversations_patient ON ai_conversations(patient_id, updated_at DESC);

-- Index for faster message lookups
CREATE INDEX IF NOT EXISTS idx_ai_messages_conversation ON ai_messages(conversation_id, created_at ASC);

-- Trigger to update updated_at on ai_conversations
CREATE OR REPLACE FUNCTION update_ai_conversation_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_ai_conversations_updated_at ON ai_conversations;
CREATE TRIGGER update_ai_conversations_updated_at
  BEFORE UPDATE ON ai_conversations
  FOR EACH ROW
  EXECUTE FUNCTION update_ai_conversation_timestamp();
