import { GoogleGenerativeAI } from '@google/generative-ai';
import Groq from 'groq-sdk';

/**
 * Unified AI Service for Axona™
 * Priority 1: Google Gemini (gemini-2.5-flash) via VITE_GEMINI_API_KEY
 * Priority 2: Groq (llama-3.1-8b-instant) via VITE_GROQ_API_KEY
 */

const getGeminiKey = (): string | undefined => {
  return import.meta.env.VITE_GEMINI_API_KEY || 'AIzaSyAcuQ22wgUQ_SrqeoKcmSWKDaVYixS45Yg';
};

const getGroqKey = (): string | undefined => {
  return import.meta.env.VITE_GROQ_API_KEY;
};

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/**
 * Generate AI completion using Gemini with Groq fallback.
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
  const geminiKey = getGeminiKey();

  // ── Strategy 1: Google Gemini ──
  if (geminiKey) {
    try {
      const genAI = new GoogleGenerativeAI(geminiKey);
      const model = genAI.getGenerativeModel({
        model: 'gemini-2.5-flash',
        systemInstruction: systemPrompt
      });

      // Map chat history if provided
      if (history.length > 0) {
        const formattedHistory = history
          .filter(h => h.role !== 'system')
          .map(h => ({
            role: h.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: h.content }]
          }));

        const chat = model.startChat({
          history: formattedHistory
        });

        const result = await chat.sendMessage(prompt);
        const text = result.response.text();
        if (text && text.trim()) return text.trim();
      } else {
        const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;
        const result = await model.generateContent(fullPrompt);
        const text = result.response.text();
        if (text && text.trim()) return text.trim();
      }
    } catch (geminiError: any) {
      console.warn('Gemini API call failed, attempting Groq fallback...', geminiError?.message || geminiError);
    }
  }

  // ── Strategy 2: Groq Fallback ──
  const groqKey = getGroqKey();
  if (groqKey) {
    try {
      const groq = new Groq({ apiKey: groqKey, dangerouslyAllowBrowser: true });
      const messages: any[] = [];

      if (systemPrompt) {
        messages.push({ role: 'system', content: systemPrompt });
      }

      for (const h of history) {
        messages.push({ role: h.role, content: h.content });
      }

      messages.push({ role: 'user', content: prompt });

      const completion = await groq.chat.completions.create({
        messages,
        model: 'llama-3.1-8b-instant'
      });

      const text = completion.choices[0]?.message?.content;
      if (text && text.trim()) return text.trim();
    } catch (groqError: any) {
      console.error('Groq fallback failed as well:', groqError);
    }
  }

  throw new Error('All AI providers (Gemini & Groq) are currently unavailable. Please verify API credentials.');
}
