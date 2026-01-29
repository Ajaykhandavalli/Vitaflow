import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generateShareToken } from '../../lib/supabase';
import {
  createShareTokenDirect,
  validateShareToken,
  getSharedReportData,
  getShareUrl,
  copyShareUrlToClipboard,
  getShareTokensForPatient,
  deactivateShareToken,
} from '../shareService';

// Mock the supabase module
vi.mock('../../lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      gt: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      single: vi.fn(),
    })),
    rpc: vi.fn(),
  },
  generateShareToken: vi.fn(() => 'test-token-123'),
}));

// Mock clipboard API
const mockClipboard = {
  writeText: vi.fn(),
};
Object.defineProperty(navigator, 'clipboard', {
  value: mockClipboard,
  writable: true,
});

describe('shareService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('generateShareToken', () => {
    it('should generate a token string', () => {
      const token = generateShareToken();
      expect(typeof token).toBe('string');
      expect(token).toBe('test-token-123');
    });
  });

  describe('getShareUrl', () => {
    it('should generate a valid share URL with the token', () => {
      const token = 'abc123';
      const url = getShareUrl(token);
      expect(url).toContain('/share/abc123');
    });

    it('should use the current origin when available', () => {
      const token = 'test-token';
      const url = getShareUrl(token);
      expect(url).toMatch(/^https?:\/\/.*\/share\/test-token$/);
    });
  });

  describe('copyShareUrlToClipboard', () => {
    it('should copy the share URL to clipboard', async () => {
      mockClipboard.writeText.mockResolvedValueOnce(undefined);

      const result = await copyShareUrlToClipboard('test-token');

      expect(result).toBe(true);
      expect(mockClipboard.writeText).toHaveBeenCalledWith(
        expect.stringContaining('/share/test-token')
      );
    });

    it('should return false when clipboard write fails', async () => {
      mockClipboard.writeText.mockRejectedValueOnce(new Error('Clipboard error'));

      const result = await copyShareUrlToClipboard('test-token');

      expect(result).toBe(false);
    });
  });

  describe('createShareTokenDirect', () => {
    it('should create a share token successfully', async () => {
      const { supabase } = await import('../../lib/supabase');
      const mockData = {
        id: 'token-id-123',
        token: 'test-token-123',
        expires_at: '2025-02-05T00:00:00Z',
      };

      vi.mocked(supabase.from).mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: mockData, error: null }),
          }),
        }),
      } as never);

      const result = await createShareTokenDirect({
        patientId: 'patient-123',
        startTime: new Date('2025-01-01'),
        endTime: new Date('2025-01-02'),
      });

      expect(result.success).toBe(true);
      expect(result.token).toBe('test-token-123');
      expect(result.tokenId).toBe('token-id-123');
      expect(result.shareUrl).toContain('/share/test-token-123');
    });

    it('should return error when database insert fails', async () => {
      const { supabase } = await import('../../lib/supabase');

      vi.mocked(supabase.from).mockReturnValue({
        insert: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({
              data: null,
              error: { message: 'Database error' },
            }),
          }),
        }),
      } as never);

      const result = await createShareTokenDirect({
        patientId: 'patient-123',
        startTime: new Date('2025-01-01'),
        endTime: new Date('2025-01-02'),
      });

      expect(result.success).toBe(false);
      expect(result.error).toBe('Database error');
    });
  });

  describe('validateShareToken', () => {
    it('should return valid result for a valid token', async () => {
      const { supabase } = await import('../../lib/supabase');

      const mockData = {
        valid: true,
        patient_id: 'patient-123',
        start_time: '2025-01-01T00:00:00Z',
        end_time: '2025-01-02T00:00:00Z',
        expires_at: '2025-02-01T00:00:00Z',
        view_count: 5,
      };

      vi.mocked(supabase.rpc).mockResolvedValue({
        data: mockData,
        error: null,
      } as never);

      const result = await validateShareToken('valid-token');

      // Verify the token validation call was made
      expect(supabase.rpc).toHaveBeenCalledWith('validate_share_token', {
        p_token: 'valid-token',
      });
      // Verify valid is true
      expect(result.valid).toBe(true);
    });

    it('should return invalid result for an expired token', async () => {
      const { supabase } = await import('../../lib/supabase');

      vi.mocked(supabase.rpc).mockResolvedValue({
        data: {
          valid: false,
          error: 'Token not found or expired',
        },
        error: null,
      } as never);

      const result = await validateShareToken('expired-token');

      expect(result.valid).toBe(false);
    });

    it('should handle RPC errors', async () => {
      const { supabase } = await import('../../lib/supabase');

      vi.mocked(supabase.rpc).mockResolvedValue({
        data: null,
        error: { message: 'RPC error' },
      } as never);

      const result = await validateShareToken('some-token');

      expect(result.valid).toBe(false);
      expect(result.error).toBe('RPC error');
    });
  });

  describe('getSharedReportData', () => {
    it('should return report data for a valid token', async () => {
      const { supabase } = await import('../../lib/supabase');
      const mockReportData = {
        success: true,
        patient: { id: 'patient-123', name: 'Test Patient' },
        settings: {
          max_fluid_ml: 1500,
          max_sodium_mg: 2000,
          max_protein_g: 60,
          max_fat_g: 50,
          target_dry_weight_kg: 70,
          day_start_hour: 6,
        },
        timeRange: {
          start_time: '2025-01-01T00:00:00Z',
          end_time: '2025-01-02T00:00:00Z',
        },
        summary: {
          intake_ml: 1200,
          output_ml: 800,
          net_fluid_ml: 400,
          sodium_mg: 1500,
          protein_g: 45,
          fat_g: 30,
          calories: 1800,
        },
        logs: {
          intake: [{ id: '1', item_name: 'Water', fluid_ml: 200 }],
          output: [],
          vitals: [],
          medication: [],
          sleep: [],
        },
      };

      vi.mocked(supabase.rpc).mockResolvedValue({
        data: mockReportData,
        error: null,
      } as never);

      const result = await getSharedReportData('valid-token');

      expect(result.success).toBe(true);
      expect(result.patient?.name).toBe('Test Patient');
      expect(result.summary?.intake_ml).toBe(1200);
      expect(result.logs?.intake).toHaveLength(1);
    });

    it('should return error for invalid token', async () => {
      const { supabase } = await import('../../lib/supabase');

      vi.mocked(supabase.rpc).mockResolvedValue({
        data: {
          success: false,
          error: 'Invalid or expired share token',
        },
        error: null,
      } as never);

      const result = await getSharedReportData('invalid-token');

      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid or expired share token');
    });
  });

  describe('getShareTokensForPatient', () => {
    it('should return list of active share tokens', async () => {
      const { supabase } = await import('../../lib/supabase');
      const mockTokens = [
        {
          id: 'token-1',
          token: 'abc123',
          expires_at: '2025-02-01T00:00:00Z',
          is_active: true,
        },
        {
          id: 'token-2',
          token: 'def456',
          expires_at: '2025-02-05T00:00:00Z',
          is_active: true,
        },
      ];

      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              gt: vi.fn().mockReturnValue({
                order: vi.fn().mockResolvedValue({
                  data: mockTokens,
                  error: null,
                }),
              }),
            }),
          }),
        }),
      } as never);

      const result = await getShareTokensForPatient('patient-123');

      expect(result).toHaveLength(2);
      expect(result[0].token).toBe('abc123');
    });

    it('should return empty array on error', async () => {
      const { supabase } = await import('../../lib/supabase');

      vi.mocked(supabase.from).mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            eq: vi.fn().mockReturnValue({
              gt: vi.fn().mockReturnValue({
                order: vi.fn().mockResolvedValue({
                  data: null,
                  error: { message: 'Query error' },
                }),
              }),
            }),
          }),
        }),
      } as never);

      const result = await getShareTokensForPatient('patient-123');

      expect(result).toEqual([]);
    });
  });

  describe('deactivateShareToken', () => {
    it('should deactivate a token successfully', async () => {
      const { supabase } = await import('../../lib/supabase');

      vi.mocked(supabase.rpc).mockResolvedValue({
        data: { success: true },
        error: null,
      } as never);

      const result = await deactivateShareToken('token-id-123');

      expect(result).toBe(true);
      expect(supabase.rpc).toHaveBeenCalledWith('deactivate_share_token', {
        p_token_id: 'token-id-123',
      });
    });

    it('should return false when deactivation fails', async () => {
      const { supabase } = await import('../../lib/supabase');

      vi.mocked(supabase.rpc).mockResolvedValue({
        data: { success: false },
        error: null,
      } as never);

      const result = await deactivateShareToken('token-id-123');

      expect(result).toBe(false);
    });

    it('should return false on RPC error', async () => {
      const { supabase } = await import('../../lib/supabase');

      vi.mocked(supabase.rpc).mockResolvedValue({
        data: null,
        error: { message: 'RPC error' },
      } as never);

      const result = await deactivateShareToken('token-id-123');

      expect(result).toBe(false);
    });
  });
});
