
export enum AppMode {
  CHAT = 'chat',
  VOICE = 'voice',
  DEEP_THOUGHT = 'deep_thought',
  QUICK_PULSE = 'quick_pulse',
  MOOD_TRACKER = 'mood_tracker'
}

export interface Message {
  role: 'user' | 'model' | 'system';
  text: string;
  isThinking?: boolean;
}

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface MoodEntry {
  timestamp: number;
  score: number; // 1 to 10 scale (1 = terrible, 10 = ecstatic)
  label: string;
  note: string;
}
