import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import StudentDashboard from "@/components/gamification/StudentDashboard";

import RewardNotification from "@/components/gamification/RewardNotification";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGamification } from "@/contexts/GamificationContext";
import { useUser } from "@/contexts/UserContext";
import { progressService, UserProgress } from "@/services/progressService";
import {
  ArrowLeft,
  BookOpen,
  Target,
  TrendingUp,
  Calendar,
  Bell,
  Settings,
  Play,
  Award,
  Flame,
  Star,
  CheckCircle,
} from "lucide-react";

const StudentDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const {
    progress,
    notifications,
    unreadNotificationCount,
    markNotificationAsRead,
  } = useGamification();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showNotifications, setShowNotifications] = useState(false);
  const [userProgress, setUserProgress] = useState<UserProgress | null>(null);

  // Load user progress on component mount
  useEffect(() => {
    const loadProgress = () => {
      const progress = progressService.getUserProgress();
      setUserProgress(progress);
    };

    loadProgress();

    // Refresh progress every 30 seconds to catch updates
    const interval = setInterval(loadProgress, 30000);

    return () => clearInterval(interval);
  }, []);

  if (!user) {
    return (
      <Layout>
        <div className="container mx-auto py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">
            Please log in to view your dashboard
          </h1>
          <Button onClick={() => navigate("/login")}>Go to Login</Button>
        </div>
      </Layout>
    );
  }

  if (!progress) {
    return (
      <Layout>
        <div className="container mx-auto py-8 text-center">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mx-auto mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
          </div>
        </div>
      </Layout>
    );
  }

  const handleViewAchievements = () => {
    setActiveTab("achievements");
  };

  const handleStartLearning = () => {
    navigate("/mcq-test");
  };

  const handleNotificationClick = (notificationId: string) => {
    markNotificationAsRead(notificationId);
  };

  const getMotivationalMessage = () => {
    const messages = [
      "Keep up the great work! 🌟",
      "You're making excellent progress! 📚",
      "Learning is a journey, and you're doing amazing! 🚀",
      "Every question answered is a step forward! 💪",
      "Your dedication is inspiring! ✨",
      "Knowledge is power, and you're gaining it every day! 🧠",
    ];
    return messages[Math.floor(Math.random() * messages.length)];
  };

  return (
    <Layout>
      <div className="container mx-auto py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/")}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Welcome back, {user.name}! 👋
              </h1>
              <p className="text-gray-600 mt-1">{getMotivationalMessage()}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications */}
            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative"
              >
                <Bell className="w-4 h-4" />
                {unreadNotificationCount > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center bg-red-500 text-white text-xs">
                    {unreadNotificationCount}
                  </Badge>
                )}
              </Button>

              {showNotifications && (
                <Card className="absolute right-0 top-12 w-80 max-h-96 overflow-y-auto z-50 shadow-lg">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm">Notifications</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {notifications.length > 0 ? (
                      notifications.slice(0, 10).map((notification) => (
                        <div
                          key={notification.id}
                          className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                            notification.isRead
                              ? "bg-gray-50"
                              : "bg-blue-50 border-blue-200"
                          }`}
                          onClick={() =>
                            handleNotificationClick(notification.id)
                          }
                        >
                          <div className="flex items-start gap-2">
                            <span className="text-lg">{notification.icon}</span>
                            <div className="flex-1">
                              <div className="font-medium text-sm">
                                {notification.title}
                              </div>
                              <div className="text-xs text-gray-600">
                                {notification.message}
                              </div>
                              <div className="text-xs text-gray-400 mt-1">
                                {notification.timestamp.toLocaleDateString()}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-gray-500 text-center py-4">
                        No notifications yet
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Quick Actions */}
            <Button
              onClick={handleStartLearning}
              className="bg-blue-500 hover:bg-blue-600 flex items-center gap-2"
            >
              <Play className="w-4 h-4" />
              Start Learning
            </Button>
          </div>
        </div>

        {/* Quick Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-4 text-center">
              <Star className="w-6 h-6 mx-auto mb-2" />
              <div className="text-2xl font-bold">Level {progress.level}</div>
              <div className="text-sm opacity-90">Current Level</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-orange-500 to-red-500 text-white">
            <CardContent className="p-4 text-center">
              <Target className="w-6 h-6 mx-auto mb-2" />
              <div className="text-2xl font-bold">
                {userProgress?.totalTestsTaken || 0}
              </div>
              <div className="text-sm opacity-90">Tests Taken</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-4 text-center">
              <BookOpen className="w-6 h-6 mx-auto mb-2" />
              <div className="text-2xl font-bold">
                {userProgress?.totalLessonsWatched || 0}
              </div>
              <div className="text-sm opacity-90">Lessons Done</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardContent className="p-4 text-center">
              <CheckCircle className="w-6 h-6 mx-auto mb-2" />
              <div className="text-2xl font-bold">
                {userProgress?.testsCompleted.filter((test) => test.score >= 60)
                  .length || 0}
              </div>
              <div className="text-sm opacity-90">Tests Passed</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger
              value="achievements"
              className="flex items-center gap-2"
            >
              <Award className="w-4 h-4" />
              Achievements
            </TabsTrigger>
            <TabsTrigger value="learning" className="flex items-center gap-2">
              <Target className="w-4 h-4" />
              Learning Path
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <StudentDashboard
              progress={progress}
              onViewAchievements={handleViewAchievements}
            />
          </TabsContent>

          <TabsContent value="achievements" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  Test Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {userProgress?.testsCompleted.filter(
                          (test) => test.score >= 60,
                        ).length || 0}
                      </div>
                      <div className="text-sm text-green-700">Tests Passed</div>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {userProgress?.averageScore || 0}%
                      </div>
                      <div className="text-sm text-blue-700">Average Score</div>
                    </div>
                  </div>

                  {/* Recent Test Results */}
                  <div className="space-y-2">
                    {userProgress && userProgress.testsCompleted.length > 0 ? (
                      userProgress.testsCompleted
                        .slice(-5) // Show last 5 tests
                        .reverse() // Show most recent first
                        .map((test, index) => (
                          <div
                            key={index}
                            className="flex justify-between items-center"
                          >
                            <span className="text-sm">{test.subject} Test</span>
                            <Badge
                              className={
                                test.score >= 80
                                  ? "bg-green-100 text-green-800"
                                  : test.score >= 60
                                    ? "bg-yellow-100 text-yellow-800"
                                    : "bg-red-100 text-red-800"
                              }
                            >
                              {test.score}%
                            </Badge>
                          </div>
                        ))
                    ) : (
                      <div className="text-center py-8">
                        <Target className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-500 text-sm">Not yet done</p>
                        <p className="text-gray-400 text-xs">
                          Complete tests to see your results here
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="learning" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-blue-500" />
                  Recommended Learning Path
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Physics Path */}
                  <Card className="border-2 border-blue-200 hover:border-blue-400 transition-colors cursor-pointer">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <div className="text-3xl mb-2">⚛️</div>
                        <h3 className="font-semibold mb-2">Physics Mastery</h3>
                        <p className="text-sm text-gray-600 mb-3">
                          Master fundamental physics concepts
                        </p>
                        <Progress
                          value={
                            userProgress?.subjectStats.physics
                              ? (userProgress.subjectStats.physics
                                  .lessonsCompleted +
                                  userProgress.subjectStats.physics
                                    .testsCompleted) *
                                10
                              : 0
                          }
                          className="mb-3"
                        />
                        <div className="text-xs text-gray-500 mb-2">
                          {userProgress?.subjectStats.physics
                            ? `${userProgress.subjectStats.physics.testsCompleted} tests, ${userProgress.subjectStats.physics.lessonsCompleted} lessons`
                            : "Not yet started"}
                        </div>
                        <Button
                          size="sm"
                          className="w-full"
                          onClick={() => navigate("/mcq-test")}
                        >
                          Continue Learning
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Chemistry Path */}
                  <Card className="border-2 border-green-200 hover:border-green-400 transition-colors cursor-pointer">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <div className="text-3xl mb-2">🧪</div>
                        <h3 className="font-semibold mb-2">
                          Chemistry Explorer
                        </h3>
                        <p className="text-sm text-gray-600 mb-3">
                          Explore chemical reactions and compounds
                        </p>
                        <Progress
                          value={
                            userProgress?.subjectStats.chemistry
                              ? (userProgress.subjectStats.chemistry
                                  .lessonsCompleted +
                                  userProgress.subjectStats.chemistry
                                    .testsCompleted) *
                                10
                              : 0
                          }
                          className="mb-3"
                        />
                        <div className="text-xs text-gray-500 mb-2">
                          {userProgress?.subjectStats.chemistry
                            ? `${userProgress.subjectStats.chemistry.testsCompleted} tests, ${userProgress.subjectStats.chemistry.lessonsCompleted} lessons`
                            : "Not yet started"}
                        </div>
                        <Button
                          size="sm"
                          className="w-full"
                          onClick={() => navigate("/mcq-test")}
                        >
                          Start Journey
                        </Button>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Mathematics Path */}
                  <Card className="border-2 border-purple-200 hover:border-purple-400 transition-colors cursor-pointer">
                    <CardContent className="p-4">
                      <div className="text-center">
                        <div className="text-3xl mb-2">🧮</div>
                        <h3 className="font-semibold mb-2">Math Genius</h3>
                        <p className="text-sm text-gray-600 mb-3">
                          Solve complex mathematical problems
                        </p>
                        <Progress
                          value={
                            userProgress?.subjectStats.mathematics
                              ? (userProgress.subjectStats.mathematics
                                  .lessonsCompleted +
                                  userProgress.subjectStats.mathematics
                                    .testsCompleted) *
                                10
                              : 0
                          }
                          className="mb-3"
                        />
                        <div className="text-xs text-gray-500 mb-2">
                          {userProgress?.subjectStats.mathematics
                            ? `${userProgress.subjectStats.mathematics.testsCompleted} tests, ${userProgress.subjectStats.mathematics.lessonsCompleted} lessons`
                            : "Not yet started"}
                        </div>
                        <Button
                          size="sm"
                          className="w-full"
                          onClick={() => navigate("/mcq-test")}
                        >
                          Begin Practice
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="text-center mt-6">
                  <p className="text-gray-600 mb-4">
                    Complete lessons and tests to unlock new achievements and
                    level up!
                  </p>
                  <Button
                    size="lg"
                    onClick={handleStartLearning}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
                  >
                    Start Your Learning Adventure
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
};

export default StudentDashboardPage;
