import { supabase } from '../lib/supabase';
import type { AIConversation, AIMessage } from '../lib/database.types';

// Frontend-friendly conversation type
export interface Conversation {
  id: string;
  patientId: string;
  title: string;
  createdAt: Date;
  updatedAt: Date;
}

// Frontend-friendly message type
export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: Date;
}

// Conversation with messages
export interface ConversationWithMessagesClient {
  conversation: Conversation;
  messages: Message[];
}

// Transform database row to frontend type
function mapConversation(row: AIConversation): Conversation {
  return {
    id: row.id,
    patientId: row.patient_id,
    title: row.title,
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}

function mapMessage(row: AIMessage): Message {
  return {
    id: row.id,
    conversationId: row.conversation_id,
    role: row.role,
    content: row.content,
    createdAt: new Date(row.created_at),
  };
}

// Fetch all conversations for a patient
export async function fetchConversations(
  patientId: string
): Promise<{ conversations: Conversation[]; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('ai_conversations')
      .select('*')
      .eq('patient_id', patientId)
      .order('updated_at', { ascending: false });

    if (error) throw error;

    const conversations = (data || []).map(mapConversation);
    return { conversations, error: null };
  } catch (error) {
    console.error('Error fetching conversations:', error);
    return { conversations: [], error: error as Error };
  }
}

// Fetch a single conversation with all messages
export async function fetchConversationWithMessages(
  conversationId: string
): Promise<{ data: ConversationWithMessagesClient | null; error: Error | null }> {
  try {
    // Fetch conversation
    const { data: conversationData, error: convError } = await supabase
      .from('ai_conversations')
      .select('*')
      .eq('id', conversationId)
      .single();

    if (convError) throw convError;

    // Fetch messages
    const { data: messagesData, error: msgError } = await supabase
      .from('ai_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (msgError) throw msgError;

    return {
      data: {
        conversation: mapConversation(conversationData),
        messages: (messagesData || []).map(mapMessage),
      },
      error: null,
    };
  } catch (error) {
    console.error('Error fetching conversation with messages:', error);
    return { data: null, error: error as Error };
  }
}

// Create a new conversation
export async function createConversation(
  patientId: string,
  title: string = 'New Conversation'
): Promise<{ conversation: Conversation | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('ai_conversations')
      .insert({
        patient_id: patientId,
        title,
      })
      .select()
      .single();

    if (error) throw error;

    return { conversation: mapConversation(data), error: null };
  } catch (error) {
    console.error('Error creating conversation:', error);
    return { conversation: null, error: error as Error };
  }
}

// Update conversation title
export async function updateConversationTitle(
  conversationId: string,
  title: string
): Promise<{ conversation: Conversation | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('ai_conversations')
      .update({ title })
      .eq('id', conversationId)
      .select()
      .single();

    if (error) throw error;

    return { conversation: mapConversation(data), error: null };
  } catch (error) {
    console.error('Error updating conversation:', error);
    return { conversation: null, error: error as Error };
  }
}

// Delete a conversation (messages are cascade deleted)
export async function deleteConversation(
  conversationId: string
): Promise<{ success: boolean; error: Error | null }> {
  try {
    const { error } = await supabase
      .from('ai_conversations')
      .delete()
      .eq('id', conversationId);

    if (error) throw error;

    return { success: true, error: null };
  } catch (error) {
    console.error('Error deleting conversation:', error);
    return { success: false, error: error as Error };
  }
}

// Add a message to a conversation
export async function addMessage(
  conversationId: string,
  role: 'user' | 'assistant',
  content: string
): Promise<{ message: Message | null; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('ai_messages')
      .insert({
        conversation_id: conversationId,
        role,
        content,
      })
      .select()
      .single();

    if (error) throw error;

    // Update conversation's updated_at timestamp
    await supabase
      .from('ai_conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversationId);

    return { message: mapMessage(data), error: null };
  } catch (error) {
    console.error('Error adding message:', error);
    return { message: null, error: error as Error };
  }
}

// Add multiple messages at once (e.g., user message + AI response)
export async function addMessages(
  conversationId: string,
  messages: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<{ messages: Message[]; error: Error | null }> {
  try {
    const insertData = messages.map((msg) => ({
      conversation_id: conversationId,
      role: msg.role,
      content: msg.content,
    }));

    const { data, error } = await supabase
      .from('ai_messages')
      .insert(insertData)
      .select();

    if (error) throw error;

    // Update conversation's updated_at timestamp
    await supabase
      .from('ai_conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversationId);

    return { messages: (data || []).map(mapMessage), error: null };
  } catch (error) {
    console.error('Error adding messages:', error);
    return { messages: [], error: error as Error };
  }
}

// Fetch messages for a conversation
export async function fetchMessages(
  conversationId: string
): Promise<{ messages: Message[]; error: Error | null }> {
  try {
    const { data, error } = await supabase
      .from('ai_messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    return { messages: (data || []).map(mapMessage), error: null };
  } catch (error) {
    console.error('Error fetching messages:', error);
    return { messages: [], error: error as Error };
  }
}

// Subscribe to new messages in a conversation (real-time)
export function subscribeToConversation(
  conversationId: string,
  onNewMessage: (message: Message) => void
) {
  const subscription = supabase
    .channel(`conversation:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'ai_messages',
        filter: `conversation_id=eq.${conversationId}`,
      },
      (payload) => {
        onNewMessage(mapMessage(payload.new as AIMessage));
      }
    )
    .subscribe();

  return () => {
    subscription.unsubscribe();
  };
}

// Subscribe to conversation list updates
export function subscribeToConversations(
  patientId: string,
  onUpdate: () => void
) {
  const subscription = supabase
    .channel(`conversations:${patientId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'ai_conversations',
        filter: `patient_id=eq.${patientId}`,
      },
      () => {
        onUpdate();
      }
    )
    .subscribe();

  return () => {
    subscription.unsubscribe();
  };
}
