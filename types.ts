export interface UserStats {
  streak: number;
  totalCheckins: number;
  prayersSaid: number;
  level: number;
  xp: number;
  nextLevelXp: number;
  lastCheckInDate: string | null;
}

export interface Verse {
  reference: string;
  text: string;
  version: string;
}

export interface ReflectionContent {
  thought: string;
  prayer: string;
  actionItem: string;
}

export interface PrayerRequest {
  id: string;
  author: string;
  content: string;
  timestamp: number;
  prayerCount: number;
  category: 'Healing' | 'Guidance' | 'Thanksgiving' | 'General';
  isPrayedByMe: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  isThinking?: boolean;
}