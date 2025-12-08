import React, { useState, useEffect } from "react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Calendar,
  Clock,
  Brain,
  Target,
  TrendingUp,
  Zap,
  Trophy,
  AlertTriangle,
  CheckCircle,
  BookOpen,
  BarChart3,
  Lightbulb,
  Timer,
  Star,
  Award,
  Flame,
  Users,
  Medal,
} from "lucide-react";
import { toast } from "@/components/ui/accessible-toast";

interface TestSchedule {
  id: string;
  title: string;
  subject: string;
  type: "mock" | "chapter" | "revision" | "weak-area" | "speed";
  difficulty: "easy" | "medium" | "hard";
  duration: number; // in minutes
  scheduledTime: Date;
  priority: "high" | "medium" | "low";
  aiReason: string;
  estimatedScore: number;
  topics: string[];
  isCompleted: boolean;
  actualScore?: number;
}

interface StudentProfile {
  weakAreas: string[];
  strongAreas: string[];
  averageScore: number;
  studyStreak: number;
  preferredStudyTime: "morning" | "afternoon" | "evening";
  examDate: Date;
  targetScore: number;
  recentPerformance: number[];
}

interface AITestSchedulerProps {
  examType: "NEET" | "JEE" | "CBSE";
  onScheduleTest?: (test: TestSchedule) => void;
}

