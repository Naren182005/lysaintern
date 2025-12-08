import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useUser } from "@/contexts/UserContext";
import { useGamification } from "@/contexts/GamificationContext";
import {
  Trophy,
  BookOpen,
  Target,
  Star,
  Play,
  ArrowRight,
  Sparkles,
  Award,
  Flame,
  GraduationCap,
  Zap,
  Users,
  CheckCircle,
  TrendingUp,
  Clock,
  Calendar,
} from "lucide-react";

const EnhancedLanding: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useUser();
  const { progress } = useGamification();

  const features = [
    {
      icon: <Trophy className="w-6 h-6 text-yellow-500" />,
      title: "AI-Powered Evaluation",
      description:
        "Advanced AI analyzes and scores answer sheets automatically",
      color: "from-yellow-400 to-orange-500",
    },
    {
      icon: <Flame className="w-6 h-6 text-red-500" />,
      title: "Instant Feedback",
      description: "Get detailed feedback and suggestions for improvement",
      color: "from-red-400 to-pink-500",
    },
    {
      icon: <Star className="w-6 h-6 text-purple-500" />,
      title: "OCR Technology",
      description: "Scan handwritten answers with advanced OCR recognition",
      color: "from-purple-400 to-blue-500",
    },
    {
      icon: <Target className="w-6 h-6 text-green-500" />,
      title: "Detailed Analytics",
      description: "Track performance with comprehensive analytics and reports",
      color: "from-green-400 to-teal-500",
    },
    {
      icon: <Calendar className="w-6 h-6 text-blue-500" />,
      title: "Test Planner",
      description:
        "Create personalized study schedules with exam countdown timers",
      color: "from-blue-400 to-indigo-500",
    },
  ];

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate("/lessons");
    } else {
      navigate("/login");
    }
  };

  const handleTakeTest = () => {
    navigate("/mcq-test");
  };

  const handleViewDashboard = () => {
    navigate("/dashboard");
  };

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <div className="text-center space-y-6">
        <div className="flex justify-center mb-4">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-600 rounded-full blur-lg opacity-30 animate-pulse"></div>
            <GraduationCap className="relative w-16 h-16 text-blue-600" />
          </div>
        </div>

        <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-teal-600 bg-clip-text text-transparent">
          AI-Powered Exam Evaluation
        </h1>

        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Scan student answer sheets, compare against model answers, and get
          instant AI evaluation with detailed feedback and scoring.
        </p>

        {/* User Progress Section (if authenticated) */}
        {isAuthenticated && progress && (
          <Card className="max-w-2xl mx-auto bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                    {progress.level}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">
                      Welcome back, {user?.name}!
                    </h3>
                    <p className="text-sm text-gray-600">
                      Level {progress.level} • {progress.totalPoints} XP
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-1">
                    <Flame className="w-4 h-4 text-orange-500" />
                    <span>{progress.currentStreak} day streak</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Trophy className="w-4 h-4 text-yellow-500" />
                    <span>
                      {progress.trophies.filter((t) => t.isUnlocked).length}{" "}
                      trophies
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <Button
                  onClick={() => navigate("/lessons")}
                  className="bg-blue-500 hover:bg-blue-600"
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Continue Learning
                </Button>
                <Button
                  onClick={() => navigate("/test-planner")}
                  className="bg-purple-500 hover:bg-purple-600"
                >
                  <Calendar className="w-4 h-4 mr-2" />
                  Test Planner
                </Button>
                <Button onClick={handleTakeTest} variant="outline">
                  <Play className="w-4 h-4 mr-2" />
                  Take Test
                </Button>
                <Button onClick={handleViewDashboard} variant="outline">
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Dashboard
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            size="lg"
            onClick={() => navigate("/")}
            className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-3 text-lg"
          >
            <Sparkles className="w-5 h-5 mr-2" />
            Start Evaluating
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>

          <Button
            size="lg"
            variant="outline"
            onClick={handleTakeTest}
            className="border-2 border-blue-500 text-blue-600 hover:bg-blue-50 px-8 py-3 text-lg"
          >
            <Target className="w-5 h-5 mr-2" />
            Take Practice Test
          </Button>
        </div>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {features.map((feature, index) => (
          <Card
            key={index}
            className="relative overflow-hidden group hover:shadow-lg transition-all duration-300"
          >
            <div
              className={`absolute inset-0 bg-gradient-to-br ${feature.color} opacity-5 group-hover:opacity-10 transition-opacity`}
            ></div>
            <CardContent className="p-6 relative">
              <div className="mb-4">{feature.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-sm text-gray-600">{feature.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Stats Section */}
      <Card className="bg-gradient-to-r from-gray-50 to-blue-50">
        <CardContent className="p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Trusted by Educators Worldwide
            </h2>
            <p className="text-gray-600">
              Experience the power of AI-driven exam evaluation
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-1">10K+</div>
              <div className="text-sm text-gray-600">
                Answer Sheets Evaluated
              </div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600 mb-1">95%</div>
              <div className="text-sm text-gray-600">Accuracy Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600 mb-1">
                500+
              </div>
              <div className="text-sm text-gray-600">Schools Using</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600 mb-1">
                24/7
              </div>
              <div className="text-sm text-gray-600">AI Support</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Call to Action */}
      <div className="text-center space-y-4">
        <h2 className="text-2xl font-bold text-gray-900">
          Ready to Transform Your Evaluation Process?
        </h2>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Join our platform today and experience the future of exam evaluation
          with AI-powered analysis, instant feedback, and comprehensive
          reporting.
        </p>
        <Button
          size="lg"
          onClick={() => navigate("/")}
          className="bg-gradient-to-r from-teal-500 to-blue-600 hover:from-teal-600 hover:to-blue-700 text-white px-8 py-3"
        >
          <Play className="w-5 h-5 mr-2" />
          Start Evaluating Today
        </Button>
      </div>
    </div>
  );
};

export default EnhancedLanding;
