import {
  Trophy,
  Badge,
  Achievement,
  StudentProgress,
  LearningStreak,
  Reward,
  LevelSystem,
  XP_REWARDS,
  LEVEL_THRESHOLDS,
  NotificationMessage,
} from "@/types/gamification";

class GamificationService {
  private static instance: GamificationService;
  private storageKey = "student_progress";
  private notificationsKey = "gamification_notifications";

  static getInstance(): GamificationService {
    if (!GamificationService.instance) {
      GamificationService.instance = new GamificationService();
    }
    return GamificationService.instance;
  }

  // Initialize default trophies
  private getDefaultTrophies(): Trophy[] {
    return [
      {
        id: "first_lesson",
        name: "First Steps",
        description: "Complete your first lesson",
        icon: "🎯",
        rarity: "bronze",
        category: "lesson",
        requirement: { type: "lesson_complete", value: 1 },
        points: 50,
        isUnlocked: false,
      },
      {
        id: "lesson_master",
        name: "Lesson Master",
        description: "Complete 10 lessons",
        icon: "📚",
        rarity: "silver",
        category: "lesson",
        requirement: { type: "lesson_complete", value: 10 },
        points: 200,
        isUnlocked: false,
      },
      {
        id: "scholar",
        name: "Scholar",
        description: "Complete 25 lessons",
        icon: "🎓",
        rarity: "gold",
        category: "lesson",
        requirement: { type: "lesson_complete", value: 25 },
        points: 500,
        isUnlocked: false,
      },
      {
        id: "first_test",
        name: "Test Taker",
        description: "Complete your first test",
        icon: "📝",
        rarity: "bronze",
        category: "test",
        requirement: { type: "total_tests", value: 1 },
        points: 75,
        isUnlocked: false,
      },
      {
        id: "perfect_score",
        name: "Perfectionist",
        description: "Score 100% on any test",
        icon: "⭐",
        rarity: "gold",
        category: "performance",
        requirement: { type: "perfect_score", value: 100 },
        points: 300,
        isUnlocked: false,
      },
      {
        id: "streak_7",
        name: "Week Warrior",
        description: "Maintain a 7-day learning streak",
        icon: "🔥",
        rarity: "silver",
        category: "streak",
        requirement: { type: "streak_days", value: 7 },
        points: 250,
        isUnlocked: false,
      },
      {
        id: "streak_30",
        name: "Monthly Master",
        description: "Maintain a 30-day learning streak",
        icon: "🏆",
        rarity: "platinum",
        category: "streak",
        requirement: { type: "streak_days", value: 30 },
        points: 1000,
        isUnlocked: false,
      },
      {
        id: "physics_expert",
        name: "Physics Expert",
        description: "Complete 15 physics lessons",
        icon: "⚛️",
        rarity: "gold",
        category: "lesson",
        requirement: { type: "subject_master", value: 15, subject: "physics" },
        points: 400,
        isUnlocked: false,
      },
      {
        id: "math_genius",
        name: "Math Genius",
        description: "Complete 15 mathematics lessons",
        icon: "🧮",
        rarity: "gold",
        category: "lesson",
        requirement: {
          type: "subject_master",
          value: 15,
          subject: "mathematics",
        },
        points: 400,
        isUnlocked: false,
      },
      {
        id: "chemistry_master",
        name: "Chemistry Master",
        description: "Complete 15 chemistry lessons",
        icon: "🧪",
        rarity: "gold",
        category: "lesson",
        requirement: {
          type: "subject_master",
          value: 15,
          subject: "chemistry",
        },
        points: 400,
        isUnlocked: false,
      },
    ];
  }

