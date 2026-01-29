import { describe, it, expect, vi, beforeEach } from 'vitest';
import { generateAIResponse, generateQuickActionResponse } from '../aiService';
import type { PatientSettings, Log, IntakeLog, OutputLog, VitalsLog } from '../../types';

// Mock the supabase client
vi.mock('../../lib/supabase', () => ({
  supabase: {
    functions: {
      invoke: vi.fn(),
    },
  },
}));

import { supabase } from '../../lib/supabase';

describe('aiService', () => {
  const mockSettings: PatientSettings = {
    id: 'settings-1',
    patientId: 'patient-1',
    maxFluidMl: 1500,
    maxSodiumMg: 2000,
    maxProteinG: 60,
    maxFatG: 65,
    targetDryWeightKg: 70,
  };

  const mockIntakeLog: IntakeLog = {
    id: 'intake-1',
    patientId: 'patient-1',
    type: 'intake',
    itemName: 'Water',
    fluidMl: 250,
    sodiumMg: 0,
    proteinG: 0,
    fatG: 0,
    calories: 0,
    aiEstimated: false,
    loggedAt: new Date('2024-01-15T10:00:00'),
  };

  const mockOutputLog: OutputLog = {
    id: 'output-1',
    patientId: 'patient-1',
    type: 'output',
    outputType: 'urine',
    volumeMl: 300,
    loggedAt: new Date('2024-01-15T11:00:00'),
  };

  const mockVitalsLog: VitalsLog = {
    id: 'vitals-1',
    patientId: 'patient-1',
    type: 'vitals',
    weightKg: 72,
    bloodPressureSystolic: 120,
    bloodPressureDiastolic: 80,
    heartRate: 75,
    o2Saturation: 98,
    leftCalfCm: 35,
    rightCalfCm: 35,
    leftThighCm: 50,
    rightThighCm: 50,
    loggedAt: new Date('2024-01-15T08:00:00'),
  };

  const mockLogs: Log[] = [mockIntakeLog, mockOutputLog, mockVitalsLog];

  const mockContext = {
    settings: mockSettings,
    logs: mockLogs,
    timeRange: {
      startTime: '2024-01-15T00:00:00.000Z',
      endTime: '2024-01-15T23:59:59.999Z',
    },
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('generateAIResponse', () => {
    it('should call edge function with correct parameters', async () => {
      const mockResponse = { data: { response: 'AI response content' } };
      vi.mocked(supabase.functions.invoke).mockResolvedValue(mockResponse);

      const result = await generateAIResponse(
        'What is my fluid balance?',
        mockContext,
        []
      );

      expect(supabase.functions.invoke).toHaveBeenCalledWith('buddy-ai-chat', {
        body: expect.objectContaining({
          message: 'What is my fluid balance?',
          context: expect.any(String),
          conversationHistory: [],
        }),
      });

      expect(result.content).toBe('AI response content');
      expect(result.error).toBeNull();
    });

    it('should include conversation history (last 10 messages)', async () => {
      const mockResponse = { data: { response: 'AI response' } };
      vi.mocked(supabase.functions.invoke).mockResolvedValue(mockResponse);

      const history = Array.from({ length: 15 }, (_, i) => ({
        role: (i % 2 === 0 ? 'user' : 'assistant') as 'user' | 'assistant',
        content: `Message ${i}`,
      }));

      await generateAIResponse('Test message', mockContext, history);

      expect(supabase.functions.invoke).toHaveBeenCalledWith('buddy-ai-chat', {
        body: expect.objectContaining({
          conversationHistory: expect.arrayContaining([]),
        }),
      });

      const callArgs = vi.mocked(supabase.functions.invoke).mock.calls[0][1];
      expect(callArgs?.body.conversationHistory.length).toBe(10);
    });

    it('should fallback to local response on edge function error', async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: null,
        error: new Error('Edge function error')
      });

      const result = await generateAIResponse('Test message', mockContext, []);

      expect(result.content).toContain('Test message');
      expect(result.content).toContain('Net fluid balance');
      expect(result.error).toBeNull();
    });

    it('should fallback to local response on exception', async () => {
      vi.mocked(supabase.functions.invoke).mockRejectedValue(new Error('Network error'));

      const result = await generateAIResponse('Test message', mockContext, []);

      expect(result.content).toContain('I understand you\'re asking about');
      expect(result.error).toBeNull();
    });

    it('should use edge function response when available', async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: { response: 'Edge function response' },
      });

      const result = await generateAIResponse('Test message', mockContext, []);

      expect(result.content).toBe('Edge function response');
    });

    it('should fallback when edge function returns empty response', async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: { response: null },
      });

      const result = await generateAIResponse('Test message', mockContext, []);

      expect(result.content).toContain('I understand you\'re asking about');
    });
  });

  describe('generateQuickActionResponse', () => {
    it('should call edge function for fluid quick action', async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: { response: 'Fluid balance analysis' },
      });

      const result = await generateQuickActionResponse('fluid', mockContext);

      expect(supabase.functions.invoke).toHaveBeenCalledWith('buddy-ai-chat', {
        body: expect.objectContaining({
          quickAction: 'fluid',
          context: expect.any(String),
        }),
      });

      expect(result.content).toBe('Fluid balance analysis');
      expect(result.error).toBeNull();
    });

    it('should call edge function for weight quick action', async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: { response: 'Weight trend analysis' },
      });

      const result = await generateQuickActionResponse('weight', mockContext);

      expect(supabase.functions.invoke).toHaveBeenCalledWith('buddy-ai-chat', {
        body: expect.objectContaining({
          quickAction: 'weight',
        }),
      });

      expect(result.content).toBe('Weight trend analysis');
    });

    it('should fallback to local fluid response on error', async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: null,
        error: new Error('Edge function error'),
      });

      const result = await generateQuickActionResponse('fluid', mockContext);

      expect(result.content).toContain('Fluid Balance Analysis');
      expect(result.content).toContain('Total Fluid Intake');
      expect(result.content).toContain('250'); // mockIntakeLog fluid amount
    });

    it('should fallback to local weight response with data', async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: null,
        error: new Error('Edge function error'),
      });

      const result = await generateQuickActionResponse('weight', mockContext);

      expect(result.content).toContain('Weight Trend Analysis');
      expect(result.content).toContain('72 kg'); // mockVitalsLog weight
      expect(result.content).toContain('70 kg'); // target dry weight
    });

    it('should handle weight quick action with no weight data', async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: null,
        error: new Error('Edge function error'),
      });

      const contextWithNoWeight = {
        ...mockContext,
        logs: [mockIntakeLog, mockOutputLog],
      };

      const result = await generateQuickActionResponse('weight', contextWithNoWeight);

      expect(result.content).toContain('No weight data recorded');
      expect(result.content).toContain('Red Flag');
    });

    it('should fallback to local restrictions response', async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: null,
        error: new Error('Edge function error'),
      });

      const result = await generateQuickActionResponse('restrictions', mockContext);

      expect(result.content).toContain('Understanding Your Restrictions');
      expect(result.content).toContain('1,500 ml/day'); // maxFluidMl
      expect(result.content).toContain('2,000 mg/day'); // maxSodiumMg
    });

    it('should fallback to local swelling response', async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: null,
        error: new Error('Edge function error'),
      });

      const result = await generateQuickActionResponse('swelling', mockContext);

      expect(result.content).toContain('Swelling Assessment');
      expect(result.content).toContain('Latest Measurements');
      expect(result.content).toContain('35 cm'); // calf measurement
    });

    it('should handle swelling quick action with no edema data', async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: null,
        error: new Error('Edge function error'),
      });

      const contextWithNoEdema = {
        ...mockContext,
        logs: [mockIntakeLog, mockOutputLog],
      };

      const result = await generateQuickActionResponse('swelling', contextWithNoEdema);

      expect(result.content).toContain('No recent edema measurements found');
    });

    it('should handle unknown quick action', async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: null,
        error: new Error('Edge function error'),
      });

      const result = await generateQuickActionResponse('unknown', mockContext);

      expect(result.content).toContain('I\'m here to help you understand your health data');
    });

    it('should include disclaimer in all local responses', async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: null,
        error: new Error('Edge function error'),
      });

      const fluidResult = await generateQuickActionResponse('fluid', mockContext);
      const weightResult = await generateQuickActionResponse('weight', mockContext);
      const restrictionsResult = await generateQuickActionResponse('restrictions', mockContext);
      const swellingResult = await generateQuickActionResponse('swelling', mockContext);

      expect(fluidResult.content).toContain('Disclaimer');
      expect(weightResult.content).toContain('Disclaimer');
      expect(restrictionsResult.content).toContain('Disclaimer');
      expect(swellingResult.content).toContain('Disclaimer');
    });

    it('should flag exceeding fluid limit in local response', async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: null,
        error: new Error('Edge function error'),
      });

      // Create logs that exceed the fluid limit
      const highIntakeLogs: IntakeLog[] = Array.from({ length: 10 }, (_, i) => ({
        id: `intake-${i}`,
        patientId: 'patient-1',
        type: 'intake' as const,
        itemName: 'Water',
        fluidMl: 200, // 200ml * 10 = 2000ml (exceeds 1500ml limit)
        sodiumMg: 0,
        proteinG: 0,
        fatG: 0,
        calories: 0,
        aiEstimated: false,
        loggedAt: new Date('2024-01-15T10:00:00'),
      }));

      const contextWithHighIntake = {
        ...mockContext,
        logs: [...highIntakeLogs, mockOutputLog],
      };

      const result = await generateQuickActionResponse('fluid', contextWithHighIntake);

      expect(result.content).toContain('Red Flag');
      expect(result.content).toContain('exceeds');
    });
  });

  describe('context building', () => {
    it('should correctly calculate net fluid balance', async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: null,
        error: new Error('Edge function error'),
      });

      // 250ml intake - 300ml output = -50ml balance
      const result = await generateQuickActionResponse('fluid', mockContext);

      expect(result.content).toContain('-50'); // net balance
    });

    it('should handle empty logs array', async () => {
      vi.mocked(supabase.functions.invoke).mockResolvedValue({
        data: null,
        error: new Error('Edge function error'),
      });

      const emptyContext = {
        ...mockContext,
        logs: [],
      };

      const result = await generateQuickActionResponse('fluid', emptyContext);

      expect(result.content).toContain('0');
      expect(result.error).toBeNull();
    });
  });
});
