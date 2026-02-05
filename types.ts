
export interface TimeSlot {
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
}

export interface UserStats {
  xp: number;
  level: number;
  totalSoulEnergy: number;
  lastDailyBonus?: string; // ISO Date
}

export interface Habit {
  id: string;
  name: string;
  notes?: string;
  targetType: 'boolean' | 'numeric';
  numericTarget?: number;
  dailyProgress: Record<string, number>; // date string -> current count
  soulFire: number; // Formerly streak
  completedDates: string[]; // ISO date strings (YYYY-MM-DD)
  auraColor: string; // Formerly color
  timeSlot?: TimeSlot;
  repeatDays?: number[]; // 0 for Sunday, 1 for Monday, etc.
  customInterval?: number; // e.g., every X days
  startDate: string; // Required for interval calculation
  notificationsEnabled?: boolean;
}

export enum VoiceStatus {
  IDLE = 'IDLE',
  CONNECTING = 'CONNECTING',
  LISTENING = 'LISTENING',
  THINKING = 'THINKING',
  SPEAKING = 'SPEAKING',
  ERROR = 'ERROR'
}
