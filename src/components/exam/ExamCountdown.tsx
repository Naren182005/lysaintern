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
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Timer,
  Calendar as CalendarIcon,
  AlertTriangle,
  Target,
  TrendingUp,
  Settings,
  Bell,
  Flame,
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "@/components/ui/accessible-toast";

interface ExamCountdownProps {
  examType: "NEET" | "JEE";
  onExamDateSet?: (date: Date) => void;
}

interface ExamInfo {
  name: string;
  defaultDate: Date;
  description: string;
  subjects: string[];
  totalMarks: number;
  duration: string;
}

const EXAM_INFO: Record<string, ExamInfo> = {
  NEET: {
    name: "NEET 2024",
    defaultDate: new Date("2024-05-05"), // NEET is usually in May
    description: "National Eligibility cum Entrance Test for Medical",
    subjects: ["Physics", "Chemistry", "Biology"],
    totalMarks: 720,
    duration: "3 hours 20 minutes",
  },
  JEE: {
    name: "JEE Main 2024",
    defaultDate: new Date("2024-04-08"), // JEE Main is usually in April
    description: "Joint Entrance Examination for Engineering",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    totalMarks: 300,
    duration: "3 hours",
  },
};

const ExamCountdown: React.FC<ExamCountdownProps> = ({
  examType,
  onExamDateSet,
}) => {
  const [examDate, setExamDate] = useState<Date | undefined>(undefined);
  const [timeRemaining, setTimeRemaining] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const [isCustomDate, setIsCustomDate] = useState(false);

  const examInfo = EXAM_INFO[examType];

  // Load saved exam date or use default
  useEffect(() => {
    const savedDate = localStorage.getItem(
      `${examType.toLowerCase()}-exam-date`,
    );
    if (savedDate) {
      const date = new Date(savedDate);
      setExamDate(date);
      setIsCustomDate(true);
    } else {
      // Use next year's date if current year's exam has passed
      const currentDate = new Date();
      const defaultDate = new Date(examInfo.defaultDate);

      if (defaultDate < currentDate) {
        defaultDate.setFullYear(currentDate.getFullYear() + 1);
      }

      setExamDate(defaultDate);
    }
  }, [examType, examInfo.defaultDate]);

  // Calculate time remaining
  useEffect(() => {
    if (!examDate) return;

    const calculateTimeRemaining = () => {
      const now = new Date().getTime();
      const examTime = examDate.getTime();
      const difference = examTime - now;

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor(
          (difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60),
        );
        const minutes = Math.floor(
          (difference % (1000 * 60 * 60)) / (1000 * 60),
        );
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        setTimeRemaining({ days, hours, minutes, seconds });
      } else {
        setTimeRemaining({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTimeRemaining();
    const interval = setInterval(calculateTimeRemaining, 1000);

    return () => clearInterval(interval);
  }, [examDate]);

  // Handle custom date selection
  const handleDateSelect = (date: Date | undefined) => {
    if (date) {
      setExamDate(date);
      setIsCustomDate(true);
      localStorage.setItem(
        `${examType.toLowerCase()}-exam-date`,
        date.toISOString(),
      );
      onExamDateSet?.(date);
      toast.success("Exam date updated!", {
        description: `${examInfo.name} scheduled for ${format(date, "PPP")}`,
      });
    }
  };

  // Reset to default date
  const resetToDefault = () => {
    const currentDate = new Date();
    const defaultDate = new Date(examInfo.defaultDate);

    if (defaultDate < currentDate) {
      defaultDate.setFullYear(currentDate.getFullYear() + 1);
    }

    setExamDate(defaultDate);
    setIsCustomDate(false);
    localStorage.removeItem(`${examType.toLowerCase()}-exam-date`);
    toast.info("Reset to default exam date");
  };

  // Get urgency level based on days remaining
  const getUrgencyLevel = (days: number) => {
    if (days <= 30) return "critical";
    if (days <= 90) return "warning";
    if (days <= 180) return "moderate";
    return "normal";
  };

  // Get urgency colors
  const getUrgencyColors = (level: string) => {
    switch (level) {
      case "critical":
        return {
          bg: "from-red-500 to-pink-600",
          text: "text-white",
          border: "border-red-300",
          badge: "bg-red-100 text-red-800",
        };
      case "warning":
        return {
          bg: "from-orange-500 to-red-500",
          text: "text-white",
          border: "border-orange-300",
          badge: "bg-orange-100 text-orange-800",
        };
      case "moderate":
        return {
          bg: "from-yellow-500 to-orange-500",
          text: "text-white",
          border: "border-yellow-300",
          badge: "bg-yellow-100 text-yellow-800",
        };
      default:
        return {
          bg: "from-blue-500 to-purple-600",
          text: "text-white",
          border: "border-blue-300",
          badge: "bg-blue-100 text-blue-800",
        };
    }
  };

  const urgencyLevel = getUrgencyLevel(timeRemaining.days);
  const colors = getUrgencyColors(urgencyLevel);

  // Get motivational message
  const getMotivationalMessage = (days: number) => {
    if (days <= 0) return "Exam day is here! Give your best!";
    if (days <= 7) return "Final week! Stay focused and confident!";
    if (days <= 30) return "Final month! Intensive preparation time!";
    if (days <= 90) return "Last quarter! Accelerate your preparation!";
    if (days <= 180) return "Half-year mark! Maintain steady progress!";
    return "Long-term preparation! Build strong foundations!";
  };

  if (!examDate) return null;

  return (
    <Card className={`shadow-xl border-2 ${colors.border}`}>
      <div
        className={`bg-gradient-to-r ${colors.bg} ${colors.text} rounded-t-lg`}
      >
        <CardHeader className="pb-4">
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <Timer className="h-6 w-6" />
                {examInfo.name} Countdown
              </CardTitle>
              <CardDescription className="text-gray-100 mt-1">
                {examInfo.description}
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <div className="p-4 space-y-4">
                    <h4 className="font-medium">Set Custom Exam Date</h4>
                    <Calendar
                      mode="single"
                      selected={examDate}
                      onSelect={handleDateSelect}
                      disabled={(date) => date < new Date()}
                      initialFocus
                    />
                    {isCustomDate && (
                      <Button
                        onClick={resetToDefault}
                        variant="outline"
                        className="w-full"
                      >
                        Reset to Default
                      </Button>
                    )}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </CardHeader>
      </div>

      <CardContent className="p-6">
        {/* Countdown Display */}
        <div className="text-center mb-6">
          <div className="grid grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">
                {timeRemaining.days}
              </div>
              <div className="text-sm text-gray-600">Days</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">
                {timeRemaining.hours}
              </div>
              <div className="text-sm text-gray-600">Hours</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">
                {timeRemaining.minutes}
              </div>
              <div className="text-sm text-gray-600">Minutes</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-900">
                {timeRemaining.seconds}
              </div>
              <div className="text-sm text-gray-600">Seconds</div>
            </div>
          </div>

          <div className="text-lg font-semibold text-gray-800 mb-2">
            {format(examDate, "EEEE, MMMM do, yyyy")}
          </div>

          <Badge className={colors.badge}>
            {getMotivationalMessage(timeRemaining.days)}
          </Badge>
        </div>

        {/* Exam Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="font-semibold text-gray-900">Subjects</div>
            <div className="text-sm text-gray-600">
              {examInfo.subjects.join(", ")}
            </div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="font-semibold text-gray-900">Total Marks</div>
            <div className="text-sm text-gray-600">{examInfo.totalMarks}</div>
          </div>
          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="font-semibold text-gray-900">Duration</div>
            <div className="text-sm text-gray-600">{examInfo.duration}</div>
          </div>
        </div>

        {/* Urgency Alerts */}
        {urgencyLevel === "critical" && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-600" />
            <span className="text-red-800 font-medium">
              Critical: Less than 30 days remaining!
            </span>
          </div>
        )}

        {urgencyLevel === "warning" && (
          <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg flex items-center gap-2">
            <Flame className="h-5 w-5 text-orange-600" />
            <span className="text-orange-800 font-medium">
              Warning: Less than 90 days remaining!
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ExamCountdown;
