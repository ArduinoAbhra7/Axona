/**
 * Unified AI Service for Axona™
 *
 * Production: calls POST /api/ai (Vercel Serverless Function) so GROQ_API_KEY
 * and GEMINI_API_KEY stay strictly server-side as Vercel Secrets (never exposed
 * to the browser or auto-revoked as leaked).
 *
 * Local `vite dev`: falls back to VITE_GROQ_API_KEY / VITE_GEMINI_API_KEY from
 * .env if /api/ai isn't available.
 */

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

const sanitizeGeminiHistory = (history: ChatMessage[]) => {
  const filtered = history
    .filter(h => (h.role === 'user' || h.role === 'assistant') && h.content?.trim())
    .map(h => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: h.content }],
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
  if (normalized.length > 0 && normalized[normalized.length - 1].role === 'user') {
    normalized.pop();
  }
  return normalized;
};

async function callLocalFallback(
  prompt: string,
  systemPrompt?: string,
  history: ChatMessage[] = []
): Promise<string> {
  const groqKey = (import.meta.env.VITE_GROQ_API_KEY || '').trim();
  const geminiKey = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();
  const errors: string[] = [];

  if (groqKey) {
    try {
      const messages: Array<{ role: string; content: string }> = [];
      if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
      for (const h of history) {
        if ((h.role === 'user' || h.role === 'assistant') && h.content?.trim()) {
          messages.push({ role: h.role, content: h.content });
        }
      }
      messages.push({ role: 'user', content: prompt });

      const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${groqKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ model: 'qwen/qwen3.8-27b', messages }),
      });
      const d: any = await r.json();
      if (!r.ok || d?.error) throw new Error(d?.error?.message || `Groq HTTP ${r.status}`);
      const text = d?.choices?.[0]?.message?.content;
      if (text && text.trim()) return text.trim();
    } catch (e: any) {
      errors.push(`Groq: ${e?.message || String(e)}`);
    }
  }

  if (geminiKey) {
    try {
      const contents = [
        ...sanitizeGeminiHistory(history),
        { role: 'user', parts: [{ text: prompt }] },
      ];
      const payload: Record<string, any> = { contents };
      if (systemPrompt) {
        payload.systemInstruction = { parts: [{ text: systemPrompt }] };
      }
      const r = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        }
      );
      const d: any = await r.json();
      if (!r.ok || d?.error) throw new Error(d?.error?.message || `Gemini HTTP ${r.status}`);
      const text = d?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text && text.trim()) return text.trim();
    } catch (e: any) {
      errors.push(`Gemini: ${e?.message || String(e)}`);
    }
  }

  throw new Error(errors.join(' | ') || 'No AI API keys configured.');
}

/**
 * Generate AI completion via /api/ai in production (keeps keys private on server).
 */
export async function getAICompletion({
  prompt,
  systemPrompt,
  history = []
}: {
  prompt: string;
  systemPrompt?: string;
  history?: ChatMessage[];
}): Promise<string> {
  try {
    const response = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt, systemPrompt, history }),
    });

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (response.ok && typeof data?.text === 'string' && data.text.trim()) {
        return data.text.trim();
      }
      throw new Error(data?.error || `AI endpoint error (HTTP ${response.status})`);
    }

    // If /api/ai isn't available (e.g. local `vite dev` returning HTML or 404), fall back locally in dev only
    if (import.meta.env.DEV) {
      return await callLocalFallback(prompt, systemPrompt, history);
    }

    throw new Error(`AI endpoint returned unexpected response (HTTP ${response.status}).`);
  } catch (err: any) {
    if (import.meta.env.DEV && (err?.name === 'TypeError' || String(err?.message).includes('Failed to fetch'))) {
      return await callLocalFallback(prompt, systemPrompt, history);
    }
    throw err;
  }
}
