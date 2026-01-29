export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      patients: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          date_of_birth: string;
          sex: 'male' | 'female' | 'other';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          date_of_birth: string;
          sex: 'male' | 'female' | 'other';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          date_of_birth?: string;
          sex?: 'male' | 'female' | 'other';
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      patient_settings: {
        Row: {
          id: string;
          patient_id: string;
          max_fluid_ml: number;
          max_sodium_mg: number;
          max_protein_g: number;
          max_fat_g: number;
          target_dry_weight_kg: number;
          day_start_hour: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          patient_id: string;
          max_fluid_ml?: number;
          max_sodium_mg?: number;
          max_protein_g?: number;
          max_fat_g?: number;
          target_dry_weight_kg?: number;
          day_start_hour?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          patient_id?: string;
          max_fluid_ml?: number;
          max_sodium_mg?: number;
          max_protein_g?: number;
          max_fat_g?: number;
          target_dry_weight_kg?: number;
          day_start_hour?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      intake_logs: {
        Row: {
          id: string;
          patient_id: string;
          item_name: string;
          fluid_ml: number;
          sodium_mg: number;
          protein_g: number;
          fat_g: number;
          calories: number;
          ai_estimated: boolean;
          logged_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          patient_id: string;
          item_name: string;
          fluid_ml?: number;
          sodium_mg?: number;
          protein_g?: number;
          fat_g?: number;
          calories?: number;
          ai_estimated?: boolean;
          logged_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          patient_id?: string;
          item_name?: string;
          fluid_ml?: number;
          sodium_mg?: number;
          protein_g?: number;
          fat_g?: number;
          calories?: number;
          ai_estimated?: boolean;
          logged_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      output_logs: {
        Row: {
          id: string;
          patient_id: string;
          output_type: 'urine' | 'bowel' | 'emesis' | 'sweat' | 'other';
          volume_ml: number;
          notes: string | null;
          logged_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          patient_id: string;
          output_type?: 'urine' | 'bowel' | 'emesis' | 'sweat' | 'other';
          volume_ml: number;
          notes?: string | null;
          logged_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          patient_id?: string;
          output_type?: 'urine' | 'bowel' | 'emesis' | 'sweat' | 'other';
          volume_ml?: number;
          notes?: string | null;
          logged_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      vitals_logs: {
        Row: {
          id: string;
          patient_id: string;
          weight_kg: number | null;
          blood_pressure_systolic: number | null;
          blood_pressure_diastolic: number | null;
          heart_rate: number | null;
          o2_saturation: number | null;
          left_calf_cm: number | null;
          right_calf_cm: number | null;
          left_thigh_cm: number | null;
          right_thigh_cm: number | null;
          logged_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          patient_id: string;
          weight_kg?: number | null;
          blood_pressure_systolic?: number | null;
          blood_pressure_diastolic?: number | null;
          heart_rate?: number | null;
          o2_saturation?: number | null;
          left_calf_cm?: number | null;
          right_calf_cm?: number | null;
          left_thigh_cm?: number | null;
          right_thigh_cm?: number | null;
          logged_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          patient_id?: string;
          weight_kg?: number | null;
          blood_pressure_systolic?: number | null;
          blood_pressure_diastolic?: number | null;
          heart_rate?: number | null;
          o2_saturation?: number | null;
          left_calf_cm?: number | null;
          right_calf_cm?: number | null;
          left_thigh_cm?: number | null;
          right_thigh_cm?: number | null;
          logged_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      medication_logs: {
        Row: {
          id: string;
          patient_id: string;
          medication_name: string;
          dosage: string | null;
          notes: string | null;
          logged_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          patient_id: string;
          medication_name: string;
          dosage?: string | null;
          notes?: string | null;
          logged_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          patient_id?: string;
          medication_name?: string;
          dosage?: string | null;
          notes?: string | null;
          logged_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      sleep_logs: {
        Row: {
          id: string;
          patient_id: string;
          duration_hours: number;
          quality: 'poor' | 'fair' | 'good' | 'excellent' | null;
          notes: string | null;
          logged_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          patient_id: string;
          duration_hours: number;
          quality?: 'poor' | 'fair' | 'good' | 'excellent' | null;
          notes?: string | null;
          logged_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          patient_id?: string;
          duration_hours?: number;
          quality?: 'poor' | 'fair' | 'good' | 'excellent' | null;
          notes?: string | null;
          logged_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      user_preferences: {
        Row: {
          id: string;
          user_id: string;
          theme: 'light' | 'dark';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          theme?: 'light' | 'dark';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          theme?: 'light' | 'dark';
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      share_tokens: {
        Row: {
          id: string;
          patient_id: string;
          token: string;
          start_time: string;
          end_time: string;
          expires_at: string;
          created_at: string;
          view_count: number;
          is_active: boolean;
        };
        Insert: {
          id?: string;
          patient_id: string;
          token: string;
          start_time: string;
          end_time: string;
          expires_at: string;
          created_at?: string;
          view_count?: number;
          is_active?: boolean;
        };
        Update: {
          id?: string;
          patient_id?: string;
          token?: string;
          start_time?: string;
          end_time?: string;
          expires_at?: string;
          created_at?: string;
          view_count?: number;
          is_active?: boolean;
        };
        Relationships: [];
      };
      ai_conversations: {
        Row: {
          id: string;
          patient_id: string;
          title: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          patient_id: string;
          title?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          patient_id?: string;
          title?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      ai_messages: {
        Row: {
          id: string;
          conversation_id: string;
          role: 'user' | 'assistant';
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          conversation_id: string;
          role: 'user' | 'assistant';
          content: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          conversation_id?: string;
          role?: 'user' | 'assistant';
          content?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      daily_tasks: {
        Row: {
          id: string;
          patient_id: string;
          task_text: string;
          sort_order: number;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          patient_id: string;
          task_text: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          patient_id?: string;
          task_text?: string;
          sort_order?: number;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      daily_task_completions: {
        Row: {
          id: string;
          task_id: string;
          patient_id: string;
          completed_date: string;
          completed_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          task_id: string;
          patient_id: string;
          completed_date: string;
          completed_at?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          task_id?: string;
          patient_id?: string;
          completed_date?: string;
          completed_at?: string;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      get_dashboard_summary: {
        Args: {
          p_patient_id: string;
          p_start_time: string;
          p_end_time: string;
        };
        Returns: Json;
      };
      get_shared_report_data: {
        Args: {
          p_token: string;
        };
        Returns: Json;
      };
      validate_share_token: {
        Args: {
          p_token: string;
        };
        Returns: Json;
      };
      create_share_token: {
        Args: {
          p_patient_id: string;
          p_token: string;
          p_start_time: string;
          p_end_time: string;
          p_expires_hours: number;
        };
        Returns: Json;
      };
      increment_share_view: {
        Args: {
          p_token_id: string;
        };
        Returns: void;
      };
      deactivate_share_token: {
        Args: {
          p_token_id: string;
        };
        Returns: Json;
      };
    };
    Enums: {
      output_type: 'urine' | 'bowel' | 'emesis' | 'sweat' | 'other';
      sleep_quality: 'poor' | 'fair' | 'good' | 'excellent';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

// Helper types for easier use
export type Patient = Database['public']['Tables']['patients']['Row'];
export type PatientInsert = Database['public']['Tables']['patients']['Insert'];
export type PatientUpdate = Database['public']['Tables']['patients']['Update'];

export type PatientSettings = Database['public']['Tables']['patient_settings']['Row'];
export type PatientSettingsInsert = Database['public']['Tables']['patient_settings']['Insert'];
export type PatientSettingsUpdate = Database['public']['Tables']['patient_settings']['Update'];

export type IntakeLog = Database['public']['Tables']['intake_logs']['Row'];
export type IntakeLogInsert = Database['public']['Tables']['intake_logs']['Insert'];
export type OutputLog = Database['public']['Tables']['output_logs']['Row'];
export type OutputLogInsert = Database['public']['Tables']['output_logs']['Insert'];
export type VitalsLog = Database['public']['Tables']['vitals_logs']['Row'];
export type VitalsLogInsert = Database['public']['Tables']['vitals_logs']['Insert'];
export type MedicationLog = Database['public']['Tables']['medication_logs']['Row'];
export type MedicationLogInsert = Database['public']['Tables']['medication_logs']['Insert'];
export type SleepLog = Database['public']['Tables']['sleep_logs']['Row'];
export type SleepLogInsert = Database['public']['Tables']['sleep_logs']['Insert'];

// Row type aliases for service layer compatibility
export type IntakeLogRow = IntakeLog;
export type OutputLogRow = OutputLog;
export type VitalsLogRow = VitalsLog;
export type MedicationLogRow = MedicationLog;
export type SleepLogRow = SleepLog;

export type UserPreferences = Database['public']['Tables']['user_preferences']['Row'];
export type UserPreferencesInsert = Database['public']['Tables']['user_preferences']['Insert'];
export type UserPreferencesUpdate = Database['public']['Tables']['user_preferences']['Update'];

export type ShareToken = Database['public']['Tables']['share_tokens']['Row'];
export type ShareTokenInsert = Database['public']['Tables']['share_tokens']['Insert'];
export type ShareTokenUpdate = Database['public']['Tables']['share_tokens']['Update'];

export type AIConversation = Database['public']['Tables']['ai_conversations']['Row'];
export type AIConversationInsert = Database['public']['Tables']['ai_conversations']['Insert'];
export type AIConversationUpdate = Database['public']['Tables']['ai_conversations']['Update'];

export type AIMessage = Database['public']['Tables']['ai_messages']['Row'];
export type AIMessageInsert = Database['public']['Tables']['ai_messages']['Insert'];
export type AIMessageUpdate = Database['public']['Tables']['ai_messages']['Update'];

// Conversation with messages for frontend use
export interface ConversationWithMessages extends AIConversation {
  messages: AIMessage[];
}

export type DailyTask = Database['public']['Tables']['daily_tasks']['Row'];
export type DailyTaskInsert = Database['public']['Tables']['daily_tasks']['Insert'];
export type DailyTaskUpdate = Database['public']['Tables']['daily_tasks']['Update'];

export type DailyTaskCompletion = Database['public']['Tables']['daily_task_completions']['Row'];
export type DailyTaskCompletionInsert = Database['public']['Tables']['daily_task_completions']['Insert'];

// Combined type for daily tasks with completion status
export interface DailyTaskWithCompletion extends DailyTask {
  isCompleted: boolean;
}
