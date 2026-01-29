import { supabase } from '../lib/supabase';

export interface TrendDataPoint {
  date: string;
  displayDate: string;
  weight: number | null;
  intake: number;
  output: number;
  sodium: number;
}

export interface TrendsSummary {
  avgWeight: string;
  totalIntake: number;
  totalOutput: number;
  avgSodium: number;
}

// Fetch trends data for last N days
export async function fetchTrendsData(
  patientId: string,
  days: number = 7
): Promise<{ data: TrendDataPoint[]; error: Error | null }> {
  try {
    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - (days - 1));
    startDate.setHours(0, 0, 0, 0);

    const startTime = startDate.toISOString();
    const endTime = endDate.toISOString();

    // Fetch all relevant logs in parallel
    const [intakeResult, outputResult, vitalsResult] = await Promise.all([
      supabase
        .from('intake_logs')
        .select('logged_at, fluid_ml, sodium_mg')
        .eq('patient_id', patientId)
        .gte('logged_at', startTime)
        .lte('logged_at', endTime),

      supabase
        .from('output_logs')
        .select('logged_at, volume_ml')
        .eq('patient_id', patientId)
        .gte('logged_at', startTime)
        .lte('logged_at', endTime),

      supabase
        .from('vitals_logs')
        .select('logged_at, weight_kg')
        .eq('patient_id', patientId)
        .gte('logged_at', startTime)
        .lte('logged_at', endTime)
        .not('weight_kg', 'is', null)
        .order('logged_at', { ascending: false })
    ]);

    if (intakeResult.error) throw intakeResult.error;
    if (outputResult.error) throw outputResult.error;
    if (vitalsResult.error) throw vitalsResult.error;

    // Initialize data structure for each day
    const dailyData: { [key: string]: TrendDataPoint } = {};

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateKey = date.toISOString().split('T')[0];
      dailyData[dateKey] = {
        date: dateKey,
        displayDate: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        weight: null,
        intake: 0,
        output: 0,
        sodium: 0
      };
    }

    // Aggregate intake data
    (intakeResult.data || []).forEach(row => {
      const dateKey = new Date(row.logged_at).toISOString().split('T')[0];
      if (dailyData[dateKey]) {
        dailyData[dateKey].intake += row.fluid_ml;
        dailyData[dateKey].sodium += row.sodium_mg;
      }
    });

    // Aggregate output data
    (outputResult.data || []).forEach(row => {
      const dateKey = new Date(row.logged_at).toISOString().split('T')[0];
      if (dailyData[dateKey]) {
        dailyData[dateKey].output += row.volume_ml;
      }
    });

    // Get latest weight for each day
    const weightsByDay: { [key: string]: number } = {};
    (vitalsResult.data || []).forEach(row => {
      if (row.weight_kg) {
        const dateKey = new Date(row.logged_at).toISOString().split('T')[0];
        // Only take the first (most recent) weight for each day
        if (!weightsByDay[dateKey]) {
          weightsByDay[dateKey] = Number(row.weight_kg);
        }
      }
    });

    // Apply weights to daily data
    Object.keys(weightsByDay).forEach(dateKey => {
      if (dailyData[dateKey]) {
        dailyData[dateKey].weight = weightsByDay[dateKey];
      }
    });

    return { data: Object.values(dailyData), error: null };
  } catch (error) {
    console.error('Error fetching trends data:', error);
    return { data: [], error: error as Error };
  }
}

// Calculate summary statistics from trend data
export function calculateTrendsSummary(data: TrendDataPoint[]): TrendsSummary {
  const weights = data.filter(d => d.weight !== null).map(d => d.weight as number);
  const avgWeight = weights.length > 0
    ? (weights.reduce((a, b) => a + b, 0) / weights.length).toFixed(1)
    : '--';
  const totalIntake = data.reduce((sum, d) => sum + d.intake, 0);
  const totalOutput = data.reduce((sum, d) => sum + d.output, 0);
  const avgSodium = Math.round(data.reduce((sum, d) => sum + d.sodium, 0) / data.length);

  return { avgWeight, totalIntake, totalOutput, avgSodium };
}
