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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import {
  Calendar as CalendarIcon,
  Clock,
  Target,
  BookOpen,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Timer,
  Users,
  GraduationCap,
  ArrowLeft,
  Settings,
  Bell,
  Star,
} from "lucide-react";
import { toast } from "@/components/ui/accessible-toast";
import { format } from "date-fns";
import DailySchedule from "./DailySchedule";

interface TestPlannerProps {
  onBack: () => void;
}

interface StudyGroup {
  id: string;
  name: string;
  description: string;
  subjects: string[];
  duration: string; // e.g., "6 months", "1 year"
  difficulty: "beginner" | "intermediate" | "advanced";
  examType: "CBSE" | "ICSE" | "State Board" | "NEET" | "JEE";
}

interface ExamSchedule {
  examDate: Date;
  studyGroup: StudyGroup;
  daysRemaining: number;
  studyPlan: StudyPlan;
}

interface StudyPlan {
  totalDays: number;
  dailyHours: number;
  subjectRotation: string[];
  weeklyTests: boolean;
  revisionDays: number;
}

const STUDY_GROUPS: StudyGroup[] = [
  {
    id: "cbse-12-science",
    name: "CBSE Class 12 - Science",
    description: "Complete preparation for CBSE Class 12 Science board exams",
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology", "English"],
    duration: "1 year",
    difficulty: "intermediate",
    examType: "CBSE",
  },
  {
    id: "cbse-12-commerce",
    name: "CBSE Class 12 - Commerce",
    description: "Complete preparation for CBSE Class 12 Commerce board exams",
    subjects: [
      "Accountancy",
      "Business Studies",
      "Economics",
      "English",
      "Mathematics",
    ],
    duration: "1 year",
    difficulty: "intermediate",
    examType: "CBSE",
  },
  {
    id: "cbse-10",
    name: "CBSE Class 10",
    description: "Complete preparation for CBSE Class 10 board exams",
    subjects: ["Mathematics", "Science", "Social Science", "English", "Hindi"],
    duration: "1 year",
    difficulty: "beginner",
    examType: "CBSE",
  },
  {
    id: "neet-preparation",
    name: "NEET Preparation",
    description: "Comprehensive NEET medical entrance exam preparation",
    subjects: ["Physics", "Chemistry", "Biology"],
    duration: "2 years",
    difficulty: "advanced",
    examType: "NEET",
  },
  {
    id: "jee-preparation",
    name: "JEE Preparation",
    description: "Complete JEE Main & Advanced preparation",
    subjects: ["Physics", "Chemistry", "Mathematics"],
    duration: "2 years",
    difficulty: "advanced",
    examType: "JEE",
  },
  {
    id: "icse-12",
    name: "ICSE Class 12",
    description: "Complete preparation for ICSE Class 12 board exams",
    subjects: ["Physics", "Chemistry", "Mathematics", "Biology", "English"],
    duration: "1 year",
    difficulty: "intermediate",
    examType: "ICSE",
  },
];

