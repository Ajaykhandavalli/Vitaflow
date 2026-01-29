import { useState, useEffect, useMemo } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer
} from 'recharts';
import { Scale, Droplets, Activity, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { Card } from '../ui/Card';
import { usePatient } from '../../context/PatientContext';
import { useFilter } from '../../context/FilterContext';
import { fetchTrendsData, calculateTrendsSummary, type TrendDataPoint, type TrendsSummary } from '../../services/trendsService';

export function Trends() {
  const { patient, settings, logs, isConnectedToDatabase } = usePatient();
  const { timeRange } = useFilter();
  const [chartData, setChartData] = useState<TrendDataPoint[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Calculate number of days from the filter range
  const filterDays = Math.max(1, Math.round((timeRange.endTime.getTime() - timeRange.startTime.getTime()) / (1000 * 60 * 60 * 24)));
  // If filter is set to current day (1 day), default to 7 days for trends
  const trendDays = filterDays <= 1 ? 7 : filterDays;
  const isUsingDefault = filterDays <= 1;

  const subtitleText = isUsingDefault
    ? 'Analytics for the last 7 days'
    : `Analytics for ${timeRange.startTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${timeRange.endTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} (${filterDays} day${filterDays > 1 ? 's' : ''})`;

  // Fetch trends data from database or compute from local logs
  useEffect(() => {
    async function loadTrendsData() {
      setIsLoading(true);
      setError(null);

      // If not connected to database, compute from local logs
      if (!isConnectedToDatabase) {
        const days: { [key: string]: TrendDataPoint } = {};

        // Initialize days based on trend range
        for (let i = trendDays - 1; i >= 0; i--) {
          const date = new Date();
          date.setDate(date.getDate() - i);
          const dateKey = date.toISOString().split('T')[0];
          days[dateKey] = {
            date: dateKey,
            displayDate: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
            weight: null,
            intake: 0,
            output: 0,
            sodium: 0,
          };
        }

        // Aggregate log data by day
        logs.forEach(log => {
          const logDate = new Date(log.loggedAt);
          const dateKey = logDate.toISOString().split('T')[0];

          if (!days[dateKey]) return;

          if (log.type === 'intake') {
            days[dateKey].intake += log.fluidMl;
            days[dateKey].sodium += log.sodiumMg;
          } else if (log.type === 'output') {
            days[dateKey].output += log.volumeMl;
          } else if (log.type === 'vitals' && log.weightKg && !days[dateKey].weight) {
            days[dateKey].weight = log.weightKg;
          }
        });

        setChartData(Object.values(days));
        setIsLoading(false);
        return;
      }

      // Fetch from database
      const result = await fetchTrendsData(patient.id, trendDays);
      if (result.error) {
        setError(result.error);
      } else {
        setChartData(result.data);
      }
      setIsLoading(false);
    }

    loadTrendsData();
  }, [patient.id, logs, trendDays]);

  // Calculate summary stats
  const summaryStats = useMemo<TrendsSummary>(() => {
    return calculateTrendsSummary(chartData);
  }, [chartData]);

  const handleRefresh = async () => {
    setIsLoading(true);
    setError(null);
    const result = await fetchTrendsData(patient.id, trendDays);
    if (result.error) {
      setError(result.error);
    } else {
      setChartData(result.data);
    }
    setIsLoading(false);
  };

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[var(--color-surface-elevated)] border border-[var(--color-border)] rounded-lg p-3 shadow-lg">
          <p className="text-sm font-medium text-[var(--color-text-primary)] mb-2">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              {entry.name}: {entry.value?.toLocaleString() ?? '--'} {entry.name === 'Weight' ? 'kg' : entry.name === 'Sodium' ? 'mg' : 'ml'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Trends</h1>
          <p className="text-[var(--color-text-secondary)]">{subtitleText}</p>
        </div>
        <Card className="flex flex-col items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-orange-500 animate-spin mb-4" />
          <p className="text-[var(--color-text-secondary)]">Loading trends data...</p>
        </Card>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Trends</h1>
          <p className="text-[var(--color-text-secondary)]">{subtitleText}</p>
        </div>
        <Card className="flex flex-col items-center justify-center py-16">
          <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
          <p className="text-lg font-medium text-[var(--color-text-primary)] mb-2">Failed to load trends</p>
          <p className="text-[var(--color-text-secondary)] mb-4">{error.message}</p>
          <button
            onClick={handleRefresh}
            className="flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Retry
          </button>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[var(--color-text-primary)]">Trends</h1>
          <p className="text-[var(--color-text-secondary)]">{subtitleText}</p>
        </div>
        <button
          onClick={handleRefresh}
          className="p-2 hover:bg-[var(--color-surface-elevated)] rounded-lg transition-colors"
          title="Refresh data"
        >
          <RefreshCw className="w-5 h-5 text-[var(--color-text-secondary)]" />
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="text-center">
          <Scale className="w-6 h-6 text-green-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-[var(--color-text-primary)]">{summaryStats.avgWeight}</p>
          <p className="text-xs text-[var(--color-text-secondary)]">Avg Weight (kg)</p>
        </Card>
        <Card className="text-center">
          <Droplets className="w-6 h-6 text-blue-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-[var(--color-text-primary)]">{summaryStats.totalIntake.toLocaleString()}</p>
          <p className="text-xs text-[var(--color-text-secondary)]">Total Intake (ml)</p>
        </Card>
        <Card className="text-center">
          <Droplets className="w-6 h-6 text-red-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-[var(--color-text-primary)]">{summaryStats.totalOutput.toLocaleString()}</p>
          <p className="text-xs text-[var(--color-text-secondary)]">Total Output (ml)</p>
        </Card>
        <Card className="text-center">
          <Activity className="w-6 h-6 text-yellow-500 mx-auto mb-2" />
          <p className="text-2xl font-bold text-[var(--color-text-primary)]">{summaryStats.avgSodium.toLocaleString()}</p>
          <p className="text-xs text-[var(--color-text-secondary)]">Avg Sodium (mg/day)</p>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weight Trend - Line Chart */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Scale className="w-5 h-5 text-green-500" />
            <h3 className="font-semibold text-[var(--color-text-primary)]">Weight Trend</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis
                  dataKey="displayDate"
                  tick={{ fontSize: 10, fill: 'var(--color-text-secondary)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[
                    (dataMin: number) => Math.floor(Math.min(dataMin, settings.targetDryWeightKg) - 2),
                    (dataMax: number) => Math.ceil(Math.max(dataMax, settings.targetDryWeightKg) + 2)
                  ]}
                  tick={{ fontSize: 10, fill: 'var(--color-text-secondary)' }}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                {/* Target Weight Reference Line */}
                <Line
                  type="monotone"
                  dataKey={() => settings.targetDryWeightKg}
                  name="Target"
                  stroke="#94a3b8"
                  strokeDasharray="5 5"
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="weight"
                  name="Weight"
                  stroke="#22c55e"
                  strokeWidth={2}
                  dot={{ fill: '#22c55e', strokeWidth: 2 }}
                  connectNulls
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)] mt-2 text-center">
            Target: {settings.targetDryWeightKg} kg (dashed line)
          </p>
        </Card>

        {/* Fluid Balance - Bar Chart */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Droplets className="w-5 h-5 text-blue-500" />
            <h3 className="font-semibold text-[var(--color-text-primary)]">Fluid Balance</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis
                  dataKey="displayDate"
                  tick={{ fontSize: 10, fill: 'var(--color-text-secondary)' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: 'var(--color-text-secondary)' }}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="intake" name="Intake" fill="#f97316" radius={[4, 4, 0, 0]} />
                <Bar dataKey="output" name="Output" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-2">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-orange-500" />
              <span className="text-xs text-[var(--color-text-secondary)]">Intake (ml)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded bg-red-500" />
              <span className="text-xs text-[var(--color-text-secondary)]">Output (ml)</span>
            </div>
          </div>
        </Card>

        {/* Sodium Intake - Line Chart */}
        <Card className="lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-5 h-5 text-yellow-500" />
            <h3 className="font-semibold text-[var(--color-text-primary)]">Sodium Intake</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis
                  dataKey="displayDate"
                  tick={{ fontSize: 10, fill: 'var(--color-text-secondary)' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, (dataMax: number) => Math.max(dataMax, settings.maxSodiumMg) * 1.1]}
                  tick={{ fontSize: 10, fill: 'var(--color-text-secondary)' }}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} />
                {/* Max Sodium Reference Line */}
                <Line
                  type="monotone"
                  dataKey={() => settings.maxSodiumMg}
                  name="Max Limit"
                  stroke="#ef4444"
                  strokeDasharray="5 5"
                  dot={false}
                />
                <Bar
                  dataKey="sodium"
                  name="Sodium"
                  fill="#eab308"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-[var(--color-text-secondary)] mt-2 text-center">
            Maximum daily limit: {settings.maxSodiumMg.toLocaleString()} mg (dashed red line)
          </p>
        </Card>
      </div>
    </div>
  );
}
