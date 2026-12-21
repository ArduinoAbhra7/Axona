import { GoogleGenerativeAI } from '@google/generative-ai';
import Groq from 'groq-sdk';

/**
 * Unified AI Service for Axona™
 * Priority 1: Groq (qwen/qwen3.8-27b) via VITE_GROQ_API_KEY
 * Priority 2: Google Gemini (gemini-2.5-flash) via VITE_GEMINI_API_KEY
 *
 * No API keys are hardcoded here. Configure them in local .env and
 * Vercel Environment Variables (Production + Preview), then redeploy.
 */

const getGeminiKey = (): string | undefined => {
  const key = import.meta.env.VITE_GEMINI_API_KEY;
  return key && key.trim() ? key.trim() : undefined;
};

const getGroqKey = (): string | undefined => {
  const key = import.meta.env.VITE_GROQ_API_KEY;
  return key && key.trim() ? key.trim() : undefined;
};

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

  // Gemini startChat requires history to begin with a 'user' turn
  const firstUserIdx = filtered.findIndex(item => item.role === 'user');
  if (firstUserIdx === -1) return [];

  // Collapse consecutive same-role entries so Gemini doesn't reject history
  const normalized: typeof filtered = [];
  for (const item of filtered.slice(firstUserIdx)) {
    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === item.role) {
      prev.parts[0].text += `\n\n${item.parts[0].text}`;
    } else {
      normalized.push(item);
    }
  }
  // startChat expects the last history message before sendMessage to be 'model'
  if (normalized.length > 0 && normalized[normalized.length - 1].role === 'user') {
    normalized.pop();
  }
  return normalized;
};

/**
 * Generate AI completion using Groq first, falling back to Gemini.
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
  const groqKey = getGroqKey();
  const geminiKey = getGeminiKey();
  const errors: string[] = [];

  if (!groqKey && !geminiKey) {
    throw new Error('Missing AI API keys. Add VITE_GROQ_API_KEY or VITE_GEMINI_API_KEY in .env / Vercel Environment Variables and redeploy.');
  }

  // ── Strategy 1: Groq (qwen/qwen3.8-27b) ──
  if (groqKey) {
    try {
      const groq = new Groq({ apiKey: groqKey, dangerouslyAllowBrowser: true });
      const messages: any[] = [];

      if (systemPrompt) {
        messages.push({ role: 'system', content: systemPrompt });
      }

      for (const h of history) {
        if ((h.role === 'user' || h.role === 'assistant') && h.content?.trim()) {
          messages.push({ role: h.role, content: h.content });
        }
      }

      messages.push({ role: 'user', content: prompt });

      const completion = await groq.chat.completions.create({
        messages,
        model: 'qwen/qwen3.8-27b',
      });

      const text = completion.choices[0]?.message?.content;
      if (text && text.trim()) return text.trim();
      errors.push('Groq returned an empty response');
    } catch (groqError: any) {
      const msg = groqError?.message || String(groqError);
      console.warn('Groq API call failed, attempting Gemini fallback...', msg);
      errors.push(`Groq: ${msg}`);
    }
  }

  // ── Strategy 2: Google Gemini (gemini-2.5-flash) Fallback ──
  if (geminiKey) {
    try {
      const genAI = new GoogleGenerativeAI(geminiKey);
      const model = genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
        systemInstruction: systemPrompt,
      });

      const formattedHistory = sanitizeGeminiHistory(history);
      if (formattedHistory.length > 0) {
        const chat = model.startChat({ history: formattedHistory });
        const result = await chat.sendMessage(prompt);
        const text = result.response.text();
        if (text && text.trim()) return text.trim();
      } else {
        const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;
        const result = await model.generateContent(fullPrompt);
        const text = result.response.text();
        if (text && text.trim()) return text.trim();
      }
      errors.push('Gemini returned an empty response');
    } catch (geminiError: any) {
      const msg = geminiError?.message || String(geminiError);
      console.error('Gemini fallback failed as well:', msg);
      errors.push(`Gemini: ${msg}`);
    }
  }

  throw new Error(errors.join(' | ') || 'All AI providers are currently unavailable.');
}
