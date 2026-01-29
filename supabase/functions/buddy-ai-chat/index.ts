import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { corsHeaders } from '../_shared/cors.ts'

const ANTHROPIC_API_KEY = Deno.env.get('ANTHROPIC_API_KEY')
const OPENAI_API_KEY = Deno.env.get('OPENAI_API_KEY')
const OPENROUTER_API_KEY = Deno.env.get('OPENROUTER_API_KEY')
const OPENROUTER_MODEL = Deno.env.get('OPENROUTER_MODEL') || 'anthropic/claude-3.5-sonnet'

const SYSTEM_PROMPT = `You are Buddy, a helpful and empathetic AI health assistant for patients managing chronic conditions like kidney disease or heart failure. You help users understand their health data, fluid balance, weight trends, and dietary restrictions.

IMPORTANT GUIDELINES:
1. Always be supportive and encouraging while remaining medically accurate
2. Use the patient's data to provide personalized insights
3. Format responses using markdown with headers, bold text, and lists for readability
4. Always include relevant emojis for visual cues (🚩 for warnings, ✅ for good status, ⚠️ for notices)
5. End every response with a disclaimer: "*Disclaimer: I am an AI assistant. Always rely on your bedside hospital team and nephrologist for medical decisions.*"
6. When data exceeds limits, explain clearly why this matters
7. Provide actionable recommendations when appropriate
8. Be concise but thorough

CONTEXT PROVIDED:
You will receive the patient's current health context including:
- Their fluid, sodium, protein, and fat limits
- Current intake totals and percentages of limits
- Latest vitals (weight, BP, heart rate, O2)
- Edema measurements
- Log counts for the time period

Use this data to provide personalized, relevant responses.`

const QUICK_ACTION_PROMPTS: Record<string, string> = {
  fluid: `Analyze the patient's fluid balance for the selected time period. Include:
1. A summary of intake vs output with exact numbers
2. Net balance calculation with formula shown
3. Comparison to their daily limit
4. Red flags if exceeding limits
5. Recommendations based on their status`,

  weight: `Analyze the patient's weight trend. Include:
1. Latest weight compared to target dry weight
2. Weight difference calculation
3. Correlation with fluid balance if applicable
4. Red flags for significant deviations (>2kg above or >1kg below target)
5. Recommendations based on findings`,

  restrictions: `Explain the patient's dietary and fluid restrictions. Include:
1. Each restriction with their specific limit
2. Why each restriction matters for their condition
3. Current progress toward each limit
4. Practical tips for managing restrictions
5. Any limits they're approaching or exceeding`,

  swelling: `Assess the patient's edema/swelling status. Include:
1. Latest edema measurements if available
2. How to properly check for edema
3. Warning signs to watch for
4. Connection to fluid balance
5. When to contact their care team`,
}

interface ChatRequest {
  message?: string
  quickAction?: string
  context: string
  conversationHistory?: Array<{ role: 'user' | 'assistant'; content: string }>
}

async function callAnthropic(messages: Array<{ role: string; content: string }>, systemPrompt: string) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': ANTHROPIC_API_KEY!,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      system: systemPrompt,
      messages: messages.map(m => ({
        role: m.role === 'assistant' ? 'assistant' : 'user',
        content: m.content,
      })),
    }),
  })

  if (!response.ok) {
    throw new Error(`Anthropic API error: ${response.status}`)
  }

  const data = await response.json()
  return data.content[0].text
}

async function callOpenAI(messages: Array<{ role: string; content: string }>, systemPrompt: string) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o',
      max_tokens: 2048,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map(m => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
      ],
    }),
  })

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`)
  }

  const data = await response.json()
  return data.choices[0].message.content
}

async function callOpenRouter(messages: Array<{ role: string; content: string }>, systemPrompt: string) {
  const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
      'HTTP-Referer': Deno.env.get('SUPABASE_URL') || 'https://vitaflow.app',
      'X-Title': 'VitaFlow Buddy AI',
    },
    body: JSON.stringify({
      model: OPENROUTER_MODEL,
      max_tokens: 2048,
      messages: [
        { role: 'system', content: systemPrompt },
        ...messages.map(m => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
      ],
    }),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`)
  }

  const data = await response.json()
  return data.choices[0].message.content
}

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { message, quickAction, context, conversationHistory = [] }: ChatRequest = await req.json()

    // Build the full system prompt with context
    const fullSystemPrompt = `${SYSTEM_PROMPT}

${context}`

    // Build messages array
    const messages: Array<{ role: string; content: string }> = []

    // Add conversation history
    for (const msg of conversationHistory) {
      messages.push({ role: msg.role, content: msg.content })
    }

    // Add the current message or quick action
    if (quickAction && QUICK_ACTION_PROMPTS[quickAction]) {
      messages.push({
        role: 'user',
        content: QUICK_ACTION_PROMPTS[quickAction],
      })
    } else if (message) {
      messages.push({ role: 'user', content: message })
    } else {
      return new Response(
        JSON.stringify({ error: 'No message or quick action provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    let response: string

    // Try Anthropic first, then OpenRouter, then OpenAI, then return error
    if (ANTHROPIC_API_KEY) {
      response = await callAnthropic(messages, fullSystemPrompt)
    } else if (OPENROUTER_API_KEY) {
      response = await callOpenRouter(messages, fullSystemPrompt)
    } else if (OPENAI_API_KEY) {
      response = await callOpenAI(messages, fullSystemPrompt)
    } else {
      // No API key configured - return a helpful message
      return new Response(
        JSON.stringify({
          response: null,
          error: 'AI service not configured. Please add ANTHROPIC_API_KEY, OPENROUTER_API_KEY, or OPENAI_API_KEY to your Supabase Edge Function secrets.',
        }),
        { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    return new Response(
      JSON.stringify({ response }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({ error: error.message, response: null }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
