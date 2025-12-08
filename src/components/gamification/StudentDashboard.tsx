import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { StudentProgress, LEVEL_THRESHOLDS } from "@/types/gamification";
import {
  User,
  Trophy,
  Award,
  Target,
  Calendar,
  TrendingUp,
  BookOpen,
  FileText,
  Star,
  Flame,
  BarChart3,
  Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface StudentDashboardProps {
  progress: StudentProgress;
  onViewAchievements: () => void;
  className?: string;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({
  progress,
  onViewAchievements,
  className,
}) => {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const unlockedTrophies = progress.trophies.filter((t) => t.isUnlocked);
  const earnedBadges = progress.badges.filter((b) => b.isEarned);

  const currentLevelXP = LEVEL_THRESHOLDS[progress.level - 1] || 0;
  const nextLevelXP = LEVEL_THRESHOLDS[progress.level] || progress.totalPoints;
  const xpProgress = progress.totalPoints - currentLevelXP;
  const xpNeeded = nextLevelXP - currentLevelXP;
  const levelProgress = xpNeeded > 0 ? (xpProgress / xpNeeded) * 100 : 100;

  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 12) return "Good Morning";
    if (hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  const getStreakColor = (streak: number) => {
    if (streak >= 30) return "text-purple-600 bg-purple-100";
    if (streak >= 14) return "text-orange-600 bg-orange-100";
    if (streak >= 7) return "text-red-600 bg-red-100";
    if (streak >= 3) return "text-yellow-600 bg-yellow-100";
    return "text-gray-600 bg-gray-100";
  };

  const getSubjectStats = () => {
    return Object.entries(progress.subjectProgress).map(([subject, stats]) => ({
      subject: subject.charAt(0).toUpperCase() + subject.slice(1),
      ...stats,
    }));
  };

  const getRecentAchievements = () => {
    const allAchievements = [
      ...unlockedTrophies.map((t) => ({ ...t, type: "trophy" as const })),
      ...earnedBadges.map((b) => ({
        ...b,
        type: "badge" as const,
        unlockedAt: b.earnedAt,
      })),
    ];

    return allAchievements
      .filter((a) => a.unlockedAt)
      .sort(
        (a, b) =>
          new Date(b.unlockedAt!).getTime() - new Date(a.unlockedAt!).getTime(),
      )
      .slice(0, 3);
  };

  const formatDate = (date: Date) => {
    return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(
      Math.ceil((date.getTime() - Date.now()) / (1000 * 60 * 60 * 24)),
      "day",
    );
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Welcome Header */}
      <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold mb-1">{getGreeting()}! 👋</h1>
              <p className="text-blue-100">
                Ready to continue your learning journey?
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-blue-100">Current Level</div>
              <div className="text-3xl font-bold">{progress.level}</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Level Progress */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Star className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <div className="text-sm text-gray-600">Level Progress</div>
                <div className="font-semibold">Level {progress.level}</div>
                <Progress value={levelProgress} className="h-2 mt-1" />
                <div className="text-xs text-gray-500 mt-1">
                  {xpProgress}/{xpNeeded} XP
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Learning Streak */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Flame className="w-5 h-5 text-orange-600" />
              </div>
              <div className="flex-1">
                <div className="text-sm text-gray-600">Learning Streak</div>
                <div className="font-semibold">
                  {progress.currentStreak} days
                </div>
                <Badge
                  className={cn(
                    "text-xs mt-1",
                    getStreakColor(progress.currentStreak),
                  )}
                >
                  {progress.currentStreak >= 7 ? "On Fire!" : "Keep Going!"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lessons Completed */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <BookOpen className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <div className="text-sm text-gray-600">Lessons</div>
                <div className="font-semibold">{progress.lessonsCompleted}</div>
                <div className="text-xs text-gray-500">Completed</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tests Completed */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <FileText className="w-5 h-5 text-purple-600" />
              </div>
              <div className="flex-1">
                <div className="text-sm text-gray-600">Tests</div>
                <div className="font-semibold">{progress.testsCompleted}</div>
                <div className="text-xs text-gray-500">
                  Avg: {progress.averageScore.toFixed(1)}%
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Achievements Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Achievements
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <Trophy className="w-6 h-6 text-yellow-600 mx-auto mb-1" />
                <div className="font-semibold text-yellow-800">
                  {unlockedTrophies.length}
                </div>
                <div className="text-xs text-yellow-600">Trophies</div>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <Award className="w-6 h-6 text-blue-600 mx-auto mb-1" />
                <div className="font-semibold text-blue-800">
                  {earnedBadges.length}
                </div>
                <div className="text-xs text-blue-600">Badges</div>
              </div>
            </div>

            {/* Recent Achievements */}
            <div className="space-y-2 mb-4">
              <h4 className="font-medium text-sm text-gray-700">
                Recent Achievements
              </h4>
              {getRecentAchievements().length > 0 ? (
                getRecentAchievements().map((achievement, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 p-2 bg-gray-50 rounded"
                  >
                    <span className="text-lg">{achievement.icon}</span>
                    <div className="flex-1">
                      <div className="text-sm font-medium">
                        {achievement.name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {achievement.unlockedAt &&
                          formatDate(new Date(achievement.unlockedAt))}
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {achievement.type}
                    </Badge>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-500">
                  Complete lessons to earn achievements!
                </p>
              )}
            </div>

            <Button
              onClick={onViewAchievements}
              variant="outline"
              className="w-full"
            >
              View All Achievements
            </Button>
          </CardContent>
        </Card>

        {/* Subject Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-green-500" />
              Subject Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {getSubjectStats().length > 0 ? (
                getSubjectStats().map((subject, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{subject.subject}</span>
                      <Badge variant="outline" className="text-xs">
                        {subject.averageScore.toFixed(1)}% avg
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <BookOpen className="w-3 h-3 text-blue-500" />
                        <span>{subject.lessonsCompleted} lessons</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <FileText className="w-3 h-3 text-purple-500" />
                        <span>{subject.testsCompleted} tests</span>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Last activity:{" "}
                      {formatDate(new Date(subject.lastActivity))}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8">
                  <Target className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                  <p className="text-gray-500">
                    Start learning to see your progress!
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            Quick Stats
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {progress.totalPoints}
              </div>
              <div className="text-sm text-gray-600">Total XP</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {progress.longestStreak}
              </div>
              <div className="text-sm text-gray-600">Best Streak</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {Math.floor(
                  (Date.now() - progress.joinDate.getTime()) /
                    (1000 * 60 * 60 * 24),
                )}
              </div>
              <div className="text-sm text-gray-600">Days Learning</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {progress.lessonsCompleted + progress.testsCompleted}
              </div>
              <div className="text-sm text-gray-600">Total Activities</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default StudentDashboard;
