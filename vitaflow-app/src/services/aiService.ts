import { supabase } from '../lib/supabase';
import type { Log, IntakeLog, OutputLog, VitalsLog, PatientSettings } from '../types';

interface AIContext {
  settings: PatientSettings;
  logs: Log[];
  timeRange: {
    startTime: string;
    endTime: string;
  };
}

interface AIResponse {
  content: string;
  error: Error | null;
}

// Build context summary for AI from patient data
function buildContextSummary(context: AIContext): string {
  const { settings, logs, timeRange } = context;

  const intakeLogs = logs.filter((log): log is IntakeLog => log.type === 'intake');
  const outputLogs = logs.filter((log): log is OutputLog => log.type === 'output');
  const vitalsLogs = logs.filter((log): log is VitalsLog => log.type === 'vitals');

  const totalIntake = intakeLogs.reduce((sum, log) => sum + log.fluidMl, 0);
  const totalOutput = outputLogs.reduce((sum, log) => sum + log.volumeMl, 0);
  const netBalance = totalIntake - totalOutput;
  const totalSodium = intakeLogs.reduce((sum, log) => sum + log.sodiumMg, 0);
  const totalProtein = intakeLogs.reduce((sum, log) => sum + log.proteinG, 0);
  const totalFat = intakeLogs.reduce((sum, log) => sum + log.fatG, 0);
  const totalCalories = intakeLogs.reduce((sum, log) => sum + log.calories, 0);

  const latestVitals = vitalsLogs[0];
  const latestWeight = latestVitals?.weightKg;
  const latestBP = latestVitals?.bloodPressureSystolic && latestVitals?.bloodPressureDiastolic
    ? `${latestVitals.bloodPressureSystolic}/${latestVitals.bloodPressureDiastolic}`
    : null;

  return `
Patient Health Context (${new Date(timeRange.startTime).toLocaleDateString()} - ${new Date(timeRange.endTime).toLocaleDateString()}):

RESTRICTIONS/LIMITS:
- Max Fluid: ${settings.maxFluidMl} ml/day
- Max Sodium: ${settings.maxSodiumMg} mg/day
- Max Protein: ${settings.maxProteinG} g/day
- Max Fat: ${settings.maxFatG} g/day
- Target Dry Weight: ${settings.targetDryWeightKg} kg

CURRENT INTAKE TOTALS:
- Fluid Intake: ${totalIntake} ml (${((totalIntake / settings.maxFluidMl) * 100).toFixed(0)}% of limit)
- Fluid Output: ${totalOutput} ml
- Net Fluid Balance: ${netBalance >= 0 ? '+' : ''}${netBalance} ml
- Sodium: ${totalSodium} mg (${((totalSodium / settings.maxSodiumMg) * 100).toFixed(0)}% of limit)
- Protein: ${totalProtein.toFixed(1)} g (${((totalProtein / settings.maxProteinG) * 100).toFixed(0)}% of limit)
- Fat: ${totalFat.toFixed(1)} g (${((totalFat / settings.maxFatG) * 100).toFixed(0)}% of limit)
- Calories: ${totalCalories}

LATEST VITALS:
- Weight: ${latestWeight ? `${latestWeight} kg (${latestWeight > settings.targetDryWeightKg ? '+' : ''}${(latestWeight - settings.targetDryWeightKg).toFixed(1)} kg from target)` : 'Not recorded'}
- Blood Pressure: ${latestBP || 'Not recorded'}
- Heart Rate: ${latestVitals?.heartRate ? `${latestVitals.heartRate} bpm` : 'Not recorded'}
- O2 Saturation: ${latestVitals?.o2Saturation ? `${latestVitals.o2Saturation}%` : 'Not recorded'}

EDEMA MEASUREMENTS:
- Left Calf: ${latestVitals?.leftCalfCm ? `${latestVitals.leftCalfCm} cm` : 'Not recorded'}
- Right Calf: ${latestVitals?.rightCalfCm ? `${latestVitals.rightCalfCm} cm` : 'Not recorded'}
- Left Thigh: ${latestVitals?.leftThighCm ? `${latestVitals.leftThighCm} cm` : 'Not recorded'}
- Right Thigh: ${latestVitals?.rightThighCm ? `${latestVitals.rightThighCm} cm` : 'Not recorded'}

LOG COUNTS:
- Intake entries: ${intakeLogs.length}
- Output entries: ${outputLogs.length}
- Vitals entries: ${vitalsLogs.length}
`.trim();
}

