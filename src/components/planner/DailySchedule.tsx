import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Clock,
  CheckCircle2,
  BookOpen,
  Target,
  Calendar,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Award,
  TrendingUp,
} from "lucide-react";
import { toast } from "@/components/ui/accessible-toast";

interface DailyScheduleProps {
  subjects: string[];
  dailyHours: number;
  examDate: Date;
}

interface StudySession {
  id: string;
  subject: string;
  duration: number; // in minutes
  completed: boolean;
  startTime?: Date;
  endTime?: Date;
  notes?: string;
}

interface DailyProgress {
  date: string;
  sessions: StudySession[];
  totalTimeSpent: number;
  completionPercentage: number;
}

const DailySchedule: React.FC<DailyScheduleProps> = ({
  subjects,
  dailyHours,
  examDate,
}) => {
  const [currentSession, setCurrentSession] = useState<StudySession | null>(
    null,
  );
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [dailyProgress, setDailyProgress] = useState<DailyProgress | null>(
    null,
  );
  const [todaySessions, setTodaySessions] = useState<StudySession[]>([]);

  // Generate today's study sessions
  const generateTodaySessions = (): StudySession[] => {
    const totalMinutes = dailyHours * 60;
    const minutesPerSubject = Math.floor(totalMinutes / subjects.length);
    const remainingMinutes = totalMinutes % subjects.length;

    return subjects.map((subject, index) => ({
      id: `session-${Date.now()}-${index}`,
      subject,
      duration: minutesPerSubject + (index < remainingMinutes ? 1 : 0),
      completed: false,
    }));
  };

  // Load today's progress
  useEffect(() => {
    const today = new Date().toDateString();
    const savedProgress = localStorage.getItem(`daily-progress-${today}`);

    if (savedProgress) {
      const progress: DailyProgress = JSON.parse(savedProgress);
      setDailyProgress(progress);
      setTodaySessions(progress.sessions);
    } else {
      const sessions = generateTodaySessions();
      setTodaySessions(sessions);

      const newProgress: DailyProgress = {
        date: today,
        sessions,
        totalTimeSpent: 0,
        completionPercentage: 0,
      };
      setDailyProgress(newProgress);
    }
  }, [subjects, dailyHours]);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isTimerRunning && currentSession) {
      interval = setInterval(() => {
        setTimerSeconds((prev) => prev + 1);
      }, 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, currentSession]);

  // Save progress to localStorage
  const saveProgress = (progress: DailyProgress) => {
    const today = new Date().toDateString();
    localStorage.setItem(`daily-progress-${today}`, JSON.stringify(progress));
    setDailyProgress(progress);
  };

  // Start study session
  const startSession = (session: StudySession) => {
    if (currentSession && isTimerRunning) {
      toast.error("Please complete the current session first");
      return;
    }

    setCurrentSession(session);
    setTimerSeconds(0);
    setIsTimerRunning(true);

    toast.success(`Started studying ${session.subject}`, {
      description: `Target duration: ${session.duration} minutes`,
    });
  };

  // Pause/Resume timer
  const toggleTimer = () => {
    setIsTimerRunning(!isTimerRunning);
    toast.info(isTimerRunning ? "Timer paused" : "Timer resumed");
  };

  // Complete session
  const completeSession = () => {
    if (!currentSession || !dailyProgress) return;

    const timeSpentMinutes = Math.floor(timerSeconds / 60);
    const updatedSessions = todaySessions.map((session) =>
      session.id === currentSession.id
        ? {
            ...session,
            completed: true,
            startTime: new Date(Date.now() - timerSeconds * 1000),
            endTime: new Date(),
          }
        : session,
    );

    const totalTimeSpent = dailyProgress.totalTimeSpent + timeSpentMinutes;
    const completedSessions = updatedSessions.filter((s) => s.completed).length;
    const completionPercentage =
      (completedSessions / updatedSessions.length) * 100;

    const newProgress: DailyProgress = {
      ...dailyProgress,
      sessions: updatedSessions,
      totalTimeSpent,
      completionPercentage,
    };

    setTodaySessions(updatedSessions);
    saveProgress(newProgress);
    setCurrentSession(null);
    setIsTimerRunning(false);
    setTimerSeconds(0);

    toast.success(`Completed ${currentSession.subject} session!`, {
      description: `Studied for ${timeSpentMinutes} minutes`,
    });

    // Check if all sessions are completed
    if (completionPercentage === 100) {
      toast.success("🎉 Daily study goal completed!", {
        description:
          "Great job! You've finished all your study sessions for today.",
      });
    }
  };

  // Reset timer
  const resetTimer = () => {
    setTimerSeconds(0);
    setIsTimerRunning(false);
    toast.info("Timer reset");
  };

  // Format time display
  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
    }
    return `${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Calculate days until exam
  const daysUntilExam = Math.ceil(
    (examDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24),
  );

  if (!dailyProgress) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Daily Overview */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Today's Study Plan
          </CardTitle>
          <CardDescription>
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {dailyHours}h
              </div>
              <div className="text-xs text-muted-foreground">Daily Target</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {Math.floor(dailyProgress.totalTimeSpent / 60)}h{" "}
                {dailyProgress.totalTimeSpent % 60}m
              </div>
              <div className="text-xs text-muted-foreground">Time Studied</div>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {todaySessions.filter((s) => s.completed).length}/
                {todaySessions.length}
              </div>
              <div className="text-xs text-muted-foreground">Sessions Done</div>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {daysUntilExam}
              </div>
              <div className="text-xs text-muted-foreground">Days to Exam</div>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span>Daily Progress</span>
              <span>{dailyProgress.completionPercentage.toFixed(0)}%</span>
            </div>
            <Progress
              value={dailyProgress.completionPercentage}
              className="h-3"
            />
          </div>
        </CardContent>
      </Card>

      {/* Current Session Timer */}
      {currentSession && (
        <Card className="shadow-lg border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-900">
              <Timer className="h-5 w-5" />
              Current Session: {currentSession.subject}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center mb-6">
              <div className="text-4xl font-bold text-blue-600 mb-2">
                {formatTime(timerSeconds)}
              </div>
              <div className="text-sm text-muted-foreground">
                Target: {currentSession.duration} minutes
              </div>
              <Progress
                value={(timerSeconds / (currentSession.duration * 60)) * 100}
                className="mt-2 h-2"
              />
            </div>

            <div className="flex justify-center gap-3">
              <Button
                onClick={toggleTimer}
                variant={isTimerRunning ? "outline" : "default"}
                className={
                  isTimerRunning
                    ? "border-orange-500 text-orange-600"
                    : "bg-green-500 hover:bg-green-600"
                }
              >
                {isTimerRunning ? (
                  <Pause className="h-4 w-4 mr-2" />
                ) : (
                  <Play className="h-4 w-4 mr-2" />
                )}
                {isTimerRunning ? "Pause" : "Resume"}
              </Button>

              <Button onClick={resetTimer} variant="outline">
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset
              </Button>

              <Button
                onClick={completeSession}
                className="bg-blue-500 hover:bg-blue-600"
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Complete
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Study Sessions */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Study Sessions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {todaySessions.map((session, index) => (
              <div
                key={session.id}
                className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                  session.completed
                    ? "bg-green-50 border-green-200"
                    : currentSession?.id === session.id
                      ? "bg-blue-50 border-blue-300"
                      : "bg-gray-50 border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                      session.completed
                        ? "bg-green-500 text-white"
                        : currentSession?.id === session.id
                          ? "bg-blue-500 text-white"
                          : "bg-gray-300 text-gray-600"
                    }`}
                  >
                    {session.completed ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      index + 1
                    )}
                  </div>
                  <div>
                    <div className="font-medium">{session.subject}</div>
                    <div className="text-sm text-muted-foreground">
                      {session.duration} minutes
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {session.completed ? (
                    <Badge className="bg-green-100 text-green-800 border-green-200">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Completed
                    </Badge>
                  ) : currentSession?.id === session.id ? (
                    <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                      <Timer className="h-3 w-3 mr-1" />
                      In Progress
                    </Badge>
                  ) : (
                    <Button
                      onClick={() => startSession(session)}
                      size="sm"
                      disabled={!!currentSession}
                    >
                      <Play className="h-4 w-4 mr-1" />
                      Start
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DailySchedule;
