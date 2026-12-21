/**
 * Vercel Serverless Function: POST /api/ai
 * Keeps GROQ_API_KEY and GEMINI_API_KEY strictly on the server.
 * Also accepts VITE_GROQ_API_KEY / VITE_GEMINI_API_KEY during migration.
 */

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

const sanitizeGeminiHistory = (history: ChatMessage[]) => {
  const filtered = history
    .filter(h => (h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string' && h.content.trim())
    .map(h => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: h.content.trim() }],
    }));

  const firstUserIdx = filtered.findIndex(item => item.role === 'user');
  if (firstUserIdx === -1) return [];

  const normalized: typeof filtered = [];
  for (const item of filtered.slice(firstUserIdx)) {
    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === item.role) {
      prev.parts[0].text += `\n\n${item.parts[0].text}`;
    } else {
      normalized.push(item);
    }
  }
  // Last entry before the new user prompt must be a 'model' turn
  if (normalized.length > 0 && normalized[normalized.length - 1].role === 'user') {
    normalized.pop();
  }
  return normalized;
};

const callGroq = async (
  apiKey: string,
  prompt: string,
  systemPrompt?: string,
  history: ChatMessage[] = []
): Promise<string> => {
  const messages: Array<{ role: string; content: string }> = [];
  if (systemPrompt && systemPrompt.trim()) {
    messages.push({ role: 'system', content: systemPrompt.trim() });
  }
  for (const h of history) {
    if ((h.role === 'user' || h.role === 'assistant') && typeof h.content === 'string' && h.content.trim()) {
      messages.push({ role: h.role, content: h.content.trim() });
    }
  }
  messages.push({ role: 'user', content: prompt });

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'qwen/qwen3.8-27b',
      messages,
      max_tokens: 1500,
    }),
    signal: AbortSignal.timeout(12000),
  });

  const data: any = await response.json();
  if (!response.ok || data?.error) {
    throw new Error(data?.error?.message || `Groq HTTP ${response.status}`);
  }
  const text = data?.choices?.[0]?.message?.content;
  if (!text || !text.trim()) {
    throw new Error('Groq returned an empty response');
  }
  return text.trim();
};

const callGemini = async (
  apiKey: string,
  prompt: string,
  systemPrompt?: string,
  history: ChatMessage[] = []
): Promise<string> => {
  const contents = [
    ...sanitizeGeminiHistory(history),
    { role: 'user', parts: [{ text: prompt }] },
  ];

  const payload: Record<string, any> = {
    contents,
    generationConfig: {
      maxOutputTokens: 2048,
    },
  };
  if (systemPrompt && systemPrompt.trim()) {
    payload.systemInstruction = { parts: [{ text: systemPrompt.trim() }] };
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    }
  );

  const data: any = await response.json();
  if (!response.ok || data?.error) {
    throw new Error(data?.error?.message || `Gemini HTTP ${response.status}`);
  }

  // Join ALL non-thought text parts so multi-part replies never get cut off
  const parts: any[] = data?.candidates?.[0]?.content?.parts || [];
  const text = parts
    .filter(p => !p?.thought && typeof p?.text === 'string')
    .map(p => p.text)
    .join('')
    .trim();

  if (!text) {
    throw new Error('Gemini returned an empty response');
  }
  return text;
};

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body: any = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON body' });
    }
  }

  const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
  const systemPrompt = typeof body?.systemPrompt === 'string' ? body.systemPrompt : undefined;
  const history: ChatMessage[] = Array.isArray(body?.history) ? body.history.slice(-20) : [];

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  const geminiKey = (process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '').trim();
  const groqKey = (process.env.GROQ_API_KEY || process.env.VITE_GROQ_API_KEY || '').trim();

  if (!geminiKey && !groqKey) {
    return res.status(500).json({
      error: 'Missing server AI keys. Add GEMINI_API_KEY and/or GROQ_API_KEY in Vercel Environment Variables and redeploy.',
    });
  }

  const errors: string[] = [];

  if (geminiKey) {
    try {
      const text = await callGemini(geminiKey, prompt, systemPrompt, history);
      return res.status(200).json({ text, provider: 'gemini' });
    } catch (err: any) {
      errors.push(`Gemini: ${err?.message || String(err)}`);
    }
  }

  if (groqKey) {
    try {
      const text = await callGroq(groqKey, prompt, systemPrompt, history);
      return res.status(200).json({ text, provider: 'groq' });
    } catch (err: any) {
      errors.push(`Groq: ${err?.message || String(err)}`);
    }
  }

  return res.status(502).json({ error: errors.join(' | ') || 'All AI providers failed' });
}
