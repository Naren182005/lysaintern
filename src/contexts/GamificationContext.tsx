import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import {
  StudentProgress,
  Reward,
  NotificationMessage,
} from "@/types/gamification";
import GamificationService from "@/services/gamificationService";
import { useUser } from "./UserContext";

interface GamificationContextType {
  progress: StudentProgress | null;
  rewards: Reward[];
  notifications: NotificationMessage[];
  unreadNotificationCount: number;
  isLoading: boolean;

  // Actions
  completeLesson: (subject: string) => Promise<Reward[]>;
  completeTest: (
    subject: string,
    score: number,
    totalQuestions: number,
  ) => Promise<Reward[]>;
  clearRewards: () => void;
  markNotificationAsRead: (notificationId: string) => void;
  refreshProgress: () => void;
}

const GamificationContext = createContext<GamificationContextType>({
  progress: null,
  rewards: [],
  notifications: [],
  unreadNotificationCount: 0,
  isLoading: true,
  completeLesson: async () => [],
  completeTest: async () => [],
  clearRewards: () => {},
  markNotificationAsRead: () => {},
  refreshProgress: () => {},
});

export const useGamification = () => useContext(GamificationContext);

interface GamificationProviderProps {
  children: ReactNode;
}

export const GamificationProvider: React.FC<GamificationProviderProps> = ({
  children,
}) => {
  const { user } = useUser();
  const [progress, setProgress] = useState<StudentProgress | null>(null);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [notifications, setNotifications] = useState<NotificationMessage[]>([]);
  const [unreadNotificationCount, setUnreadNotificationCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Load user progress when user changes
  useEffect(() => {
    if (user?.id) {
      loadUserProgress(user.id);
    } else {
      setProgress(null);
      setRewards([]);
      setNotifications([]);
      setUnreadNotificationCount(0);
      setIsLoading(false);
    }
  }, [user]);

  const loadUserProgress = async (userId: string) => {
    setIsLoading(true);
    try {
      const userProgress = GamificationService.getStudentProgress(userId);
      setProgress(userProgress);

      const userNotifications = GamificationService.getNotifications(userId);
      setNotifications(userNotifications);

      const unreadCount =
        GamificationService.getUnreadNotificationCount(userId);
      setUnreadNotificationCount(unreadCount);
    } catch (error) {
      console.error("Error loading user progress:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshProgress = () => {
    if (user?.id) {
      loadUserProgress(user.id);
    }
  };

  const completeLesson = async (subject: string): Promise<Reward[]> => {
    if (!user?.id) return [];

    try {
      const earnedRewards = GamificationService.completeLesson(
        user.id,
        subject,
      );

      // Update local state
      const updatedProgress = GamificationService.getStudentProgress(user.id);
      setProgress(updatedProgress);

      // Update notifications
      const userNotifications = GamificationService.getNotifications(user.id);
      setNotifications(userNotifications);
      setUnreadNotificationCount(
        GamificationService.getUnreadNotificationCount(user.id),
      );

      // Add rewards to display queue
      if (earnedRewards.length > 0) {
        setRewards((prev) => [...prev, ...earnedRewards]);
      }

      return earnedRewards;
    } catch (error) {
      console.error("Error completing lesson:", error);
      return [];
    }
  };

  const completeTest = async (
    subject: string,
    score: number,
    totalQuestions: number,
  ): Promise<Reward[]> => {
    if (!user?.id) return [];

    try {
      const earnedRewards = GamificationService.completeTest(
        user.id,
        subject,
        score,
        totalQuestions,
      );

      // Update local state
      const updatedProgress = GamificationService.getStudentProgress(user.id);
      setProgress(updatedProgress);

      // Update notifications
      const userNotifications = GamificationService.getNotifications(user.id);
      setNotifications(userNotifications);
      setUnreadNotificationCount(
        GamificationService.getUnreadNotificationCount(user.id),
      );

      // Add rewards to display queue
      if (earnedRewards.length > 0) {
        setRewards((prev) => [...prev, ...earnedRewards]);
      }

      return earnedRewards;
    } catch (error) {
      console.error("Error completing test:", error);
      return [];
    }
  };

  const clearRewards = () => {
    setRewards([]);
  };

  const markNotificationAsRead = (notificationId: string) => {
    if (!user?.id) return;

    GamificationService.markNotificationAsRead(user.id, notificationId);

    // Update local state
    setNotifications((prev) =>
      prev.map((notification) =>
        notification.id === notificationId
          ? { ...notification, isRead: true }
          : notification,
      ),
    );

    setUnreadNotificationCount((prev) => Math.max(0, prev - 1));
  };

  const value: GamificationContextType = {
    progress,
    rewards,
    notifications,
    unreadNotificationCount,
    isLoading,
    completeLesson,
    completeTest,
    clearRewards,
    markNotificationAsRead,
    refreshProgress,
  };

  return (
    <GamificationContext.Provider value={value}>
      {children}
    </GamificationContext.Provider>
  );
};

export default GamificationContext;