const AITestScheduler: React.FC<AITestSchedulerProps> = ({
  examType,
  onScheduleTest,
}) => {
  const [schedule, setSchedule] = useState<TestSchedule[]>([]);
  const [studentProfile, setStudentProfile] = useState<StudentProfile>({
    weakAreas: ["Organic Chemistry", "Calculus", "Modern Physics"],
    strongAreas: ["Algebra", "Mechanics", "Inorganic Chemistry"],
    averageScore: 78.5,
    studyStreak: 45,
    preferredStudyTime: "evening",
    examDate: new Date("2025-05-05"),
    targetScore: 650,
    recentPerformance: [75, 82, 79, 85, 88, 84, 91],
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  // AI-powered test generation
  const generateAISchedule = async () => {
    setIsGenerating(true);

    // Simulate AI processing
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const aiGeneratedTests: TestSchedule[] = [
      {
        id: "1",
        title: "Organic Chemistry Intensive",
        subject: "Chemistry",
        type: "weak-area",
        difficulty: "medium",
        duration: 90,
        scheduledTime: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        priority: "high",
        aiReason:
          "AI detected 23% below average in Organic Chemistry. Focused practice needed.",
        estimatedScore: 65,
        topics: ["Hydrocarbons", "Functional Groups", "Reaction Mechanisms"],
        isCompleted: false,
      },
      {
        id: "2",
        title: "Physics Mock Test #47",
        subject: "Physics",
        type: "mock",
        difficulty: "hard",
        duration: 180,
        scheduledTime: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // Day after tomorrow
        priority: "high",
        aiReason:
          "Full-length practice recommended based on your improving trend.",
        estimatedScore: 85,
        topics: ["Mechanics", "Thermodynamics", "Optics", "Modern Physics"],
        isCompleted: false,
      },
      {
        id: "3",
        title: "Calculus Speed Test",
        subject: "Mathematics",
        type: "speed",
        difficulty: "medium",
        duration: 45,
        scheduledTime: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        priority: "medium",
        aiReason:
          "Speed improvement needed. Current solving time 15% above optimal.",
        estimatedScore: 82,
        topics: ["Derivatives", "Integration", "Limits"],
        isCompleted: false,
      },
      {
        id: "4",
        title: "Biology Revision Test",
        subject: "Biology",
        type: "revision",
        difficulty: "easy",
        duration: 60,
        scheduledTime: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
        priority: "low",
        aiReason:
          "Maintain strong performance in Biology with regular revision.",
        estimatedScore: 92,
        topics: ["Cell Biology", "Genetics", "Ecology"],
        isCompleted: false,
      },
      {
        id: "5",
        title: "Weak Areas Combo Test",
        subject: "Mixed",
        type: "weak-area",
        difficulty: "hard",
        duration: 120,
        scheduledTime: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
        priority: "high",
        aiReason:
          "AI-curated test focusing on your top 3 weak areas for maximum improvement.",
        estimatedScore: 70,
        topics: ["Organic Chemistry", "Calculus", "Modern Physics"],
        isCompleted: false,
      },
    ];

    setSchedule(aiGeneratedTests);
    setIsGenerating(false);

    toast.success("AI Schedule Generated! 🤖", {
      description: `${aiGeneratedTests.length} personalized tests scheduled based on your performance data.`,
    });
  };

  // Get priority color
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800 border-red-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low":
        return "bg-green-100 text-green-800 border-green-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  // Get test type icon
  const getTestTypeIcon = (type: string) => {
    switch (type) {
      case "mock":
        return <Trophy className="h-4 w-4" />;
      case "chapter":
        return <BookOpen className="h-4 w-4" />;
      case "revision":
        return <CheckCircle className="h-4 w-4" />;
      case "weak-area":
        return <Target className="h-4 w-4" />;
      case "speed":
        return <Zap className="h-4 w-4" />;
      default:
        return <Brain className="h-4 w-4" />;
    }
  };

  // Calculate days until exam
  const daysUntilExam = Math.ceil(
    (studentProfile.examDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
  );

  // Calculate performance trend
  const performanceTrend =
    studentProfile.recentPerformance.length > 1
      ? studentProfile.recentPerformance[
          studentProfile.recentPerformance.length - 1
        ] -
        studentProfile.recentPerformance[
          studentProfile.recentPerformance.length - 2
        ]
      : 0;

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* AI Dashboard Header */}
      <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-purple-900">
            <Brain className="h-6 w-6" />
            AI-Powered Test Scheduler
          </CardTitle>
          <CardDescription className="text-purple-700">
            Personalized test scheduling based on your performance, weak areas,
            and exam timeline
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-white/50">
              <CardContent className="p-4 text-center">
                <Calendar className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-blue-700">
                  {daysUntilExam}
                </div>
                <div className="text-sm text-blue-600">Days to Exam</div>
              </CardContent>
            </Card>

            <Card className="bg-white/50">
              <CardContent className="p-4 text-center">
                <TrendingUp className="h-6 w-6 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-700">
                  {performanceTrend > 0 ? "+" : ""}
                  {performanceTrend}%
                </div>
                <div className="text-sm text-green-600">Recent Trend</div>
              </CardContent>
            </Card>

            <Card className="bg-white/50">
              <CardContent className="p-4 text-center">
                <Flame className="h-6 w-6 text-orange-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-orange-700">
                  {studentProfile.studyStreak}
                </div>
                <div className="text-sm text-orange-600">Day Streak</div>
              </CardContent>
            </Card>

            <Card className="bg-white/50">
              <CardContent className="p-4 text-center">
                <Star className="h-6 w-6 text-yellow-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-yellow-700">
                  {studentProfile.averageScore}%
                </div>
                <div className="text-sm text-yellow-600">Avg Score</div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* AI Insights */}
      <Card className="border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-yellow-500" />
            AI Insights & Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <h4 className="font-semibold text-red-700 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Areas Needing Attention
              </h4>
              {studentProfile.weakAreas.map((area, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 bg-red-50 rounded"
                >
                  <span className="text-sm">{area}</span>
                  <Badge variant="destructive" className="text-xs">
                    Weak
                  </Badge>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <h4 className="font-semibold text-green-700 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Strong Areas
              </h4>
              {studentProfile.strongAreas.map((area, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-2 bg-green-50 rounded"
                >
                  <span className="text-sm">{area}</span>
                  <Badge className="bg-green-100 text-green-800 text-xs">
                    Strong
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test Schedule Tabs */}
      <Tabs defaultValue="schedule" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="schedule">AI Schedule</TabsTrigger>
          <TabsTrigger value="analytics">Performance Analytics</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
        </TabsList>

        <TabsContent value="schedule" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">
              Your Personalized Test Schedule
            </h3>
            <Button
              onClick={generateAISchedule}
              disabled={isGenerating}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isGenerating ? (
                <>
                  <Brain className="h-4 w-4 mr-2 animate-spin" />
                  AI Generating...
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4 mr-2" />
                  Generate AI Schedule
                </>
              )}
            </Button>
          </div>

          <div className="space-y-4">
            {schedule.map((test) => (
              <Card
                key={test.id}
                className="border-l-4 border-l-purple-500 hover:shadow-md transition-shadow"
              >
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        {getTestTypeIcon(test.type)}
                      </div>
                      <div>
                        <h4 className="font-semibold text-lg">{test.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {test.subject}
                        </p>
                        <div className="flex gap-2 mt-2">
                          <Badge className={getPriorityColor(test.priority)}>
                            {test.priority.toUpperCase()}
                          </Badge>
                          <Badge variant="outline">
                            <Timer className="h-3 w-3 mr-1" />
                            {test.duration} min
                          </Badge>
                          <Badge variant="outline">{test.difficulty}</Badge>
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-sm text-muted-foreground">
                        {test.scheduledTime.toLocaleDateString()}
                      </div>
                      <div className="text-sm font-medium">
                        {test.scheduledTime.toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                      <div className="text-xs text-green-600 mt-1">
                        Est. Score: {test.estimatedScore}%
                      </div>
                    </div>
                  </div>

                  <div className="bg-blue-50 p-3 rounded-lg mb-4">
                    <div className="flex items-start gap-2">
                      <Brain className="h-4 w-4 text-blue-600 mt-0.5" />
                      <div>
                        <div className="text-sm font-medium text-blue-900">
                          AI Recommendation:
                        </div>
                        <div className="text-sm text-blue-700">
                          {test.aiReason}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-4">
                    {test.topics.map((topic, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="text-xs"
                      >
                        {topic}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className="text-sm text-muted-foreground">
                        Difficulty:{" "}
                        <span className="font-medium">{test.difficulty}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Type: <span className="font-medium">{test.type}</span>
                      </div>
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        Reschedule
                      </Button>
                      <Button
                        size="sm"
                        className="bg-purple-600 hover:bg-purple-700"
                        onClick={() => onScheduleTest?.(test)}
                      >
                        Start Test
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Performance Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {studentProfile.recentPerformance.map((score, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="text-sm w-16">Test {index + 1}</div>
                      <Progress value={score} className="flex-1" />
                      <div className="text-sm font-medium w-12">{score}%</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Goal Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Current Average</span>
                      <span>{studentProfile.averageScore}%</span>
                    </div>
                    <Progress
                      value={
                        (studentProfile.averageScore /
                          studentProfile.targetScore) *
                        100
                      }
                    />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Target Score</span>
                      <span>{studentProfile.targetScore}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {studentProfile.targetScore - studentProfile.averageScore}{" "}
                      points to go
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="leaderboard" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Weekly Leaderboard
              </CardTitle>
              <CardDescription>
                Compete with students preparing for {examType}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  {
                    rank: 1,
                    name: "You",
                    score: 892,
                    streak: 45,
                    badge: "gold",
                  },
                  {
                    rank: 2,
                    name: "Arjun K.",
                    score: 885,
                    streak: 38,
                    badge: "silver",
                  },
                  {
                    rank: 3,
                    name: "Priya S.",
                    score: 878,
                    streak: 42,
                    badge: "bronze",
                  },
                  {
                    rank: 4,
                    name: "Rahul M.",
                    score: 865,
                    streak: 35,
                    badge: null,
                  },
                  {
                    rank: 5,
                    name: "Sneha R.",
                    score: 852,
                    streak: 28,
                    badge: null,
                  },
                ].map((student) => (
                  <div
                    key={student.rank}
                    className={`flex items-center justify-between p-3 rounded-lg ${
                      student.name === "You"
                        ? "bg-blue-50 border border-blue-200"
                        : "bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          student.badge === "gold"
                            ? "bg-yellow-400 text-yellow-900"
                            : student.badge === "silver"
                              ? "bg-gray-300 text-gray-700"
                              : student.badge === "bronze"
                                ? "bg-orange-400 text-orange-900"
                                : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        {student.rank}
                      </div>
                      <div>
                        <div className="font-medium">{student.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {student.streak} day streak
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">{student.score}</div>
                      <div className="text-sm text-muted-foreground">
                        points
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AITestScheduler;
