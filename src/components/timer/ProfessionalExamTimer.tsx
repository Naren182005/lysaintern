import React, { useState, useEffect } from "react";
import {
  Calendar,
  Clock,
  Settings,
  AlertCircle,
  Target,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
}

interface ExamData {
  examName: string;
  examDate: Date;
  examType: string;
}

interface ProfessionalExamTimerProps {
  examType?: "NEET" | "JEE" | "CBSE" | "STATE_BOARD";
  className?: string;
  showSetup?: boolean;
}

const ProfessionalExamTimer: React.FC<ProfessionalExamTimerProps> = ({
  examType = "CBSE",
  className = "",
  showSetup = true,
}) => {
  const [examData, setExamData] = useState<ExamData | null>(null);
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining | null>(
    null,
  );
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [selectedExamType, setSelectedExamType] = useState(examType);

  // Load saved exam data on component mount
  useEffect(() => {
    const savedExamData = localStorage.getItem("professional-exam-timer-data");
    if (savedExamData) {
      try {
        const parsed = JSON.parse(savedExamData);
        setExamData({
          examName: parsed.examName,
          examDate: new Date(parsed.examDate),
          examType: parsed.examType,
        });
        setSelectedExamType(parsed.examType);
      } catch (error) {
        console.error("Error loading exam data:", error);
        setDefaultExamData();
      }
    } else {
      setDefaultExamData();
    }
  }, []);

  const setDefaultExamData = () => {
    // Set dates that are definitely in the future
    const now = new Date();
    const defaultExams = {
      NEET: {
        name: "NEET 2025",
        date: new Date(now.getTime() + 150 * 24 * 60 * 60 * 1000),
      }, // 150 days from now
      JEE: {
        name: "JEE Main 2025",
        date: new Date(now.getTime() + 120 * 24 * 60 * 60 * 1000),
      }, // 120 days from now
      CBSE: {
        name: "CBSE Board Exam 2025",
        date: new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000),
      }, // 90 days from now
      STATE_BOARD: {
        name: "State Board Exam 2025",
        date: new Date(now.getTime() + 100 * 24 * 60 * 60 * 1000),
      }, // 100 days from now
    };

    const defaultExam = defaultExams[examType] || defaultExams.CBSE;
    const examData = {
      examName: defaultExam.name,
      examDate: defaultExam.date,
      examType: examType,
    };

    setExamData(examData);
    saveExamData(examData);
  };

  const saveExamData = (data: ExamData) => {
    localStorage.setItem(
      "professional-exam-timer-data",
      JSON.stringify({
        examName: data.examName,
        examDate: data.examDate.toISOString(),
        examType: data.examType,
      }),
    );
  };

  // Calculate time remaining every second
  useEffect(() => {
    if (!examData) return;

    const calculateTimeRemaining = () => {
      const now = new Date().getTime();
      const examTime = examData.examDate.getTime();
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

        setTimeRemaining({ days, hours, minutes, seconds, total: difference });
      } else {
        setTimeRemaining({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0,
          total: 0,
        });
      }
    };

    calculateTimeRemaining();
    const interval = setInterval(calculateTimeRemaining, 1000);

    return () => clearInterval(interval);
  }, [examData]);

  const handleSetExamDate = () => {
    const dateInput = document.getElementById(
      "professional-exam-date",
    ) as HTMLInputElement;
    const nameInput = document.getElementById(
      "professional-exam-name",
    ) as HTMLInputElement;

    if (dateInput.value && nameInput.value && selectedExamType) {
      const selectedDate = new Date(dateInput.value);
      const now = new Date();

      if (selectedDate <= now) {
        alert("Please select a future date");
        return;
      }

      const newExamData = {
        examName: nameInput.value,
        examDate: selectedDate,
        examType: selectedExamType,
      };

      setExamData(newExamData);
      saveExamData(newExamData);
      setIsSetupOpen(false);
    } else {
      alert("Please fill in all fields");
    }
  };

  const resetTimer = () => {
    localStorage.removeItem("professional-exam-timer-data");
    setDefaultExamData();
  };

  const getUrgencyLevel = () => {
    if (!timeRemaining) return "normal";
    if (timeRemaining.days <= 7) return "critical";
    if (timeRemaining.days <= 30) return "warning";
    if (timeRemaining.days <= 90) return "caution";
    return "normal";
  };

  const getUrgencyColor = () => {
    const level = getUrgencyLevel();
    switch (level) {
      case "critical":
        return "from-red-500 to-red-600";
      case "warning":
        return "from-orange-500 to-orange-600";
      case "caution":
        return "from-yellow-500 to-yellow-600";
      default:
        return "from-blue-500 to-blue-600";
    }
  };

  const getMotivationalMessage = () => {
    if (!timeRemaining) return "";
    if (timeRemaining.total <= 0)
      return "Exam day is here! Give your absolute best! 🚀";
    if (timeRemaining.days <= 7) return "Final week! Every second counts! 💪";
    if (timeRemaining.days <= 30)
      return "Final month! Intensive preparation mode! 🔥";
    if (timeRemaining.days <= 90)
      return "Final quarter! Stay focused and consistent! 📚";
    return "Steady preparation leads to success! 🎯";
  };

  const getExamIcon = () => {
    switch (selectedExamType) {
      case "NEET":
        return "🏥";
      case "JEE":
        return "⚙️";
      case "CBSE":
        return "🎓";
      case "STATE_BOARD":
        return "📖";
      default:
        return "📚";
    }
  };

  if (!timeRemaining || !examData) {
    return showSetup ? (
      <Card className={`border-blue-200 ${className}`}>
        <CardContent className="p-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Calendar className="h-6 w-6 text-blue-600" />
              <div>
                <h3 className="font-semibold text-blue-900">
                  Set Your Exam Countdown
                </h3>
                <p className="text-sm text-blue-600">
                  Track your preparation with a professional timer
                </p>
              </div>
            </div>
            <Dialog open={isSetupOpen} onOpenChange={setIsSetupOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Target className="h-4 w-4 mr-2" />
                  Set Exam Date
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5 text-blue-600" />
                    Set Your Target Exam
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="exam-type">Exam Type</Label>
                    <Select
                      value={selectedExamType}
                      onValueChange={setSelectedExamType}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select exam type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NEET">NEET 2025</SelectItem>
                        <SelectItem value="JEE">JEE Main 2025</SelectItem>
                        <SelectItem value="CBSE">CBSE Board 2025</SelectItem>
                        <SelectItem value="STATE_BOARD">
                          State Board 2025
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="professional-exam-name">Exam Name</Label>
                    <Input
                      id="professional-exam-name"
                      placeholder="e.g., NEET 2025"
                      defaultValue={
                        selectedExamType === "NEET"
                          ? "NEET 2025"
                          : selectedExamType === "JEE"
                            ? "JEE Main 2025"
                            : selectedExamType === "CBSE"
                              ? "CBSE Board 2025"
                              : "State Board 2025"
                      }
                    />
                  </div>
                  <div>
                    <Label htmlFor="professional-exam-date">Exam Date</Label>
                    <Input
                      id="professional-exam-date"
                      type="date"
                      min={new Date().toISOString().split("T")[0]}
                    />
                  </div>
                  <Button onClick={handleSetExamDate} className="w-full">
                    <Target className="h-4 w-4 mr-2" />
                    Start Countdown
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    ) : null;
  }

  const urgencyLevel = getUrgencyLevel();
  const bgGradient = getUrgencyColor();

  return (
    <Card className={`overflow-hidden shadow-lg ${className}`}>
      <div className={`bg-gradient-to-r ${bgGradient} text-white p-6`}>
        <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="text-center lg:text-left">
            <div className="flex items-center gap-2 justify-center lg:justify-start mb-2">
              <span className="text-2xl">{getExamIcon()}</span>
              <h3 className="text-xl font-bold">{examData.examName}</h3>
              {urgencyLevel === "critical" && (
                <Badge className="bg-red-200 text-red-800 animate-pulse">
                  <AlertCircle className="h-3 w-3 mr-1" />
                  URGENT
                </Badge>
              )}
            </div>
            <p className="text-sm opacity-90">{getMotivationalMessage()}</p>
          </div>

          <div className="flex items-center gap-6">
            <div className="grid grid-cols-4 gap-3 text-center">
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 min-w-[70px] border border-white/30">
                <div className="text-3xl font-bold">{timeRemaining.days}</div>
                <div className="text-xs opacity-90 font-medium">DAYS</div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 min-w-[70px] border border-white/30">
                <div className="text-3xl font-bold">
                  {timeRemaining.hours.toString().padStart(2, "0")}
                </div>
                <div className="text-xs opacity-90 font-medium">HOURS</div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 min-w-[70px] border border-white/30">
                <div className="text-3xl font-bold">
                  {timeRemaining.minutes.toString().padStart(2, "0")}
                </div>
                <div className="text-xs opacity-90 font-medium">MIN</div>
              </div>
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 min-w-[70px] border border-white/30">
                <div className="text-3xl font-bold">
                  {timeRemaining.seconds.toString().padStart(2, "0")}
                </div>
                <div className="text-xs opacity-90 font-medium">SEC</div>
              </div>
            </div>

            {showSetup && (
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-white border-white/50 hover:bg-white/20"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Settings
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Timer Settings</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <Card>
                      <CardContent className="p-4">
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">
                              Exam:
                            </span>
                            <span className="text-sm font-medium">
                              {examData.examName}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">
                              Date:
                            </span>
                            <span className="text-sm font-medium">
                              {examData.examDate.toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">
                              Time Remaining:
                            </span>
                            <span className="text-sm font-medium">
                              {timeRemaining.days}d {timeRemaining.hours}h{" "}
                              {timeRemaining.minutes}m
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <div className="space-y-2">
                      <Button
                        onClick={() => setIsSetupOpen(true)}
                        className="w-full"
                        variant="outline"
                      >
                        Change Exam Date
                      </Button>
                      <Button
                        onClick={resetTimer}
                        className="w-full"
                        variant="destructive"
                      >
                        Reset Timer
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </div>

        {/* Mobile message */}
        <div className="lg:hidden text-center text-sm opacity-90 mt-3">
          {getMotivationalMessage()}
        </div>
      </div>
    </Card>
  );
};

export default ProfessionalExamTimer;
