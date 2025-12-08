// Gamification Types for the Learning Platform

export interface Trophy {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: "bronze" | "silver" | "gold" | "platinum" | "diamond";
  category: "lesson" | "test" | "streak" | "performance" | "special";
  requirement: {
    type:
      | "lesson_complete"
      | "test_score"
      | "streak_days"
      | "total_tests"
      | "perfect_score"
      | "subject_master";
    value: number;
    subject?: string;
  };
  points: number;
  unlockedAt?: Date;
  isUnlocked: boolean;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  category: "achievement" | "milestone" | "skill" | "dedication";
  requirement: {
    type: string;
    value: number;
    subject?: string;
  };
  earnedAt?: Date;
  isEarned: boolean;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: "trophy" | "badge" | "milestone";
  points: number;
  unlockedAt: Date;
  category: string;
}

export interface StudentProgress {
  userId: string;
  level: number;
  totalPoints: number;
  currentStreak: number;
  longestStreak: number;
  lessonsCompleted: number;
  testsCompleted: number;
  averageScore: number;
  subjectProgress: {
    [subject: string]: {
      lessonsCompleted: number;
      testsCompleted: number;
      averageScore: number;
      lastActivity: Date;
    };
  };
  trophies: Trophy[];
  badges: Badge[];
  achievements: Achievement[];
  lastActivityDate: Date;
  joinDate: Date;
}

export interface LearningStreak {
  currentStreak: number;
  longestStreak: number;
  lastActivityDate: Date;
  streakHistory: {
    date: Date;
    activity: "lesson" | "test" | "practice";
    subject: string;
  }[];
}

export interface Leaderboard {
  period: "daily" | "weekly" | "monthly" | "allTime";
  category: "points" | "streak" | "tests" | "lessons";
  entries: LeaderboardEntry[];
  lastUpdated: Date;
}

export interface LeaderboardEntry {
  userId: string;
  userName: string;
  userAvatar?: string;
  score: number;
  rank: number;
  change: number; // Position change from previous period
  level: number;
  badges: Badge[];
}

export interface Reward {
  id: string;
  type: "trophy" | "badge" | "points" | "unlock";
  name: string;
  description: string;
  icon: string;
  value: number;
  earnedAt: Date;
}

export interface LevelSystem {
  currentLevel: number;
  currentXP: number;
  xpToNextLevel: number;
  totalXP: number;
  levelBenefits: {
    [level: number]: {
      name: string;
      description: string;
      unlocks: string[];
    };
  };
}

// XP Rewards for different activities
export const XP_REWARDS = {
  LESSON_COMPLETE: 50,
  TEST_COMPLETE: 100,
  PERFECT_SCORE: 200,
  FIRST_ATTEMPT_SUCCESS: 150,
  DAILY_STREAK: 25,
  WEEKLY_STREAK: 100,
  MONTHLY_STREAK: 500,
  SUBJECT_MASTERY: 1000,
  HELP_OTHERS: 75,
  CONSISTENT_LEARNING: 300,
} as const;

// Level thresholds (XP required to reach each level)
export const LEVEL_THRESHOLDS = [
  0, // Level 1
  100, // Level 2
  250, // Level 3
  500, // Level 4
  1000, // Level 5
  1750, // Level 6
  2750, // Level 7
  4000, // Level 8
  5500, // Level 9
  7500, // Level 10
  10000, // Level 11
  13000, // Level 12
  16500, // Level 13
  20500, // Level 14
  25000, // Level 15
  30000, // Level 16
  35500, // Level 17
  41500, // Level 18
  48000, // Level 19
  55000, // Level 20
];

export interface NotificationMessage {
  id: string;
  type: "trophy" | "badge" | "level_up" | "streak" | "achievement";
  title: string;
  message: string;
  icon: string;
  color: string;
  timestamp: Date;
  isRead: boolean;
  actionUrl?: string;
}
