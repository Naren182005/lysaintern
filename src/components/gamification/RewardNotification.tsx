import React, { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Reward } from "@/types/gamification";
import { Trophy, Award, Star, Gift, X, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface RewardNotificationProps {
  rewards: Reward[];
  onClose: () => void;
  onViewAchievements?: () => void;
}

const RewardNotification: React.FC<RewardNotificationProps> = ({
  rewards,
  onClose,
  onViewAchievements,
}) => {
  const [currentRewardIndex, setCurrentRewardIndex] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (rewards.length > 0) {
      setIsVisible(true);
    }
  }, [rewards]);

  const currentReward = rewards[currentRewardIndex];

  if (!currentReward || rewards.length === 0) {
    return null;
  }

  const handleNext = () => {
    if (currentRewardIndex < rewards.length - 1) {
      setCurrentRewardIndex(currentRewardIndex + 1);
    } else {
      handleClose();
    }
  };

  const handleClose = () => {
    setIsVisible(false);
    setTimeout(() => {
      onClose();
      setCurrentRewardIndex(0);
    }, 300);
  };

  const getRewardIcon = (type: string) => {
    switch (type) {
      case "trophy":
        return <Trophy className="w-8 h-8 text-yellow-500" />;
      case "badge":
        return <Award className="w-8 h-8 text-blue-500" />;
      case "points":
        return <Star className="w-8 h-8 text-purple-500" />;
      case "unlock":
        return <Gift className="w-8 h-8 text-green-500" />;
      default:
        return <Sparkles className="w-8 h-8 text-pink-500" />;
    }
  };

  const getRewardColor = (type: string) => {
    switch (type) {
      case "trophy":
        return "from-yellow-400 to-yellow-600";
      case "badge":
        return "from-blue-400 to-blue-600";
      case "points":
        return "from-purple-400 to-purple-600";
      case "unlock":
        return "from-green-400 to-green-600";
      default:
        return "from-pink-400 to-pink-600";
    }
  };

  const getRewardTitle = (type: string) => {
    switch (type) {
      case "trophy":
        return "Trophy Unlocked!";
      case "badge":
        return "Badge Earned!";
      case "points":
        return "XP Gained!";
      case "unlock":
        return "Level Up!";
      default:
        return "Reward Earned!";
    }
  };

  return (
    <div
      className={cn(
        "fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 transition-opacity duration-300",
        isVisible ? "opacity-100" : "opacity-0 pointer-events-none",
      )}
    >
      <Card
        className={cn(
          "max-w-md w-full mx-4 transform transition-all duration-300",
          isVisible ? "scale-100 translate-y-0" : "scale-95 translate-y-4",
        )}
      >
        <div
          className={cn(
            "h-2 bg-gradient-to-r",
            getRewardColor(currentReward.type),
          )}
        />

        <CardContent className="p-6 text-center relative">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClose}
            className="absolute top-2 right-2 h-8 w-8 p-0"
          >
            <X className="w-4 h-4" />
          </Button>

          {/* Celebration Animation */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-4 left-4 animate-bounce">
              <Sparkles className="w-4 h-4 text-yellow-400" />
            </div>
            <div className="absolute top-8 right-6 animate-bounce delay-100">
              <Sparkles className="w-3 h-3 text-pink-400" />
            </div>
            <div className="absolute bottom-8 left-6 animate-bounce delay-200">
              <Sparkles className="w-3 h-3 text-blue-400" />
            </div>
            <div className="absolute bottom-4 right-4 animate-bounce delay-300">
              <Sparkles className="w-4 h-4 text-green-400" />
            </div>
          </div>

          <div className="mb-4">
            <div
              className={cn(
                "w-20 h-20 mx-auto rounded-full flex items-center justify-center bg-gradient-to-br shadow-lg",
                getRewardColor(currentReward.type),
              )}
            >
              {currentReward.type === "trophy" ||
              currentReward.type === "badge" ? (
                <span className="text-3xl">{currentReward.icon}</span>
              ) : (
                getRewardIcon(currentReward.type)
              )}
            </div>
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {getRewardTitle(currentReward.type)}
          </h2>

          <h3 className="text-xl font-semibold text-gray-800 mb-2">
            {currentReward.name}
          </h3>

          <p className="text-gray-600 mb-4">{currentReward.description}</p>

          {currentReward.type === "points" && (
            <Badge
              variant="secondary"
              className="mb-4 bg-purple-100 text-purple-800"
            >
              +{currentReward.value} XP
            </Badge>
          )}

          {currentReward.type === "unlock" && (
            <Badge
              variant="secondary"
              className="mb-4 bg-green-100 text-green-800"
            >
              Level {currentReward.value}
            </Badge>
          )}

          {/* Progress indicator */}
          {rewards.length > 1 && (
            <div className="flex justify-center gap-2 mb-4">
              {rewards.map((_, index) => (
                <div
                  key={index}
                  className={cn(
                    "w-2 h-2 rounded-full transition-colors",
                    index === currentRewardIndex
                      ? "bg-blue-500"
                      : "bg-gray-300",
                  )}
                />
              ))}
            </div>
          )}

          <div className="flex gap-2 justify-center">
            {currentRewardIndex < rewards.length - 1 ? (
              <Button
                onClick={handleNext}
                className="bg-blue-500 hover:bg-blue-600"
              >
                Next Reward ({currentRewardIndex + 1}/{rewards.length})
              </Button>
            ) : (
              <Button
                onClick={handleClose}
                className="bg-green-500 hover:bg-green-600"
              >
                Awesome!
              </Button>
            )}

            {onViewAchievements && (
              <Button variant="outline" onClick={onViewAchievements}>
                View All Achievements
              </Button>
            )}
          </div>

          {rewards.length > 1 && currentRewardIndex === 0 && (
            <p className="text-xs text-gray-500 mt-2">
              You earned {rewards.length} rewards!
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default RewardNotification;
