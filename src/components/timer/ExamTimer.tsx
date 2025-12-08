import React, { useState, useEffect, useRef } from "react";
import { Calendar, Clock, AlertCircle, Settings } from "lucide-react";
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
import { gsap, useGSAP } from "@/utils/gsapAnimations";

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
}

const ExamTimer: React.FC = () => {
  const [examDate, setExamDate] = useState<Date | null>(null);
  const [examName, setExamName] = useState<string>("");
  const [timeRemaining, setTimeRemaining] = useState<TimeRemaining | null>(
    null,
  );
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const timerRef = useRef<HTMLDivElement>(null);
  const countdownRef = useRef<HTMLDivElement>(null);

  // Load saved exam data on component mount
  useEffect(() => {
    const savedExamData = localStorage.getItem("exam-timer-data");
    if (savedExamData) {
      try {
        const parsed = JSON.parse(savedExamData);
        setExamDate(new Date(parsed.examDate));
        setExamName(parsed.examName || "CBSE Board Exam 2025");
      } catch (error) {
        console.error("Error loading exam data:", error);
      }
    } else {
      // Set default CBSE board exam date if no saved data
      const defaultExamDate = new Date();
      defaultExamDate.setDate(defaultExamDate.getDate() + 90); // 90 days from now
      setExamDate(defaultExamDate);
      setExamName("CBSE Board Exam 2025");

      // Save default data
      localStorage.setItem(
        "exam-timer-data",
        JSON.stringify({
          examDate: defaultExamDate.toISOString(),
          examName: "CBSE Board Exam 2025",
        }),
      );
    }
  }, []);

  // GSAP Animations - ONLY INITIAL LOAD, NO UPDATES
  useGSAP(
    () => {
      if (timerRef.current) {
        // Make timer visible immediately, then animate
        gsap.set(timerRef.current, { opacity: 1 });

        // Initial timer animation - only once
        gsap.fromTo(
          timerRef.current,
          { y: 20 },
          {
            y: 0,
            duration: 0.8,
            ease: "power2.out",
            delay: 0.2,
          },
        );
      }

      // NO countdown box animations to prevent blinking
      // Timer boxes are completely static after initial load
    },
    { scope: timerRef },
  ); // Removed timeRemaining dependency to prevent re-animations

  // Calculate time remaining every second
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
  }, [examDate]);

  const handleSetExamDate = () => {
    const dateInput = document.getElementById("exam-date") as HTMLInputElement;
    const nameInput = document.getElementById("exam-name") as HTMLInputElement;

    if (dateInput.value && nameInput.value) {
      const selectedDate = new Date(dateInput.value);
      const now = new Date();

      if (selectedDate <= now) {
        alert("Please select a future date");
        return;
      }

      setExamDate(selectedDate);
      setExamName(nameInput.value);

      // Save to localStorage
      localStorage.setItem(
        "exam-timer-data",
        JSON.stringify({
          examDate: selectedDate.toISOString(),
          examName: nameInput.value,
        }),
      );

      setIsSetupOpen(false);
    } else {
      alert("Please fill in both exam name and date");
    }
  };

  const resetTimer = () => {
    setExamDate(null);
    setExamName("");
    setTimeRemaining(null);
    localStorage.removeItem("exam-timer-data");
  };

  const getUrgencyColor = () => {
    if (!timeRemaining) return "bg-gradient-to-r from-blue-500 to-purple-600";

    if (timeRemaining.days <= 7)
      return "bg-gradient-to-r from-red-500 to-pink-600";
    if (timeRemaining.days <= 30)
      return "bg-gradient-to-r from-orange-500 to-red-500";
    if (timeRemaining.days <= 90)
      return "bg-gradient-to-r from-emerald-500 to-teal-600";
    return "bg-gradient-to-r from-blue-500 to-purple-600";
  };

  const getUrgencyMessage = () => {
    if (!timeRemaining) return "";

    if (timeRemaining.total <= 0) return "Exam day is here! Good luck!";
    if (timeRemaining.days <= 7) return "Final week! Every minute counts!";
    if (timeRemaining.days <= 30)
      return "Final month! Intensive preparation time!";
    if (timeRemaining.days <= 90) return "Final quarter! Stay focused!";
    return "Keep studying consistently!";
  };

  // Don't render if no exam date is set
  if (!examDate || !timeRemaining) {
    return (
      <div className="bg-blue-50 border-b border-blue-200 px-4 py-2">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-blue-600" />
            <span className="text-sm text-blue-800">
              Set your board exam countdown
            </span>
          </div>
          <Dialog open={isSetupOpen} onOpenChange={setIsSetupOpen}>
            <DialogTrigger asChild>
              <Button
                size="sm"
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Set Exam Date
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Set Board Exam Date</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="exam-name">Exam Name</Label>
                  <Input
                    id="exam-name"
                    placeholder="e.g., CBSE Class 12 Board Exam"
                    defaultValue="CBSE Board Exam 2025"
                  />
                </div>
                <div>
                  <Label htmlFor="exam-date">Exam Date</Label>
                  <Input
                    id="exam-date"
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    defaultValue={(() => {
                      const defaultDate = new Date();
                      defaultDate.setDate(defaultDate.getDate() + 90);
                      return defaultDate.toISOString().split("T")[0];
                    })()}
                  />
                </div>
                <Button onClick={handleSetExamDate} className="w-full">
                  Start Countdown
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    );
  }

  return (
    <Card
      ref={timerRef}
      className="mb-6 overflow-hidden shadow-2xl border-0 relative group"
    >
      {/* Glow effect - NO HOVER CHANGES TO PREVENT BLINKING */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-400/20 to-purple-400/20 blur-xl"></div>

      {/* Animated background gradient */}
      <div
        className={`${getUrgencyColor()} text-white p-6 relative overflow-hidden`}
      >
        {/* Static background elements - NO ANIMATIONS */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-32 h-32 bg-white rounded-full -translate-x-16 -translate-y-16"></div>
          <div className="absolute bottom-0 right-0 w-24 h-24 bg-white rounded-full translate-x-12 translate-y-12"></div>
          <div className="absolute top-1/2 left-1/4 w-4 h-4 bg-white rounded-full"></div>
          <div className="absolute top-1/4 right-1/3 w-2 h-2 bg-white rounded-full"></div>
          <div className="absolute bottom-1/3 left-1/2 w-3 h-3 bg-white rounded-full"></div>
        </div>

        {/* Static sparkle effects - NO ANIMATIONS */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-4 right-8 text-white/30">✨</div>
          <div className="absolute bottom-6 left-12 text-white/40">⭐</div>
          <div className="absolute top-8 left-1/3 text-white/30">💫</div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="text-center lg:text-left">
              <div className="flex items-center gap-3 justify-center lg:justify-start mb-2">
                <div className="p-2 bg-white/20 rounded-full backdrop-blur-sm">
                  <Clock className="h-6 w-6" />
                </div>
                <h3 className="text-xl font-bold tracking-wide">{examName}</h3>
              </div>
              <p className="text-sm opacity-90 font-medium">
                {getUrgencyMessage()}
              </p>
            </div>

            <div className="flex items-center gap-6">
              {timeRemaining.total > 0 ? (
                <div
                  ref={countdownRef}
                  className="grid grid-cols-4 gap-3 text-center"
                >
                  <div
                    key="days"
                    className="bg-white/25 backdrop-blur-md rounded-xl py-2 px-3 min-w-[75px] border border-white/40 shadow-lg hover:shadow-xl hover:brightness-110 transition-all duration-300"
                  >
                    <div
                      className="text-2xl font-bold tracking-wider"
                      style={{ minHeight: "1.75rem" }}
                    >
                      {timeRemaining.days}
                    </div>
                    <div className="text-xs opacity-90 font-semibold tracking-widest">
                      DAYS
                    </div>
                  </div>
                  <div
                    key="hours"
                    className="bg-white/25 backdrop-blur-md rounded-xl py-2 px-3 min-w-[75px] border border-white/40 shadow-lg hover:shadow-xl hover:brightness-110 transition-all duration-300"
                  >
                    <div
                      className="text-2xl font-bold tracking-wider"
                      style={{ minHeight: "1.75rem" }}
                    >
                      {timeRemaining.hours.toString().padStart(2, "0")}
                    </div>
                    <div className="text-xs opacity-90 font-semibold tracking-widest">
                      HOURS
                    </div>
                  </div>
                  <div
                    key="minutes"
                    className="bg-white/25 backdrop-blur-md rounded-xl py-2 px-3 min-w-[75px] border border-white/40 shadow-lg hover:shadow-xl hover:brightness-110 transition-all duration-300"
                  >
                    <div
                      className="text-2xl font-bold tracking-wider"
                      style={{ minHeight: "1.75rem" }}
                    >
                      {timeRemaining.minutes.toString().padStart(2, "0")}
                    </div>
                    <div className="text-xs opacity-90 font-semibold tracking-widest">
                      MIN
                    </div>
                  </div>
                  <div
                    key="seconds"
                    className="bg-white/25 backdrop-blur-md rounded-xl py-2 px-3 min-w-[75px] border border-white/40 shadow-lg hover:shadow-xl hover:brightness-110 transition-all duration-300"
                  >
                    <div
                      className="text-2xl font-bold tracking-wider"
                      style={{ minHeight: "1.75rem" }}
                    >
                      {timeRemaining.seconds.toString().padStart(2, "0")}
                    </div>
                    <div className="text-xs opacity-90 font-semibold tracking-widest">
                      SEC
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 bg-white/25 backdrop-blur-md rounded-xl py-3 px-4 border border-white/40 shadow-lg">
                  <AlertCircle className="h-6 w-6" />
                  <span className="text-lg font-bold tracking-wide">
                    Exam Day! Good Luck! 🚀
                  </span>
                </div>
              )}

              <Dialog open={isSettingsOpen} onOpenChange={setIsSettingsOpen}>
                <DialogTrigger asChild>
                  <Button
                    size="sm"
                    className="bg-white/20 hover:bg-white/30 text-white border-white/50 backdrop-blur-md transition-all duration-300 hover:brightness-110 shadow-lg hover:shadow-xl rounded-xl font-semibold"
                  >
                    <Settings className="h-4 w-4 mr-2" />
                    Settings
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-md">
                  <DialogHeader>
                    <DialogTitle>Exam Timer Settings</DialogTitle>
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
                              {examName}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">
                              Date:
                            </span>
                            <span className="text-sm font-medium">
                              {examDate?.toLocaleDateString()}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm text-muted-foreground">
                              Time Remaining:
                            </span>
                            <span className="text-sm font-medium">
                              {timeRemaining?.days}d {timeRemaining?.hours}h{" "}
                              {timeRemaining?.minutes}m
                            </span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <div className="space-y-2">
                      <Button
                        onClick={() => {
                          setIsSettingsOpen(false);
                          setIsSetupOpen(true);
                        }}
                        className="w-full"
                        variant="outline"
                      >
                        Change Exam Date
                      </Button>
                      <Button
                        onClick={() => {
                          resetTimer();
                          setIsSettingsOpen(false);
                        }}
                        className="w-full"
                        variant="destructive"
                      >
                        Reset Timer
                      </Button>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {/* Mobile message */}
          <div className="lg:hidden text-center text-sm opacity-90 mt-3">
            {getUrgencyMessage()}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default ExamTimer;