  // Initialize default badges
  private getDefaultBadges(): Badge[] {
    return [
      {
        id: "early_bird",
        name: "Early Bird",
        description: "Complete a lesson before 9 AM",
        icon: "🌅",
        color: "bg-yellow-500",
        category: "dedication",
        requirement: { type: "early_learning", value: 1 },
        isEarned: false,
      },
      {
        id: "night_owl",
        name: "Night Owl",
        description: "Complete a lesson after 9 PM",
        icon: "🦉",
        color: "bg-purple-500",
        category: "dedication",
        requirement: { type: "late_learning", value: 1 },
        isEarned: false,
      },
      {
        id: "speed_demon",
        name: "Speed Demon",
        description: "Complete a test in under 5 minutes",
        icon: "⚡",
        color: "bg-blue-500",
        category: "skill",
        requirement: { type: "fast_completion", value: 300 },
        isEarned: false,
      },
      {
        id: "consistent_learner",
        name: "Consistent Learner",
        description: "Learn for 5 consecutive days",
        icon: "📈",
        color: "bg-green-500",
        category: "dedication",
        requirement: { type: "consecutive_days", value: 5 },
        isEarned: false,
      },
      {
        id: "quiz_master",
        name: "Quiz Master",
        description: "Complete 20 tests",
        icon: "🎯",
        color: "bg-red-500",
        category: "achievement",
        requirement: { type: "total_tests", value: 20 },
        isEarned: false,
      },
    ];
  }

  // Get student progress
  getStudentProgress(userId: string): StudentProgress {
    const stored = localStorage.getItem(`${this.storageKey}_${userId}`);
    if (stored) {
      const progress = JSON.parse(stored);
      // Ensure dates are properly parsed
      progress.lastActivityDate = new Date(progress.lastActivityDate);
      progress.joinDate = new Date(progress.joinDate);
      return progress;
    }

    // Return default progress for new users
    return {
      userId,
      level: 1,
      totalPoints: 0,
      currentStreak: 0,
      longestStreak: 0,
      lessonsCompleted: 0,
      testsCompleted: 0,
      averageScore: 0,
      subjectProgress: {},
      trophies: this.getDefaultTrophies(),
      badges: this.getDefaultBadges(),
      achievements: [],
      lastActivityDate: new Date(),
      joinDate: new Date(),
    };
  }

  // Save student progress
  saveStudentProgress(progress: StudentProgress): void {
    localStorage.setItem(
      `${this.storageKey}_${progress.userId}`,
      JSON.stringify(progress),
    );
  }

  // Award XP and check for level ups
  awardXP(
    userId: string,
    amount: number,
    activity: string,
  ): { levelUp: boolean; newLevel?: number; rewards: Reward[] } {
    const progress = this.getStudentProgress(userId);
    progress.totalPoints += amount;

    const oldLevel = progress.level;
    const newLevel = this.calculateLevel(progress.totalPoints);
    const levelUp = newLevel > oldLevel;

    if (levelUp) {
      progress.level = newLevel;
    }

    this.saveStudentProgress(progress);

    const rewards: Reward[] = [
      {
        id: `xp_${Date.now()}`,
        type: "points",
        name: `+${amount} XP`,
        description: `Earned from ${activity}`,
        icon: "⭐",
        value: amount,
        earnedAt: new Date(),
      },
    ];

    if (levelUp) {
      rewards.push({
        id: `level_${newLevel}`,
        type: "unlock",
        name: `Level ${newLevel}!`,
        description: `You've reached level ${newLevel}!`,
        icon: "🎉",
        value: newLevel,
        earnedAt: new Date(),
      });

      this.addNotification(userId, {
        id: `level_up_${newLevel}_${Date.now()}`,
        type: "level_up",
        title: "Level Up!",
        message: `Congratulations! You've reached level ${newLevel}!`,
        icon: "🎉",
        color: "bg-purple-500",
        timestamp: new Date(),
        isRead: false,
      });
    }

    return { levelUp, newLevel: levelUp ? newLevel : undefined, rewards };
  }