// Generate AI response using Edge Function
export async function generateAIResponse(
  message: string,
  context: AIContext,
  conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>
): Promise<AIResponse> {
  try {
    const contextSummary = buildContextSummary(context);

    // Call the Edge Function
    const { data, error } = await supabase.functions.invoke('buddy-ai-chat', {
      body: {
        message,
        context: contextSummary,
        conversationHistory: conversationHistory.slice(-10), // Last 10 messages for context
      },
    });

    if (error) {
      console.error('Edge function error:', error);
      // Fall back to local response generation
      return {
        content: generateLocalResponse(message, context),
        error: null,
      };
    }

    return {
      content: data.response || generateLocalResponse(message, context),
      error: null,
    };
  } catch (error) {
    console.error('AI service error:', error);
    // Fall back to local response generation
    return {
      content: generateLocalResponse(message, context),
      error: null,
    };
  }
}

// Generate quick action response (for predefined topics)
export async function generateQuickActionResponse(
  topic: string,
  context: AIContext
): Promise<AIResponse> {
  try {
    const contextSummary = buildContextSummary(context);

    // Call the Edge Function with quick action
    const { data, error } = await supabase.functions.invoke('buddy-ai-chat', {
      body: {
        quickAction: topic,
        context: contextSummary,
      },
    });

    if (error) {
      console.error('Edge function error:', error);
      return {
        content: generateLocalQuickActionResponse(topic, context),
        error: null,
      };
    }

    return {
      content: data.response || generateLocalQuickActionResponse(topic, context),
      error: null,
    };
  } catch (error) {
    console.error('AI service error:', error);
    return {
      content: generateLocalQuickActionResponse(topic, context),
      error: null,
    };
  }
}

// Local fallback response generation (when Edge Function unavailable)
function generateLocalResponse(message: string, context: AIContext): string {
  return `I understand you're asking about: "${message}"

Based on your current health data, I can see you have:
- Net fluid balance: ${calculateNetFluidBalance(context.logs)} ml
- Recent log entries for the selected time period

I'm here to help you understand your health data. You can ask me about:
- Your fluid balance
- Weight trends
- Dietary restrictions
- Signs and symptoms to watch for

---
*Disclaimer: I am an AI assistant. Always rely on your bedside hospital team and nephrologist for medical decisions.*`;
}

