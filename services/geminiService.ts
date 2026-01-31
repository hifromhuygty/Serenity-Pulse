
import { GoogleGenAI, Type, Modality } from "@google/genai";
import { Message, GroundingSource, MoodEntry } from "../types";

const SYSTEM_INSTRUCTION = `You are Serenity Pulse, a world-class warm and empathetic therapist. 
Your goal is to help users move from feeling sad, angry, or upset to feeling happy, hyper, and empowered. 
Be compassionate but also direct and honest. If a user complains about someone, listen, but also gently ask 
challenging questions like "But be honest, did you do anything to provoke that?" or "How could we look at this differently?". 
Always aim to leave the user feeling significantly better, more energetic, and happier by the end of the session.`;

const MOOD_STORAGE_KEY = 'serenity_pulse_mood_history';

export class GeminiService {
  private static ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  static async chat(messages: Message[]): Promise<{ text: string, sources?: GroundingSource[] }> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: messages.map(m => ({ role: m.role === 'user' ? 'user' : 'model', parts: [{ text: m.text }] })),
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: [{ googleSearch: {} }]
      }
    });

    const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks
      ?.map((chunk: any) => chunk.web)
      .filter(Boolean) as GroundingSource[];

    return {
      text: response.text || "I'm here for you. Could you tell me more?",
      sources
    };
  }

  static async analyzeMood(userText: string): Promise<MoodEntry | null> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze the user's current emotional state from this text: "${userText}". 
        Return a JSON object with: 
        1. "score" (integer 1-10 where 1 is total despair/anger and 10 is pure joy/empowerment),
        2. "label" (a short one-word mood name),
        3. "note" (a short summary of why).`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              label: { type: Type.STRING },
              note: { type: Type.STRING }
            },
            required: ["score", "label", "note"]
          }
        }
      });
      
      const data = JSON.parse(response.text || '{}');
      const entry: MoodEntry = {
        timestamp: Date.now(),
        score: data.score,
        label: data.label,
        note: data.note
      };
      this.saveMood(entry);
      return entry;
    } catch (e) {
      console.error("Mood analysis failed", e);
      return null;
    }
  }

  static saveMood(entry: MoodEntry) {
    const history = this.getMoodHistory();
    history.push(entry);
    // Keep only last 50 entries
    if (history.length > 50) history.shift();
    localStorage.setItem(MOOD_STORAGE_KEY, JSON.stringify(history));
  }

  static getMoodHistory(): MoodEntry[] {
    const raw = localStorage.getItem(MOOD_STORAGE_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  static async deepAnalysis(prompt: string): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        systemInstruction: `${SYSTEM_INSTRUCTION} Provide a deep, psychologically grounded analysis of the user's situation.`,
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });
    return response.text || "I've been thinking deeply about your situation...";
  }

  static async quickCheckIn(prompt: string): Promise<string> {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite-latest',
      contents: prompt,
      config: {
        systemInstruction: "You are a quick, encouraging therapist. Give short, punchy, high-energy advice to boost the user's mood immediately."
      }
    });
    return response.text || "You've got this! Stay positive!";
  }
}

// Audio Utilities
export const decodeBase64 = (base64: string): Uint8Array => {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

export const encodeBase64 = (bytes: Uint8Array): string => {
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

export const decodeAudioData = async (
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number,
  numChannels: number,
): Promise<AudioBuffer> => {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
};
