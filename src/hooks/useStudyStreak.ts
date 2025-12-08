import { useState, useEffect } from "react";

interface StudyStreakData {
  currentStreak: number;
  longestStreak: number;
  lastStudyDate: string | null;
  totalStudyDays: number;
  studyDates: string[];
}

export const useStudyStreak = () => {
  const [streakData, setStreakData] = useState<StudyStreakData>({
    currentStreak: 0,
    longestStreak: 0,
    lastStudyDate: null,
    totalStudyDays: 0,
    studyDates: [],
  });

  // Load streak data from localStorage
  useEffect(() => {
    const savedData = localStorage.getItem("study-streak-data");
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setStreakData(parsed);
      } catch (error) {
        console.error("Error loading streak data:", error);
      }
    }
  }, []);

  // Save streak data to localStorage
  const saveStreakData = (data: StudyStreakData) => {
    localStorage.setItem("study-streak-data", JSON.stringify(data));
    setStreakData(data);
  };

  // Record a study session
  const recordStudySession = () => {
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();

    // Don't record if already studied today
    if (streakData.lastStudyDate === today) {
      return streakData;
    }

    let newCurrentStreak = 1;
    const newStudyDates = [...streakData.studyDates];

    // Add today to study dates if not already present
    if (!newStudyDates.includes(today)) {
      newStudyDates.push(today);
    }

    // Calculate streak
    if (streakData.lastStudyDate === yesterday) {
      // Consecutive day - increment streak
      newCurrentStreak = streakData.currentStreak + 1;
    } else if (streakData.lastStudyDate !== today) {
      // Gap in studying - reset streak to 1
      newCurrentStreak = 1;
    }

    const newData: StudyStreakData = {
      currentStreak: newCurrentStreak,
      longestStreak: Math.max(newCurrentStreak, streakData.longestStreak),
      lastStudyDate: today,
      totalStudyDays: newStudyDates.length,
      studyDates: newStudyDates,
    };

    saveStreakData(newData);
    return newData;
  };

  // Check if streak should be broken (if user didn't study yesterday)
  const checkStreakStatus = () => {
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toDateString();

    if (
      streakData.lastStudyDate &&
      streakData.lastStudyDate !== today &&
      streakData.lastStudyDate !== yesterday
    ) {
      // Streak is broken - reset to 0
      const newData: StudyStreakData = {
        ...streakData,
        currentStreak: 0,
      };
      saveStreakData(newData);
      return newData;
    }

    return streakData;
  };

  // Reset all streak data
  const resetStreak = () => {
    const newData: StudyStreakData = {
      currentStreak: 0,
      longestStreak: 0,
      lastStudyDate: null,
      totalStudyDays: 0,
      studyDates: [],
    };
    saveStreakData(newData);
    return newData;
  };

  return {
    streakData,
    recordStudySession,
    checkStreakStatus,
    resetStreak,
  };
};
