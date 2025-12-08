import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useGamification } from "@/contexts/GamificationContext";
import RewardNotification from "@/components/gamification/RewardNotification";
import {
  Play,
  CheckCircle,
  Clock,
  BookOpen,
  Star,
  Trophy,
  Target,
  Youtube,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LessonCardProps {
  id: string;
  title: string;
  description: string;
  subject: string;
  difficulty: "easy" | "medium" | "hard";
  duration: number; // in minutes
  videoUrl?: string;
  isCompleted?: boolean;
  progress?: number; // 0-100
  className?: string;
  onComplete?: () => void;
}

const LessonCard: React.FC<LessonCardProps> = ({
  id,
  title,
  description,
  subject,
  difficulty,
  duration,
  videoUrl,
  isCompleted = false,
  progress = 0,
  className,
  onComplete,
}) => {
  const { completeLesson, rewards, clearRewards } = useGamification();
  const [isWatching, setIsWatching] = useState(false);
  const [showRewards, setShowRewards] = useState(false);
  const [localProgress, setLocalProgress] = useState(progress);
  const [localCompleted, setLocalCompleted] = useState(isCompleted);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-100 text-green-800 border-green-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "hard":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getDifficultyIcon = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "🟢";
      case "medium":
        return "🟡";
      case "hard":
        return "🔴";
      default:
        return "⚪";
    }
  };

  const handleStartLesson = () => {
    setIsWatching(true);

    // Simulate lesson progress
    const progressInterval = setInterval(() => {
      setLocalProgress((prev) => {
        const newProgress = prev + 10;
        if (newProgress >= 100) {
          clearInterval(progressInterval);
          handleCompleteLesson();
          return 100;
        }
        return newProgress;
      });
    }, 1000); // Update every second for demo
  };

  const handleCompleteLesson = async () => {
    if (localCompleted) return;

    setLocalCompleted(true);
    setLocalProgress(100);
    setIsWatching(false);

    try {
      const earnedRewards = await completeLesson(subject);
      if (earnedRewards.length > 0) {
        setShowRewards(true);
      }

      if (onComplete) {
        onComplete();
      }
    } catch (error) {
      console.error("Error completing lesson:", error);
    }
  };

  const handleWatchVideo = () => {
    if (videoUrl) {
      window.open(videoUrl, "_blank");
      // Start progress simulation when video is opened
      handleStartLesson();
    }
  };

  return (
    <>
      <Card
        className={cn(
          "transition-all duration-300 hover:shadow-lg",
          localCompleted
            ? "border-green-200 bg-green-50"
            : "hover:border-blue-300",
          className,
        )}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-lg mb-2 flex items-center gap-2">
                {localCompleted && (
                  <CheckCircle className="w-5 h-5 text-green-600" />
                )}
                <BookOpen className="w-5 h-5 text-blue-600" />
                {title}
              </CardTitle>
              <p className="text-sm text-gray-600 mb-3">{description}</p>

              <div className="flex items-center gap-2 flex-wrap">
                <Badge
                  variant="outline"
                  className={getDifficultyColor(difficulty)}
                >
                  {getDifficultyIcon(difficulty)}{" "}
                  {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                </Badge>

                <Badge variant="outline" className="text-blue-600">
                  <Clock className="w-3 h-3 mr-1" />
                  {duration} min
                </Badge>

                <Badge variant="outline" className="text-purple-600">
                  {subject.charAt(0).toUpperCase() + subject.slice(1)}
                </Badge>
              </div>
            </div>

            {localCompleted && (
              <div className="flex flex-col items-center gap-1">
                <Trophy className="w-6 h-6 text-yellow-500" />
                <span className="text-xs text-green-600 font-medium">
                  Completed!
                </span>
              </div>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Progress Bar */}
          {(localProgress > 0 || isWatching) && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Progress</span>
                <span className="font-medium">
                  {Math.round(localProgress)}%
                </span>
              </div>
              <Progress
                value={localProgress}
                className="h-2"
                indicatorClassName={
                  localCompleted ? "bg-green-500" : "bg-blue-500"
                }
              />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2">
            {!localCompleted ? (
              <>
                {videoUrl ? (
                  <Button
                    onClick={handleWatchVideo}
                    disabled={isWatching}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white"
                  >
                    <Youtube className="w-4 h-4 mr-2" />
                    {isWatching ? "Watching..." : "Watch Video"}
                  </Button>
                ) : (
                  <Button
                    onClick={handleStartLesson}
                    disabled={isWatching}
                    className="flex-1"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    {isWatching ? "In Progress..." : "Start Lesson"}
                  </Button>
                )}

                {!isWatching && localProgress > 0 && localProgress < 100 && (
                  <Button
                    variant="outline"
                    onClick={handleCompleteLesson}
                    className="flex items-center gap-2"
                  >
                    <Target className="w-4 h-4" />
                    Complete
                  </Button>
                )}
              </>
            ) : (
              <div className="flex-1 text-center py-2">
                <div className="flex items-center justify-center gap-2 text-green-600">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">Lesson Completed!</span>
                  <Star className="w-4 h-4 text-yellow-500" />
                </div>
              </div>
            )}
          </div>

          {/* Lesson Benefits */}
          {!localCompleted && (
            <div className="text-xs text-gray-500 bg-gray-50 p-3 rounded-lg">
              <div className="font-medium mb-1">
                Complete this lesson to earn:
              </div>
              <div className="flex items-center gap-4">
                <span>🌟 50 XP</span>
                <span>🏆 Potential Trophy</span>
                <span>📈 Progress Boost</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reward Notification */}
      {showRewards && rewards.length > 0 && (
        <RewardNotification
          rewards={rewards}
          onClose={() => {
            setShowRewards(false);
            clearRewards();
          }}
        />
      )}
    </>
  );
};

export default LessonCard;