  // Calculate level from total XP
  calculateLevel(totalXP: number): number {
    for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
      if (totalXP >= LEVEL_THRESHOLDS[i]) {
        return i + 1;
      }
    }
    return 1;
  }

  // Record lesson completion
  completeLesson(userId: string, subject: string): Reward[] {
    const progress = this.getStudentProgress(userId);
    progress.lessonsCompleted++;
    progress.lastActivityDate = new Date();

    // Update subject progress
    if (!progress.subjectProgress[subject]) {
      progress.subjectProgress[subject] = {
        lessonsCompleted: 0,
        testsCompleted: 0,
        averageScore: 0,
        lastActivity: new Date(),
      };
    }
    progress.subjectProgress[subject].lessonsCompleted++;
    progress.subjectProgress[subject].lastActivity = new Date();

    // Update streak
    this.updateStreak(progress);

    const rewards: Reward[] = [];

    // Award XP
    const xpResult = this.awardXP(
      userId,
      XP_REWARDS.LESSON_COMPLETE,
      "lesson completion",
    );
    rewards.push(...xpResult.rewards);

    // Check for trophy unlocks
    const newTrophies = this.checkTrophyUnlocks(progress);
    rewards.push(...newTrophies);

    // Check for badge unlocks
    const newBadges = this.checkBadgeUnlocks(progress);
    rewards.push(...newBadges);

    this.saveStudentProgress(progress);
    return rewards;
  }

  // Record test completion
  completeTest(
    userId: string,
    subject: string,
    score: number,
    totalQuestions: number,
  ): Reward[] {
    const progress = this.getStudentProgress(userId);
    progress.testsCompleted++;
    progress.lastActivityDate = new Date();

    const percentage = (score / totalQuestions) * 100;

    // Update subject progress
    if (!progress.subjectProgress[subject]) {
      progress.subjectProgress[subject] = {
        lessonsCompleted: 0,
        testsCompleted: 0,
        averageScore: 0,
        lastActivity: new Date(),
      };
    }

    const subjectProgress = progress.subjectProgress[subject];
    subjectProgress.testsCompleted++;
    subjectProgress.averageScore =
      (subjectProgress.averageScore * (subjectProgress.testsCompleted - 1) +
        percentage) /
      subjectProgress.testsCompleted;
    subjectProgress.lastActivity = new Date();

    // Update overall average
    progress.averageScore =
      (progress.averageScore * (progress.testsCompleted - 1) + percentage) /
      progress.testsCompleted;

    // Update streak
    this.updateStreak(progress);

    const rewards: Reward[] = [];

    // Award XP based on performance
    let xpAmount = XP_REWARDS.TEST_COMPLETE;
    if (percentage === 100) {
      xpAmount += XP_REWARDS.PERFECT_SCORE;
    }

    const xpResult = this.awardXP(userId, xpAmount, "test completion");
    rewards.push(...xpResult.rewards);

    // Check for trophy unlocks
    const newTrophies = this.checkTrophyUnlocks(progress, percentage);
    rewards.push(...newTrophies);

    // Check for badge unlocks
    const newBadges = this.checkBadgeUnlocks(progress);
    rewards.push(...newBadges);

    this.saveStudentProgress(progress);
    return rewards;
  }

  // Update learning streak
  private updateStreak(progress: StudentProgress): void {
    const today = new Date();
    const lastActivity = new Date(progress.lastActivityDate);

    // Check if it's a new day
    const daysDiff = Math.floor(
      (today.getTime() - lastActivity.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (daysDiff === 0) {
      // Same day, no change to streak
      return;
    } else if (daysDiff === 1) {
      // Consecutive day, increment streak
      progress.currentStreak++;
      if (progress.currentStreak > progress.longestStreak) {
        progress.longestStreak = progress.currentStreak;
      }
    } else {
      // Streak broken, reset to 1
      progress.currentStreak = 1;
    }
  }

  // Check for trophy unlocks
  private checkTrophyUnlocks(
    progress: StudentProgress,
    testScore?: number,
  ): Reward[] {
    const rewards: Reward[] = [];

    progress.trophies.forEach((trophy) => {
      if (
        !trophy.isUnlocked &&
        this.checkTrophyRequirement(trophy, progress, testScore)
      ) {
        trophy.isUnlocked = true;
        trophy.unlockedAt = new Date();

        rewards.push({
          id: trophy.id,
          type: "trophy",
          name: trophy.name,
          description: trophy.description,
          icon: trophy.icon,
          value: trophy.points,
          earnedAt: new Date(),
        });

        this.addNotification(progress.userId, {
          id: `trophy_${trophy.id}_${Date.now()}`,
          type: "trophy",
          title: "Trophy Unlocked!",
          message: `You've earned the "${trophy.name}" trophy!`,
          icon: trophy.icon,
          color: this.getTrophyColor(trophy.rarity),
          timestamp: new Date(),
          isRead: false,
        });
      }
    });

    return rewards;
  }

  // Check for badge unlocks
  private checkBadgeUnlocks(progress: StudentProgress): Reward[] {
    const rewards: Reward[] = [];

    progress.badges.forEach((badge) => {
      if (!badge.isEarned && this.checkBadgeRequirement(badge, progress)) {
        badge.isEarned = true;
        badge.earnedAt = new Date();

        rewards.push({
          id: badge.id,
          type: "badge",
          name: badge.name,
          description: badge.description,
          icon: badge.icon,
          value: 0,
          earnedAt: new Date(),
        });

        this.addNotification(progress.userId, {
          id: `badge_${badge.id}_${Date.now()}`,
          type: "badge",
          title: "Badge Earned!",
          message: `You've earned the "${badge.name}" badge!`,
          icon: badge.icon,
          color: badge.color,
          timestamp: new Date(),
          isRead: false,
        });
      }
    });

    return rewards;
  }

  // Check if trophy requirement is met
  private checkTrophyRequirement(
    trophy: Trophy,
    progress: StudentProgress,
    testScore?: number,
  ): boolean {
    const req = trophy.requirement;

    switch (req.type) {
      case "lesson_complete":
        return progress.lessonsCompleted >= req.value;
      case "total_tests":
        return progress.testsCompleted >= req.value;
      case "perfect_score":
        return testScore === 100;
      case "streak_days":
        return progress.currentStreak >= req.value;
      case "subject_master":
        if (req.subject && progress.subjectProgress[req.subject]) {
          return (
            progress.subjectProgress[req.subject].lessonsCompleted >= req.value
          );
        }
        return false;
      default:
        return false;
    }
  }

  // Check if badge requirement is met
  private checkBadgeRequirement(
    badge: Badge,
    progress: StudentProgress,
  ): boolean {
    const req = badge.requirement;

    switch (req.type) {
      case "total_tests":
        return progress.testsCompleted >= req.value;
      case "consecutive_days":
        return progress.currentStreak >= req.value;
      default:
        return false;
    }
  }

  // Get trophy color based on rarity
  private getTrophyColor(rarity: string): string {
    switch (rarity) {
      case "bronze":
        return "bg-amber-600";
      case "silver":
        return "bg-gray-400";
      case "gold":
        return "bg-yellow-500";
      case "platinum":
        return "bg-blue-400";
      case "diamond":
        return "bg-purple-500";
      default:
        return "bg-gray-500";
    }
  }

  // Add notification
  addNotification(userId: string, notification: NotificationMessage): void {
    const notifications = this.getNotifications(userId);
    notifications.unshift(notification);

    // Keep only the last 50 notifications
    if (notifications.length > 50) {
      notifications.splice(50);
    }

    localStorage.setItem(
      `${this.notificationsKey}_${userId}`,
      JSON.stringify(notifications),
    );
  }

  // Get notifications
  getNotifications(userId: string): NotificationMessage[] {
    const stored = localStorage.getItem(`${this.notificationsKey}_${userId}`);
    if (stored) {
      const notifications = JSON.parse(stored);
      return notifications.map((n: any) => ({
        ...n,
        timestamp: new Date(n.timestamp),
      }));
    }
    return [];
  }

  // Mark notification as read
  markNotificationAsRead(userId: string, notificationId: string): void {
    const notifications = this.getNotifications(userId);
    const notification = notifications.find((n) => n.id === notificationId);
    if (notification) {
      notification.isRead = true;
      localStorage.setItem(
        `${this.notificationsKey}_${userId}`,
        JSON.stringify(notifications),
      );
    }
  }

  // Get unread notification count
  getUnreadNotificationCount(userId: string): number {
    const notifications = this.getNotifications(userId);
    return notifications.filter((n) => !n.isRead).length;
  }
}

export default GamificationService.getInstance();
