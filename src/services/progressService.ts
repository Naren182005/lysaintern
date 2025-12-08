// Progress tracking service for dashboard
export interface TestResult {
  id: string;
  subject: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  completedAt: Date;
  grade: "10th" | "12th";
  testType: "mcq" | "full";
}

export interface LessonProgress {
  id: string;
  subject: string;
  lessonTitle: string;
  completedAt: Date;
  grade: "10th" | "12th";
  watchTime: number; // in minutes
}

export interface UserProgress {
  testsCompleted: TestResult[];
  lessonsCompleted: LessonProgress[];
  totalTestsTaken: number;
  totalLessonsWatched: number;
  averageScore: number;
  subjectStats: {
    [subject: string]: {
      testsCompleted: number;
      lessonsCompleted: number;
      averageScore: number;
      lastActivity: Date;
    };
  };
}

class ProgressService {
  private readonly TESTS_KEY = "user_completed_tests";
  private readonly LESSONS_KEY = "user_completed_lessons";

  // Save completed test
  saveTestResult(testResult: TestResult): void {
    const existingTests = this.getCompletedTests();
    existingTests.push(testResult);
    localStorage.setItem(this.TESTS_KEY, JSON.stringify(existingTests));
  }

  // Save completed lesson
  saveLessonProgress(lessonProgress: LessonProgress): void {
    const existingLessons = this.getCompletedLessons();
    existingLessons.push(lessonProgress);
    localStorage.setItem(this.LESSONS_KEY, JSON.stringify(existingLessons));
  }

  // Get all completed tests
  getCompletedTests(): TestResult[] {
    try {
      const tests = localStorage.getItem(this.TESTS_KEY);
      if (!tests) return [];

      return JSON.parse(tests).map((test: any) => ({
        ...test,
        completedAt: new Date(test.completedAt),
      }));
    } catch (error) {
      console.error("Error loading completed tests:", error);
      return [];
    }
  }

  // Get all completed lessons
  getCompletedLessons(): LessonProgress[] {
    try {
      const lessons = localStorage.getItem(this.LESSONS_KEY);
      if (!lessons) return [];

      return JSON.parse(lessons).map((lesson: any) => ({
        ...lesson,
        completedAt: new Date(lesson.completedAt),
      }));
    } catch (error) {
      console.error("Error loading completed lessons:", error);
      return [];
    }
  }

  // Get comprehensive user progress
  getUserProgress(): UserProgress {
    const tests = this.getCompletedTests();
    const lessons = this.getCompletedLessons();

    // Calculate overall stats
    const totalTestsTaken = tests.length;
    const totalLessonsWatched = lessons.length;
    const averageScore =
      tests.length > 0
        ? Math.round(
            tests.reduce((sum, test) => sum + test.score, 0) / tests.length,
          )
        : 0;

    // Calculate subject-wise stats
    const subjectStats: { [subject: string]: any } = {};

    // Process tests by subject
    tests.forEach((test) => {
      if (!subjectStats[test.subject]) {
        subjectStats[test.subject] = {
          testsCompleted: 0,
          lessonsCompleted: 0,
          averageScore: 0,
          scores: [],
          lastActivity: test.completedAt,
        };
      }

      subjectStats[test.subject].testsCompleted++;
      subjectStats[test.subject].scores.push(test.score);

      if (test.completedAt > subjectStats[test.subject].lastActivity) {
        subjectStats[test.subject].lastActivity = test.completedAt;
      }
    });

    // Process lessons by subject
    lessons.forEach((lesson) => {
      if (!subjectStats[lesson.subject]) {
        subjectStats[lesson.subject] = {
          testsCompleted: 0,
          lessonsCompleted: 0,
          averageScore: 0,
          scores: [],
          lastActivity: lesson.completedAt,
        };
      }

      subjectStats[lesson.subject].lessonsCompleted++;

      if (lesson.completedAt > subjectStats[lesson.subject].lastActivity) {
        subjectStats[lesson.subject].lastActivity = lesson.completedAt;
      }
    });

    // Calculate average scores for each subject
    Object.keys(subjectStats).forEach((subject) => {
      const scores = subjectStats[subject].scores;
      subjectStats[subject].averageScore =
        scores.length > 0
          ? Math.round(
              scores.reduce((sum: number, score: number) => sum + score, 0) /
                scores.length,
            )
          : 0;
      delete subjectStats[subject].scores; // Remove temporary scores array
    });

    return {
      testsCompleted: tests,
      lessonsCompleted: lessons,
      totalTestsTaken,
      totalLessonsWatched,
      averageScore,
      subjectStats,
    };
  }

  // Get recent activity (last 5 activities)
  getRecentActivity(): Array<{
    type: "test" | "lesson";
    subject: string;
    title: string;
    score?: number;
    completedAt: Date;
  }> {
    const tests = this.getCompletedTests();
    const lessons = this.getCompletedLessons();

    const activities = [
      ...tests.map((test) => ({
        type: "test" as const,
        subject: test.subject,
        title: `${test.subject} Test`,
        score: test.score,
        completedAt: test.completedAt,
      })),
      ...lessons.map((lesson) => ({
        type: "lesson" as const,
        subject: lesson.subject,
        title: lesson.lessonTitle,
        completedAt: lesson.completedAt,
      })),
    ];

    return activities
      .sort((a, b) => b.completedAt.getTime() - a.completedAt.getTime())
      .slice(0, 5);
  }

  // Check if user has any activity
  hasAnyActivity(): boolean {
    return (
      this.getCompletedTests().length > 0 ||
      this.getCompletedLessons().length > 0
    );
  }

  // Get subject-specific progress
  getSubjectProgress(subject: string): {
    testsCompleted: number;
    lessonsCompleted: number;
    averageScore: number;
    lastActivity?: Date;
  } {
    const progress = this.getUserProgress();
    return (
      progress.subjectStats[subject] || {
        testsCompleted: 0,
        lessonsCompleted: 0,
        averageScore: 0,
      }
    );
  }

  // Clear all progress (for testing/reset)
  clearAllProgress(): void {
    localStorage.removeItem(this.TESTS_KEY);
    localStorage.removeItem(this.LESSONS_KEY);
  }
}

export const progressService = new ProgressService();