const TestPlanner: React.FC<TestPlannerProps> = ({ onBack }) => {
  const [selectedGroup, setSelectedGroup] = useState<StudyGroup | null>(null);
  const [examDate, setExamDate] = useState<Date | undefined>(undefined);
  const [dailyStudyHours, setDailyStudyHours] = useState<number>(6);
  const [examSchedule, setExamSchedule] = useState<ExamSchedule | null>(null);
  const [currentStep, setCurrentStep] = useState<
    "selection" | "setup" | "dashboard"
  >("selection");

  // Calculate days remaining
  const calculateDaysRemaining = (targetDate: Date): number => {
    const today = new Date();
    const diffTime = targetDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Format countdown timer
  const formatCountdown = (days: number) => {
    if (days < 0) return "Exam has passed";
    if (days === 0) return "Exam is today!";

    const months = Math.floor(days / 30);
    const remainingDays = days % 30;

    if (months > 0) {
      return `${months} month${months > 1 ? "s" : ""} ${remainingDays} day${remainingDays !== 1 ? "s" : ""}`;
    }
    return `${days} day${days !== 1 ? "s" : ""}`;
  };

  // Generate study plan
  const generateStudyPlan = (
    group: StudyGroup,
    examDate: Date,
    dailyHours: number,
  ): StudyPlan => {
    const daysRemaining = calculateDaysRemaining(examDate);
    const revisionDays = Math.floor(daysRemaining * 0.2); // 20% for revision
    const studyDays = daysRemaining - revisionDays;

    return {
      totalDays: daysRemaining,
      dailyHours,
      subjectRotation: group.subjects,
      weeklyTests: true,
      revisionDays,
    };
  };

  // Handle group selection
  const handleGroupSelect = (group: StudyGroup) => {
    setSelectedGroup(group);
    setCurrentStep("setup");
  };

  // Handle exam setup
  const handleSetupComplete = () => {
    if (!selectedGroup || !examDate) {
      toast.error("Please select a study group and exam date");
      return;
    }

    const daysRemaining = calculateDaysRemaining(examDate);
    if (daysRemaining < 0) {
      toast.error("Please select a future date for your exam");
      return;
    }

    const studyPlan = generateStudyPlan(
      selectedGroup,
      examDate,
      dailyStudyHours,
    );

    const schedule: ExamSchedule = {
      examDate,
      studyGroup: selectedGroup,
      daysRemaining,
      studyPlan,
    };

    setExamSchedule(schedule);
    setCurrentStep("dashboard");

    // Save to localStorage
    localStorage.setItem(
      "examSchedule",
      JSON.stringify({
        ...schedule,
        examDate: examDate.toISOString(),
      }),
    );

    toast.success("Study plan created successfully!", {
      description: `${daysRemaining} days until your ${selectedGroup.name} exam`,
    });
  };

  // Load saved schedule on component mount
  useEffect(() => {
    const saved = localStorage.getItem("examSchedule");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const schedule: ExamSchedule = {
          ...parsed,
          examDate: new Date(parsed.examDate),
          daysRemaining: calculateDaysRemaining(new Date(parsed.examDate)),
        };
        setExamSchedule(schedule);
        setSelectedGroup(schedule.studyGroup);
        setExamDate(schedule.examDate);
        setCurrentStep("dashboard");
      } catch (error) {
        console.error("Error loading saved schedule:", error);
      }
    }
  }, []);

  // Update countdown every day
  useEffect(() => {
    if (examSchedule) {
      const interval = setInterval(
        () => {
          const newDaysRemaining = calculateDaysRemaining(
            examSchedule.examDate,
          );
          setExamSchedule((prev) =>
            prev ? { ...prev, daysRemaining: newDaysRemaining } : null,
          );
        },
        24 * 60 * 60 * 1000,
      ); // Update daily

      return () => clearInterval(interval);
    }
  }, [examSchedule]);

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "beginner":
        return "bg-green-100 text-green-800 border-green-200";
      case "intermediate":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "advanced":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getExamTypeColor = (examType: string) => {
    switch (examType) {
      case "CBSE":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "ICSE":
        return "bg-purple-100 text-purple-800 border-purple-200";
      case "NEET":
        return "bg-green-100 text-green-800 border-green-200";
      case "JEE":
        return "bg-orange-100 text-orange-800 border-orange-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  // Group Selection Step
  if (currentStep === "selection") {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="mb-4 text-muted-foreground hover:text-app-blue-900"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>

          <h1 className="text-3xl font-bold text-app-blue-900 mb-2">
            Test Planner
          </h1>
          <p className="text-muted-foreground">
            Create a personalized study plan for your board exams with countdown
            timer and daily schedule.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {STUDY_GROUPS.map((group) => (
            <Card
              key={group.id}
              className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-app-blue-300"
              onClick={() => handleGroupSelect(group)}
            >
              <CardHeader>
                <div className="flex justify-between items-start mb-2">
                  <Badge className={getExamTypeColor(group.examType)}>
                    {group.examType}
                  </Badge>
                  <Badge className={getDifficultyColor(group.difficulty)}>
                    {group.difficulty}
                  </Badge>
                </div>
                <CardTitle className="text-lg">{group.name}</CardTitle>
                <CardDescription>{group.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium text-sm text-muted-foreground mb-1">
                      Subjects
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {group.subjects.map((subject, index) => (
                        <Badge
                          key={index}
                          variant="outline"
                          className="text-xs"
                        >
                          {subject}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Duration:</span>
                    <span className="font-medium">{group.duration}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Setup Step
  if (currentStep === "setup" && selectedGroup) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setCurrentStep("selection")}
            className="mb-4 text-muted-foreground hover:text-app-blue-900"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Groups
          </Button>

          <h1 className="text-2xl font-bold text-app-blue-900 mb-2">
            Setup Your Study Plan
          </h1>
          <p className="text-muted-foreground">
            Configure your exam date and study preferences for{" "}
            {selectedGroup.name}
          </p>
        </div>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              Study Plan Configuration
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Exam Date Selection */}
            <div className="space-y-2">
              <Label htmlFor="exam-date">Exam Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {examDate ? format(examDate, "PPP") : "Select exam date"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={examDate}
                    onSelect={setExamDate}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            {/* Daily Study Hours */}
            <div className="space-y-2">
              <Label htmlFor="study-hours">Daily Study Hours</Label>
              <Select
                value={dailyStudyHours.toString()}
                onValueChange={(value) => setDailyStudyHours(parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 hours/day</SelectItem>
                  <SelectItem value="4">4 hours/day</SelectItem>
                  <SelectItem value="5">5 hours/day</SelectItem>
                  <SelectItem value="6">6 hours/day (Recommended)</SelectItem>
                  <SelectItem value="7">7 hours/day</SelectItem>
                  <SelectItem value="8">8 hours/day</SelectItem>
                  <SelectItem value="10">10 hours/day (Intensive)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Preview */}
            {examDate && (
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-medium text-blue-900 mb-2">
                  Study Plan Preview
                </h3>
                <div className="space-y-1 text-sm">
                  <p>
                    <span className="font-medium">Days until exam:</span>{" "}
                    {calculateDaysRemaining(examDate)} days
                  </p>
                  <p>
                    <span className="font-medium">Daily study time:</span>{" "}
                    {dailyStudyHours} hours
                  </p>
                  <p>
                    <span className="font-medium">Total study hours:</span>{" "}
                    {calculateDaysRemaining(examDate) * dailyStudyHours} hours
                  </p>
                  <p>
                    <span className="font-medium">Subjects:</span>{" "}
                    {selectedGroup.subjects.join(", ")}
                  </p>
                </div>
              </div>
            )}

            <Button
              onClick={handleSetupComplete}
              className="w-full bg-app-teal-500 hover:bg-app-teal-600"
              disabled={!examDate}
            >
              Create Study Plan
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Dashboard Step
  if (currentStep === "dashboard" && examSchedule) {
    const progressPercentage = Math.max(
      0,
      Math.min(
        100,
        ((examSchedule.studyPlan.totalDays - examSchedule.daysRemaining) /
          examSchedule.studyPlan.totalDays) *
          100,
      ),
    );

    return (
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className="mb-4 text-muted-foreground hover:text-app-blue-900"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>

          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-app-blue-900 mb-2">
                Study Dashboard
              </h1>
              <p className="text-muted-foreground">
                {examSchedule.studyGroup.name} •{" "}
                {format(examSchedule.examDate, "PPP")}
              </p>
            </div>
            <Button
              variant="outline"
              onClick={() => {
                localStorage.removeItem("examSchedule");
                setCurrentStep("selection");
                setExamSchedule(null);
              }}
            >
              <Settings className="h-4 w-4 mr-2" />
              Change Plan
            </Button>
          </div>
        </div>

        {/* Countdown Timer */}
        <Card className="mb-6 bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-xl">
          <CardContent className="p-6">
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Timer className="h-6 w-6" />
                <h2 className="text-xl font-semibold">Exam Countdown</h2>
              </div>
              <div className="text-4xl font-bold mb-2">
                {formatCountdown(examSchedule.daysRemaining)}
              </div>
              <p className="text-blue-100">
                until your {examSchedule.studyGroup.examType} exam
              </p>
              {examSchedule.daysRemaining <= 30 &&
                examSchedule.daysRemaining > 0 && (
                  <div className="mt-4 flex items-center justify-center gap-2 bg-yellow-500 bg-opacity-20 rounded-lg p-2">
                    <AlertTriangle className="h-4 w-4" />
                    <span className="text-sm">
                      Final month! Intensify your preparation
                    </span>
                  </div>
                )}
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Progress Overview */}
          <div className="lg:col-span-2 space-y-6">
            {/* Daily Schedule Component */}
            <DailySchedule
              subjects={examSchedule.studyGroup.subjects}
              dailyHours={examSchedule.studyPlan.dailyHours}
              examDate={examSchedule.examDate}
            />
            {/* Study Progress */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Study Progress
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Overall Progress</span>
                      <span>{progressPercentage.toFixed(1)}%</span>
                    </div>
                    <Progress value={progressPercentage} className="h-3" />
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div className="bg-blue-50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">
                        {examSchedule.studyPlan.totalDays -
                          examSchedule.daysRemaining}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Days Studied
                      </div>
                    </div>
                    <div className="bg-green-50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">
                        {examSchedule.daysRemaining}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Days Left
                      </div>
                    </div>
                    <div className="bg-purple-50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">
                        {examSchedule.studyPlan.dailyHours}h
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Daily Target
                      </div>
                    </div>
                    <div className="bg-orange-50 p-3 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">
                        {examSchedule.studyPlan.revisionDays}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Revision Days
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Today's Schedule */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5" />
                  Today's Study Schedule
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {examSchedule.studyGroup.subjects.map((subject, index) => {
                    const hoursPerSubject =
                      examSchedule.studyPlan.dailyHours /
                      examSchedule.studyGroup.subjects.length;
                    return (
                      <div
                        key={subject}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                            {index + 1}
                          </div>
                          <div>
                            <div className="font-medium">{subject}</div>
                            <div className="text-sm text-muted-foreground">
                              {hoursPerSubject.toFixed(1)} hours
                            </div>
                          </div>
                        </div>
                        <Button variant="outline" size="sm">
                          <CheckCircle2 className="h-4 w-4 mr-1" />
                          Mark Complete
                        </Button>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Quick Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Exam Type
                  </span>
                  <Badge
                    className={getExamTypeColor(
                      examSchedule.studyGroup.examType,
                    )}
                  >
                    {examSchedule.studyGroup.examType}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Difficulty
                  </span>
                  <Badge
                    className={getDifficultyColor(
                      examSchedule.studyGroup.difficulty,
                    )}
                  >
                    {examSchedule.studyGroup.difficulty}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Subjects
                  </span>
                  <span className="text-sm font-medium">
                    {examSchedule.studyGroup.subjects.length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Total Hours
                  </span>
                  <span className="text-sm font-medium">
                    {examSchedule.studyPlan.totalDays *
                      examSchedule.studyPlan.dailyHours}
                    h
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Motivational Card */}
            <Card className="shadow-lg bg-gradient-to-br from-green-50 to-blue-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-800">
                  <Star className="h-5 w-5" />
                  Stay Motivated!
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <p className="text-green-700">
                    "Success is the sum of small efforts repeated day in and day
                    out."
                  </p>
                  <div className="bg-white bg-opacity-50 p-3 rounded-lg">
                    <div className="font-medium text-green-800 mb-1">
                      Today's Tip:
                    </div>
                    <p className="text-green-700">
                      Break your study sessions into 25-minute focused blocks
                      with 5-minute breaks.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Reminders */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="h-5 w-5" />
                  Reminders
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2 p-2 bg-yellow-50 rounded">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <span>Weekly test this Sunday</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-blue-50 rounded">
                    <BookOpen className="h-4 w-4 text-blue-600" />
                    <span>Review yesterday's topics</span>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-green-50 rounded">
                    <CheckCircle2 className="h-4 w-4 text-green-600" />
                    <span>Complete practice problems</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default TestPlanner;
