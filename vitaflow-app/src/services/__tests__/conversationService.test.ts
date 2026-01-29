import { describe, it, expect, vi, beforeEach } from 'vitest';
import {
  fetchConversations,
  fetchConversationWithMessages,
  createConversation,
  updateConversationTitle,
  deleteConversation,
  addMessage,
  addMessages,
  fetchMessages,
} from '../conversationService';

// Mock the supabase module
vi.mock('../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      single: vi.fn(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
    })),
    channel: vi.fn(() => ({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn().mockReturnThis(),
      unsubscribe: vi.fn(),
    })),
  },
}));

// Import the mocked supabase
import { supabase } from '../../lib/supabase';

describe('conversationService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('fetchConversations', () => {
    it('should return conversations for a patient', async () => {
      const mockConversations = [
        {
          id: 'conv-1',
          patient_id: 'patient-1',
          title: 'Test Conversation',
          created_at: '2025-01-01T10:00:00Z',
          updated_at: '2025-01-01T12:00:00Z',
        },
      ];

      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockResolvedValue({ data: mockConversations, error: null }),
      });
      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation(mockFrom);

      const result = await fetchConversations('patient-1');

      expect(result.error).toBeNull();
      expect(result.conversations).toHaveLength(1);
      expect(result.conversations[0].id).toBe('conv-1');
      expect(result.conversations[0].title).toBe('Test Conversation');
      expect(result.conversations[0].patientId).toBe('patient-1');
    });

    it('should return empty array and error on failure', async () => {
      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockResolvedValue({ data: null, error: new Error('Database error') }),
      });
      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation(mockFrom);

      const result = await fetchConversations('patient-1');

      expect(result.conversations).toHaveLength(0);
      expect(result.error).toBeTruthy();
    });
  });

  describe('createConversation', () => {
    it('should create a new conversation', async () => {
      const mockConversation = {
        id: 'conv-new',
        patient_id: 'patient-1',
        title: 'New Conversation',
        created_at: '2025-01-01T10:00:00Z',
        updated_at: '2025-01-01T10:00:00Z',
      };

      const mockFrom = vi.fn().mockReturnValue({
        insert: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: mockConversation, error: null }),
      });
      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation(mockFrom);

      const result = await createConversation('patient-1', 'New Conversation');

      expect(result.error).toBeNull();
      expect(result.conversation).not.toBeNull();
      expect(result.conversation?.id).toBe('conv-new');
      expect(result.conversation?.title).toBe('New Conversation');
    });

    it('should return error on failure', async () => {
      const mockFrom = vi.fn().mockReturnValue({
        insert: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: null, error: new Error('Insert failed') }),
      });
      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation(mockFrom);

      const result = await createConversation('patient-1');

      expect(result.conversation).toBeNull();
      expect(result.error).toBeTruthy();
    });
  });

  describe('updateConversationTitle', () => {
    it('should update conversation title', async () => {
      const mockUpdatedConversation = {
        id: 'conv-1',
        patient_id: 'patient-1',
        title: 'Updated Title',
        created_at: '2025-01-01T10:00:00Z',
        updated_at: '2025-01-01T14:00:00Z',
      };

      const mockFrom = vi.fn().mockReturnValue({
        update: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({ data: mockUpdatedConversation, error: null }),
      });
      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation(mockFrom);

      const result = await updateConversationTitle('conv-1', 'Updated Title');

      expect(result.error).toBeNull();
      expect(result.conversation?.title).toBe('Updated Title');
    });
  });

  describe('deleteConversation', () => {
    it('should delete a conversation', async () => {
      const mockFrom = vi.fn().mockReturnValue({
        delete: vi.fn().mockReturnThis(),
        eq: vi.fn().mockResolvedValue({ error: null }),
      });
      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation(mockFrom);

      const result = await deleteConversation('conv-1');

      expect(result.success).toBe(true);
      expect(result.error).toBeNull();
    });

    it('should return error on failure', async () => {
      const mockFrom = vi.fn().mockReturnValue({
        delete: vi.fn().mockReturnThis(),
        eq: vi.fn().mockResolvedValue({ error: new Error('Delete failed') }),
      });
      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation(mockFrom);

      const result = await deleteConversation('conv-1');

      expect(result.success).toBe(false);
      expect(result.error).toBeTruthy();
    });
  });

  describe('addMessage', () => {
    it('should add a message to conversation', async () => {
      const mockMessage = {
        id: 'msg-1',
        conversation_id: 'conv-1',
        role: 'user' as const,
        content: 'Hello, Buddy!',
        created_at: '2025-01-01T10:00:00Z',
      };

      let callCount = 0;
      const mockFrom = vi.fn().mockImplementation((table: string) => {
        if (table === 'ai_messages') {
          return {
            insert: vi.fn().mockReturnThis(),
            select: vi.fn().mockReturnThis(),
            single: vi.fn().mockResolvedValue({ data: mockMessage, error: null }),
          };
        }
        if (table === 'ai_conversations') {
          return {
            update: vi.fn().mockReturnThis(),
            eq: vi.fn().mockResolvedValue({ error: null }),
          };
        }
        return {};
      });
      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation(mockFrom);

      const result = await addMessage('conv-1', 'user', 'Hello, Buddy!');

      expect(result.error).toBeNull();
      expect(result.message).not.toBeNull();
      expect(result.message?.content).toBe('Hello, Buddy!');
      expect(result.message?.role).toBe('user');
    });
  });

  describe('fetchMessages', () => {
    it('should fetch messages for a conversation', async () => {
      const mockMessages = [
        {
          id: 'msg-1',
          conversation_id: 'conv-1',
          role: 'user' as const,
          content: 'Hello',
          created_at: '2025-01-01T10:00:00Z',
        },
        {
          id: 'msg-2',
          conversation_id: 'conv-1',
          role: 'assistant' as const,
          content: 'Hi there!',
          created_at: '2025-01-01T10:01:00Z',
        },
      ];

      const mockFrom = vi.fn().mockReturnValue({
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockResolvedValue({ data: mockMessages, error: null }),
      });
      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation(mockFrom);

      const result = await fetchMessages('conv-1');

      expect(result.error).toBeNull();
      expect(result.messages).toHaveLength(2);
      expect(result.messages[0].role).toBe('user');
      expect(result.messages[1].role).toBe('assistant');
    });
  });

  describe('fetchConversationWithMessages', () => {
    it('should fetch conversation with all messages', async () => {
      const mockConversation = {
        id: 'conv-1',
        patient_id: 'patient-1',
        title: 'Test Conversation',
        created_at: '2025-01-01T10:00:00Z',
        updated_at: '2025-01-01T12:00:00Z',
      };

      const mockMessages = [
        {
          id: 'msg-1',
          conversation_id: 'conv-1',
          role: 'user' as const,
          content: 'Hello',
          created_at: '2025-01-01T10:00:00Z',
        },
      ];

      const mockFrom = vi.fn().mockImplementation((table: string) => {
        if (table === 'ai_conversations') {
          return {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            single: vi.fn().mockResolvedValue({ data: mockConversation, error: null }),
          };
        }
        if (table === 'ai_messages') {
          return {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            order: vi.fn().mockResolvedValue({ data: mockMessages, error: null }),
          };
        }
        return {};
      });
      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation(mockFrom);

      const result = await fetchConversationWithMessages('conv-1');

      expect(result.error).toBeNull();
      expect(result.data).not.toBeNull();
      expect(result.data?.conversation.id).toBe('conv-1');
      expect(result.data?.messages).toHaveLength(1);
    });
  });

  describe('addMessages', () => {
    it('should add multiple messages at once', async () => {
      const mockMessages = [
        {
          id: 'msg-1',
          conversation_id: 'conv-1',
          role: 'user' as const,
          content: 'Question',
          created_at: '2025-01-01T10:00:00Z',
        },
        {
          id: 'msg-2',
          conversation_id: 'conv-1',
          role: 'assistant' as const,
          content: 'Answer',
          created_at: '2025-01-01T10:00:01Z',
        },
      ];

      const mockFrom = vi.fn().mockImplementation((table: string) => {
        if (table === 'ai_messages') {
          return {
            insert: vi.fn().mockReturnThis(),
            select: vi.fn().mockResolvedValue({ data: mockMessages, error: null }),
          };
        }
        if (table === 'ai_conversations') {
          return {
            update: vi.fn().mockReturnThis(),
            eq: vi.fn().mockResolvedValue({ error: null }),
          };
        }
        return {};
      });
      (supabase.from as ReturnType<typeof vi.fn>).mockImplementation(mockFrom);

      const result = await addMessages('conv-1', [
        { role: 'user', content: 'Question' },
        { role: 'assistant', content: 'Answer' },
      ]);

      expect(result.error).toBeNull();
      expect(result.messages).toHaveLength(2);
    });
  });
});