// Local fallback for quick actions
function generateLocalQuickActionResponse(topic: string, context: AIContext): string {
  const { settings, logs } = context;

  const intakeLogs = logs.filter((log): log is IntakeLog => log.type === 'intake');
  const outputLogs = logs.filter((log): log is OutputLog => log.type === 'output');
  const vitalsLogs = logs.filter((log): log is VitalsLog => log.type === 'vitals');

  const totalIntake = intakeLogs.reduce((sum, log) => sum + log.fluidMl, 0);
  const totalOutput = outputLogs.reduce((sum, log) => sum + log.volumeMl, 0);
  const netBalance = totalIntake - totalOutput;
  const totalSodium = intakeLogs.reduce((sum, log) => sum + log.sodiumMg, 0);

  const latestWeight = vitalsLogs.find(v => v.weightKg)?.weightKg;
  const weightDiff = latestWeight ? (latestWeight - settings.targetDryWeightKg).toFixed(1) : null;

  switch (topic) {
    case 'fluid':
      return `### Fluid Balance Analysis

Based on your logs for the selected period:

**Summary:**
- Total Fluid Intake: **${totalIntake.toLocaleString()} ml**
- Total Fluid Output: **${totalOutput.toLocaleString()} ml**
- **Net Balance: ${netBalance >= 0 ? '+' : ''}${netBalance.toLocaleString()} ml**

${netBalance > settings.maxFluidMl ? `
🚩 **Red Flag**: Your net fluid balance exceeds your daily limit of ${settings.maxFluidMl.toLocaleString()} ml.

**Calculation:**
\`Daily Balance = Intake - Output\`
\`${totalIntake.toLocaleString()} - ${totalOutput.toLocaleString()} = ${netBalance >= 0 ? '+' : ''}${netBalance.toLocaleString()} ml\`

**Recommendation:** Please monitor for signs of fluid overload such as swelling, shortness of breath, or rapid weight gain.
` : `
✅ Your fluid balance appears to be within acceptable limits.
`}

---
*Disclaimer: I am an AI assistant. Always rely on your bedside hospital team and nephrologist for medical decisions.*`;

    case 'weight':
      if (!latestWeight) {
        return `### Weight Trend Analysis

🚩 **Red Flag**: No weight data recorded for the selected period.

### #1: The Missing Weight Data

Daily weight monitoring is **critical** for patients managing fluid balance. Missing weight data makes it impossible to:
- Track fluid retention
- Adjust medication dosages
- Identify early signs of complications

**Recommendation:** Please weigh yourself every morning after voiding and before eating.

---
*Disclaimer: I am an AI assistant. Always rely on your bedside hospital team and nephrologist for medical decisions.*`;
      }

      return `### Weight Trend Analysis

Based on your latest vitals:

**Current Status:**
- Latest Weight: **${latestWeight} kg**
- Target Dry Weight: **${settings.targetDryWeightKg} kg**
- Difference: **${weightDiff && parseFloat(weightDiff) >= 0 ? '+' : ''}${weightDiff} kg**

${weightDiff && parseFloat(weightDiff) > 2 ? `
🚩 **Red Flag**: You are ${weightDiff} kg above your target dry weight.

This may indicate fluid retention. Combined with your fluid balance of ${netBalance >= 0 ? '+' : ''}${netBalance.toLocaleString()} ml, this warrants attention.

**Recommendation:** Contact your care team if you experience:
- Swelling in legs, ankles, or feet
- Shortness of breath
- Difficulty lying flat
` : parseFloat(weightDiff || '0') < -1 ? `
⚠️ **Notice**: You are ${Math.abs(parseFloat(weightDiff || '0'))} kg below your target dry weight.

**Recommendation:** Ensure adequate nutrition and hydration within your limits.
` : `
✅ Your weight is within 1 kg of your target dry weight. Well managed!
`}

---
*Disclaimer: I am an AI assistant. Always rely on your bedside hospital team and nephrologist for medical decisions.*`;

    case 'restrictions':
      return `### Understanding Your Restrictions

Based on your configured settings, here are your daily limits:

**Fluid Restriction:**
- Maximum: **${settings.maxFluidMl.toLocaleString()} ml/day**
- *Why:* Limiting fluid intake helps prevent fluid overload between dialysis sessions or in heart/kidney failure.

**Sodium Restriction:**
- Maximum: **${settings.maxSodiumMg.toLocaleString()} mg/day**
- Current intake: **${totalSodium.toLocaleString()} mg** ${totalSodium > settings.maxSodiumMg ? '🚩 (exceeds limit)' : '✅'}
- *Why:* Sodium causes water retention and increases thirst, making fluid restrictions harder.

**Protein Limit:**
- Maximum: **${settings.maxProteinG} g/day**
- *Why:* In kidney disease, limiting protein can reduce the workload on kidneys and slow disease progression.

**Fat Limit:**
- Maximum: **${settings.maxFatG} g/day**
- *Why:* Managing fat intake supports cardiovascular health, often compromised in kidney patients.

**Tips:**
1. Read nutrition labels carefully
2. Cook at home when possible
3. Measure portions consistently
4. Use herbs and spices instead of salt

---
*Disclaimer: I am an AI assistant. Always rely on your bedside hospital team and nephrologist for medical decisions.*`;

    case 'swelling':
      const latestEdema = vitalsLogs.find(v => v.leftCalfCm || v.rightCalfCm || v.leftThighCm || v.rightThighCm);

      return `### Swelling Assessment

${latestEdema ? `
**Latest Measurements:**
- Left Calf: ${latestEdema.leftCalfCm ?? 'Not recorded'} cm
- Right Calf: ${latestEdema.rightCalfCm ?? 'Not recorded'} cm
- Left Thigh: ${latestEdema.leftThighCm ?? 'Not recorded'} cm
- Right Thigh: ${latestEdema.rightThighCm ?? 'Not recorded'} cm
` : `
⚠️ No recent edema measurements found.
`}

**How to Check for Edema:**
1. Press firmly on your shin for 5 seconds
2. Release and observe if an indent remains
3. Note if the area feels tight or shiny

**When to Be Concerned:**
🚩 Sudden increase in measurements (>1 cm from baseline)
🚩 New swelling in areas that were previously normal
🚩 Swelling accompanied by shortness of breath
🚩 Asymmetric swelling (one leg much larger than other)

**Current Fluid Status:**
Net balance: ${netBalance >= 0 ? '+' : ''}${netBalance.toLocaleString()} ml
${netBalance > settings.maxFluidMl ? '🚩 Exceeding fluid limit may worsen swelling.' : ''}

**Recommendation:** Take daily measurements at the same time each day for accurate tracking.

---
*Disclaimer: I am an AI assistant. Always rely on your bedside hospital team and nephrologist for medical decisions.*`;

    default:
      return `I'm here to help you understand your health data. You can ask me about:
- Your fluid balance
- Weight trends
- Dietary restrictions
- Signs and symptoms to watch for

---
*Disclaimer: I am an AI assistant. Always rely on your bedside hospital team and nephrologist for medical decisions.*`;
  }
}

// Helper function to calculate net fluid balance
function calculateNetFluidBalance(logs: Log[]): number {
  const intakeLogs = logs.filter((log): log is IntakeLog => log.type === 'intake');
  const outputLogs = logs.filter((log): log is OutputLog => log.type === 'output');

  const totalIntake = intakeLogs.reduce((sum, log) => sum + log.fluidMl, 0);
  const totalOutput = outputLogs.reduce((sum, log) => sum + log.volumeMl, 0);

  return totalIntake - totalOutput;
}
