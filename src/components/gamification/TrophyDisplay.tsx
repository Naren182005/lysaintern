import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Trophy,
  Badge as BadgeType,
  StudentProgress,
} from "@/types/gamification";
import {
  Trophy as TrophyIcon,
  Award,
  Star,
  Lock,
  Calendar,
  Target,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface TrophyDisplayProps {
  progress: StudentProgress;
  className?: string;
}

const TrophyDisplay: React.FC<TrophyDisplayProps> = ({
  progress,
  className,
}) => {
  const [activeTab, setActiveTab] = useState<"trophies" | "badges">("trophies");

  const unlockedTrophies = progress.trophies.filter((t) => t.isUnlocked);
  const lockedTrophies = progress.trophies.filter((t) => !t.isUnlocked);
  const earnedBadges = progress.badges.filter((b) => b.isEarned);
  const unearnedBadges = progress.badges.filter((b) => !b.isEarned);

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case "bronze":
        return "from-amber-600 to-amber-400";
      case "silver":
        return "from-gray-400 to-gray-300";
      case "gold":
        return "from-yellow-500 to-yellow-400";
      case "platinum":
        return "from-blue-400 to-blue-300";
      case "diamond":
        return "from-purple-500 to-purple-400";
      default:
        return "from-gray-500 to-gray-400";
    }
  };

  const getRarityBorder = (rarity: string) => {
    switch (rarity) {
      case "bronze":
        return "border-amber-500";
      case "silver":
        return "border-gray-400";
      case "gold":
        return "border-yellow-500";
      case "platinum":
        return "border-blue-400";
      case "diamond":
        return "border-purple-500";
      default:
        return "border-gray-400";
    }
  };

  const getProgressTowardsRequirement = (trophy: Trophy): number => {
    const req = trophy.requirement;

    switch (req.type) {
      case "lesson_complete":
        return Math.min((progress.lessonsCompleted / req.value) * 100, 100);
      case "total_tests":
        return Math.min((progress.testsCompleted / req.value) * 100, 100);
      case "streak_days":
        return Math.min((progress.currentStreak / req.value) * 100, 100);
      case "subject_master":
        if (req.subject && progress.subjectProgress[req.subject]) {
          return Math.min(
            (progress.subjectProgress[req.subject].lessonsCompleted /
              req.value) *
              100,
            100,
          );
        }
        return 0;
      default:
        return 0;
    }
  };

  const getRequirementText = (trophy: Trophy): string => {
    const req = trophy.requirement;
    const current = getCurrentValue(trophy);

    switch (req.type) {
      case "lesson_complete":
        return `${current}/${req.value} lessons completed`;
      case "total_tests":
        return `${current}/${req.value} tests completed`;
      case "streak_days":
        return `${current}/${req.value} day streak`;
      case "subject_master":
        return `${current}/${req.value} ${req.subject} lessons`;
      default:
        return "Requirements not met";
    }
  };

  const getCurrentValue = (trophy: Trophy): number => {
    const req = trophy.requirement;

    switch (req.type) {
      case "lesson_complete":
        return progress.lessonsCompleted;
      case "total_tests":
        return progress.testsCompleted;
      case "streak_days":
        return progress.currentStreak;
      case "subject_master":
        if (req.subject && progress.subjectProgress[req.subject]) {
          return progress.subjectProgress[req.subject].lessonsCompleted;
        }
        return 0;
      default:
        return 0;
    }
  };

  const TrophyCard: React.FC<{ trophy: Trophy; isUnlocked: boolean }> = ({
    trophy,
    isUnlocked,
  }) => (
    <Card
      className={cn(
        "relative overflow-hidden transition-all duration-300 hover:scale-105",
        isUnlocked
          ? `border-2 ${getRarityBorder(trophy.rarity)} shadow-lg`
          : "border-gray-200 opacity-60",
      )}
    >
      {isUnlocked && (
        <div
          className={cn(
            "absolute top-0 left-0 right-0 h-1 bg-gradient-to-r",
            getRarityColor(trophy.rarity),
          )}
        />
      )}

      <CardContent className="p-4 text-center">
        <div className="mb-3">
          {isUnlocked ? (
            <div
              className={cn(
                "w-16 h-16 mx-auto rounded-full flex items-center justify-center text-2xl bg-gradient-to-br",
                getRarityColor(trophy.rarity),
              )}
            >
              {trophy.icon}
            </div>
          ) : (
            <div className="w-16 h-16 mx-auto rounded-full flex items-center justify-center text-2xl bg-gray-200 text-gray-400">
              <Lock className="w-6 h-6" />
            </div>
          )}
        </div>

        <h3
          className={cn(
            "font-semibold mb-1",
            isUnlocked ? "text-gray-900" : "text-gray-500",
          )}
        >
          {trophy.name}
        </h3>

        <p
          className={cn(
            "text-sm mb-2",
            isUnlocked ? "text-gray-600" : "text-gray-400",
          )}
        >
          {trophy.description}
        </p>

        <Badge variant={isUnlocked ? "default" : "secondary"} className="mb-2">
          {trophy.rarity.charAt(0).toUpperCase() + trophy.rarity.slice(1)}
        </Badge>

        {isUnlocked ? (
          <div className="flex items-center justify-center text-xs text-gray-500">
            <Calendar className="w-3 h-3 mr-1" />
            {trophy.unlockedAt?.toLocaleDateString()}
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-xs text-gray-500">
              {getRequirementText(trophy)}
            </div>
            <Progress
              value={getProgressTowardsRequirement(trophy)}
              className="h-2"
            />
          </div>
        )}

        <div className="flex items-center justify-center mt-2 text-xs text-yellow-600">
          <Star className="w-3 h-3 mr-1" />
          {trophy.points} points
        </div>
      </CardContent>
    </Card>
  );

  const BadgeCard: React.FC<{ badge: BadgeType; isEarned: boolean }> = ({
    badge,
    isEarned,
  }) => (
    <Card
      className={cn(
        "relative overflow-hidden transition-all duration-300 hover:scale-105",
        isEarned
          ? "border-2 border-blue-300 shadow-lg"
          : "border-gray-200 opacity-60",
      )}
    >
      <CardContent className="p-4 text-center">
        <div className="mb-3">
          {isEarned ? (
            <div
              className={cn(
                "w-12 h-12 mx-auto rounded-full flex items-center justify-center text-xl text-white",
                badge.color,
              )}
            >
              {badge.icon}
            </div>
          ) : (
            <div className="w-12 h-12 mx-auto rounded-full flex items-center justify-center text-xl bg-gray-200 text-gray-400">
              <Lock className="w-5 h-5" />
            </div>
          )}
        </div>

        <h3
          className={cn(
            "font-semibold mb-1 text-sm",
            isEarned ? "text-gray-900" : "text-gray-500",
          )}
        >
          {badge.name}
        </h3>

        <p
          className={cn(
            "text-xs mb-2",
            isEarned ? "text-gray-600" : "text-gray-400",
          )}
        >
          {badge.description}
        </p>

        {isEarned && badge.earnedAt && (
          <div className="flex items-center justify-center text-xs text-gray-500">
            <Calendar className="w-3 h-3 mr-1" />
            {badge.earnedAt.toLocaleDateString()}
          </div>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="h-5 w-5 text-yellow-500" />
          Achievements
        </CardTitle>

        <div className="flex gap-2">
          <Button
            variant={activeTab === "trophies" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("trophies")}
            className="flex items-center gap-1"
          >
            <TrophyIcon className="w-4 h-4" />
            Trophies ({unlockedTrophies.length}/{progress.trophies.length})
          </Button>
          <Button
            variant={activeTab === "badges" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveTab("badges")}
            className="flex items-center gap-1"
          >
            <Target className="w-4 h-4" />
            Badges ({earnedBadges.length}/{progress.badges.length})
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {activeTab === "trophies" ? (
          <div className="space-y-6">
            {unlockedTrophies.length > 0 && (
              <div>
                <h3 className="font-semibold text-green-700 mb-3 flex items-center gap-2">
                  <TrophyIcon className="w-4 h-4" />
                  Unlocked Trophies ({unlockedTrophies.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {unlockedTrophies.map((trophy) => (
                    <TrophyCard
                      key={trophy.id}
                      trophy={trophy}
                      isUnlocked={true}
                    />
                  ))}
                </div>
              </div>
            )}

            {lockedTrophies.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-600 mb-3 flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Locked Trophies ({lockedTrophies.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {lockedTrophies.map((trophy) => (
                    <TrophyCard
                      key={trophy.id}
                      trophy={trophy}
                      isUnlocked={false}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {earnedBadges.length > 0 && (
              <div>
                <h3 className="font-semibold text-green-700 mb-3 flex items-center gap-2">
                  <Award className="w-4 h-4" />
                  Earned Badges ({earnedBadges.length})
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {earnedBadges.map((badge) => (
                    <BadgeCard key={badge.id} badge={badge} isEarned={true} />
                  ))}
                </div>
              </div>
            )}

            {unearnedBadges.length > 0 && (
              <div>
                <h3 className="font-semibold text-gray-600 mb-3 flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  Available Badges ({unearnedBadges.length})
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {unearnedBadges.map((badge) => (
                    <BadgeCard key={badge.id} badge={badge} isEarned={false} />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TrophyDisplay;
