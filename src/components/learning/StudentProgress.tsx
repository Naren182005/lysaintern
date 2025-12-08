import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Trophy,
  Star,
  Zap,
  Target,
  BookOpen,
  CheckCircle,
  Clock,
  Award,
  TrendingUp,
} from "lucide-react";

interface StudentProgressProps {
  subject: string;
  totalLessons: number;
  currentLesson?: string;
}

interface ProgressStats {
  totalPoints: number;
  lessonsCompleted: number;
  quizzesCompleted: number;
  averageScore: number;
  streak: number;
  rank: string;
  achievements: string[];
}

const StudentProgress: React.FC<StudentProgressProps> = ({
  subject,
  totalLessons,
  currentLesson,
}) => {
  const [stats, setStats] = useState<ProgressStats>({
    totalPoints: 0,
    lessonsCompleted: 0,
    quizzesCompleted: 0,
    averageScore: 0,
    streak: 0,
    rank: "Beginner",
    achievements: [],
  });

  useEffect(() => {
    calculateProgress();
  }, [subject, currentLesson]);

  const calculateProgress = () => {
    // Get all completed lessons for this subject
    const completedLessons = [];
    const quizScores = [];
    let totalPoints = 0;

    // Check localStorage for completed lessons
    for (let i = 0; i < 20; i++) {
      // Check up to 20 lessons
      const lessonKey = `quiz_completed_${subject.toLowerCase()}-lesson-${i}`;
      const scoreKey = `quiz_score_${subject.toLowerCase()}-lesson-${i}`;

      if (localStorage.getItem(lessonKey) === "true") {
        completedLessons.push(i);
        const score = parseInt(localStorage.getItem(scoreKey) || "0");
        quizScores.push(score);

        // Calculate points based on score
        if (score >= 80) totalPoints += 100;
        else if (score >= 60) totalPoints += 70;
        else totalPoints += 30;
      }
    }

    const averageScore =
      quizScores.length > 0
        ? Math.round(quizScores.reduce((a, b) => a + b, 0) / quizScores.length)
        : 0;

    // Calculate streak (consecutive days of learning)
    const streak = calculateStreak();

    // Determine rank based on points
    const rank = getRank(totalPoints);

    // Get achievements
    const achievements = getAchievements(
      completedLessons.length,
      averageScore,
      streak,
      totalPoints,
    );

    setStats({
      totalPoints,
      lessonsCompleted: completedLessons.length,
      quizzesCompleted: quizScores.length,
      averageScore,
      streak,
      rank,
      achievements,
    });
  };

  const calculateStreak = (): number => {
    // Simple streak calculation based on localStorage
    const streakKey = `learning_streak_${subject}`;
    const lastActiveKey = `last_active_${subject}`;

    const today = new Date().toDateString();
    const lastActive = localStorage.getItem(lastActiveKey);
    const currentStreak = parseInt(localStorage.getItem(streakKey) || "0");

    if (lastActive === today) {
      return currentStreak;
    } else if (lastActive === new Date(Date.now() - 86400000).toDateString()) {
      // Yesterday
      const newStreak = currentStreak + 1;
      localStorage.setItem(streakKey, newStreak.toString());
      localStorage.setItem(lastActiveKey, today);
      return newStreak;
    } else {
      // Streak broken
      localStorage.setItem(streakKey, "1");
      localStorage.setItem(lastActiveKey, today);
      return 1;
    }
  };

  const getRank = (points: number): string => {
    if (points >= 1000) return "Master";
    if (points >= 500) return "Expert";
    if (points >= 200) return "Advanced";
    if (points >= 100) return "Intermediate";
    return "Beginner";
  };

  const getAchievements = (
    completed: number,
    avgScore: number,
    streak: number,
    points: number,
  ): string[] => {
    const achievements = [];

    if (completed >= 1) achievements.push("First Steps");
    if (completed >= 5) achievements.push("Getting Started");
    if (completed >= 10) achievements.push("Dedicated Learner");
    if (avgScore >= 80) achievements.push("High Achiever");
    if (avgScore >= 90) achievements.push("Perfectionist");
    if (streak >= 3) achievements.push("Consistent");
    if (streak >= 7) achievements.push("Weekly Warrior");
    if (points >= 500) achievements.push("Point Master");

    return achievements;
  };

  const getRankColor = (rank: string) => {
    switch (rank) {
      case "Master":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "Expert":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "Advanced":
        return "bg-green-100 text-green-800 border-green-200";
      case "Intermediate":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const completionPercentage = Math.round(
    (stats.lessonsCompleted / totalLessons) * 100,
  );

  return (
    <div className="space-y-4">
      {/* Main Progress Card */}
      <Card className="bg-gradient-to-r from-app-blue-50 to-app-teal-50 border-app-blue-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl text-app-blue-900">
                {subject} Progress
              </CardTitle>
              <CardDescription>
                Keep learning to unlock achievements and climb the ranks!
              </CardDescription>
            </div>
            <Badge className={getRankColor(stats.rank)}>
              <Trophy className="h-3 w-3 mr-1" />
              {stats.rank}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Progress Bar */}
          <div>
            <div className="flex justify-between text-sm mb-2">
              <span>Course Progress</span>
              <span className="font-medium">
                {stats.lessonsCompleted} / {totalLessons} lessons
              </span>
            </div>
            <Progress value={completionPercentage} className="h-3" />
            <p className="text-xs text-muted-foreground mt-1">
              {completionPercentage}% complete
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-3 bg-white rounded-lg border">
              <Zap className="h-6 w-6 text-yellow-500 mx-auto mb-1" />
              <div className="text-lg font-bold text-app-blue-900">
                {stats.totalPoints}
              </div>
              <div className="text-xs text-muted-foreground">Points</div>
            </div>

            <div className="text-center p-3 bg-white rounded-lg border">
              <CheckCircle className="h-6 w-6 text-green-500 mx-auto mb-1" />
              <div className="text-lg font-bold text-app-blue-900">
                {stats.quizzesCompleted}
              </div>
              <div className="text-xs text-muted-foreground">Quizzes</div>
            </div>

            <div className="text-center p-3 bg-white rounded-lg border">
              <Target className="h-6 w-6 text-blue-500 mx-auto mb-1" />
              <div className="text-lg font-bold text-app-blue-900">
                {stats.averageScore}%
              </div>
              <div className="text-xs text-muted-foreground">Avg Score</div>
            </div>

            <div className="text-center p-3 bg-white rounded-lg border">
              <Clock className="h-6 w-6 text-orange-500 mx-auto mb-1" />
              <div className="text-lg font-bold text-app-blue-900">
                {stats.streak}
              </div>
              <div className="text-xs text-muted-foreground">Day Streak</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Achievements Card */}
      {stats.achievements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Award className="h-5 w-5 mr-2 text-yellow-500" />
              Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {stats.achievements.map((achievement, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="bg-yellow-100 text-yellow-800"
                >
                  <Star className="h-3 w-3 mr-1" />
                  {achievement}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Motivational Message */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardContent className="p-4">
          <div className="flex items-center">
            <TrendingUp className="h-8 w-8 text-green-500 mr-3" />
            <div>
              <h4 className="font-medium text-green-800">
                {getMotivationalMessage(stats)}
              </h4>
              <p className="text-sm text-green-600">
                {getNextGoal(stats, totalLessons)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

const getMotivationalMessage = (stats: ProgressStats): string => {
  if (stats.lessonsCompleted === 0) {
    return "Welcome to your learning journey! 🚀";
  } else if (stats.averageScore >= 90) {
    return "Outstanding performance! You're a star! ⭐";
  } else if (stats.streak >= 7) {
    return "Amazing consistency! Keep the streak alive! 🔥";
  } else if (stats.lessonsCompleted >= 10) {
    return "You're making excellent progress! 📈";
  } else {
    return "Great job! Keep up the momentum! 💪";
  }
};

const getNextGoal = (stats: ProgressStats, totalLessons: number): string => {
  if (stats.lessonsCompleted === 0) {
    return "Complete your first lesson to earn 50+ points!";
  } else if (stats.lessonsCompleted < 5) {
    return "Complete 5 lessons to unlock the 'Getting Started' achievement!";
  } else if (stats.averageScore < 80) {
    return "Aim for 80% average score to become a 'High Achiever'!";
  } else if (stats.lessonsCompleted < totalLessons) {
    return `${totalLessons - stats.lessonsCompleted} more lessons to complete the course!`;
  } else {
    return "Course completed! Try another subject to continue learning!";
  }
};

export default StudentProgress;
