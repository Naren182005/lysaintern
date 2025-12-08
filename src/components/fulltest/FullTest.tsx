import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Clock,
  FileText,
  Users,
  Award,
  BookOpen,
  Play,
  Download,
  Eye,
  Calendar,
} from "lucide-react";
import { toast } from "@/components/ui/accessible-toast";
import GradeSelection, { Grade } from "@/components/forms/GradeSelection";
import FullTestInterface, { FullTestResult } from "./FullTestInterface";
import FullTestResults from "./FullTestResults";
import TestScheduler, { ScheduledTest } from "./TestScheduler";
import {
  generateCBSETestPaper,
  CBSETestPaper,
} from "@/services/cbseQuestionService";
import { useUser } from "@/contexts/UserContext";

interface FullTestProps {
  onBack: () => void;
}

interface TestPaper {
  id: string;
  title: string;
  subject: string;
  duration: string;
  totalMarks: number;
  totalQuestions: number;
  difficulty: "easy" | "medium" | "hard";
  description: string;
  pattern: string;
  year?: string;
  board: string;
  attempts: number;
  averageScore: number;
}

type TestStep = "grade" | "selection" | "test" | "results";
type TestTab = "browse" | "scheduled";

const FullTest: React.FC<FullTestProps> = ({ onBack }) => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [currentStep, setCurrentStep] = useState<TestStep>("grade");
  const [selectedGrade, setSelectedGrade] = useState<Grade | null>(null);
  const [currentTab, setCurrentTab] = useState<TestTab>("browse");
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");
  const [testPapers, setTestPapers] = useState<TestPaper[]>([]);
  const [currentTestPaper, setCurrentTestPaper] =
    useState<CBSETestPaper | null>(null);
  const [testResult, setTestResult] = useState<FullTestResult | null>(null);
  const [scheduledTests, setScheduledTests] = useState<ScheduledTest[]>([]);

  // Handle grade selection
  const handleSelectGrade = (grade: Grade) => {
    setSelectedGrade(grade);
    setCurrentStep("selection");
  };

  // Generate comprehensive test papers based on selected grade
  const generateTestPapers = (): TestPaper[] => {
    if (!selectedGrade) return []; // Return empty array if no grade selected

    const isClass10 = selectedGrade === "10th";
    const gradeText = isClass10 ? "Class 10" : "Class 12";
    const boardText = "CBSE";

    if (isClass10) {
      return [
        // Class 10 Mathematics Test Papers
        {
          id: "math-10-test-1",
          title: `${boardText} ${gradeText} Mathematics - Full Syllabus Test 1`,
          subject: "Mathematics",
          duration: "3 hours",
          totalMarks: 80,
          totalQuestions: 30,
          difficulty: "medium" as const,
          description:
            "Comprehensive test covering Real Numbers, Polynomials, Linear Equations, Quadratic Equations, Arithmetic Progressions, Triangles, Coordinate Geometry, Trigonometry, Areas, Surface Areas and Volumes, Statistics, Probability",
          pattern:
            "CBSE Class 10 Pattern: 20 MCQs (1 mark each), 6 Short Answer (2 marks each), 4 Long Answer (4 marks each)",
          year: "2024",
          board: boardText,
          attempts: 1250,
          averageScore: 68,
        },
        {
          id: "science-10-test-1",
          title: `${boardText} ${gradeText} Science - Full Syllabus Test 1`,
          subject: "Science",
          duration: "3 hours",
          totalMarks: 80,
          totalQuestions: 30,
          difficulty: "medium" as const,
          description:
            "Comprehensive test covering Light, Human Eye, Electricity, Magnetic Effects, Management of Natural Resources, Life Processes, Control and Coordination, Reproduction, Heredity and Evolution",
          pattern:
            "CBSE Class 10 Pattern: 20 MCQs (1 mark each), 6 Short Answer (2 marks each), 4 Long Answer (4 marks each)",
          year: "2024",
          board: boardText,
          attempts: 1180,
          averageScore: 65,
        },
        {
          id: "social-10-test-1",
          title: `${boardText} ${gradeText} Social Science - Full Syllabus Test 1`,
          subject: "Social Science",
          duration: "3 hours",
          totalMarks: 80,
          totalQuestions: 30,
          difficulty: "medium" as const,
          description:
            "Comprehensive test covering History (Nationalism in India, Making of Global World), Geography (Resources and Development, Water Resources), Political Science (Power Sharing, Federalism), Economics (Development, Sectors of Economy)",
          pattern:
            "CBSE Class 10 Pattern: 20 MCQs (1 mark each), 6 Short Answer (2 marks each), 4 Long Answer (4 marks each)",
          year: "2024",
          board: boardText,
          attempts: 980,
          averageScore: 70,
        },
      ];
    }

    // Class 12 test papers (existing)
    return [
      // Physics Test Papers
      {
        id: "phy-test-1",
        title: "CBSE Class 12 Physics - Full Syllabus Test 1",
        subject: "Physics",
        duration: "3 hours",
        totalMarks: 70,
        totalQuestions: 35,
        difficulty: "medium",
        description:
          "Comprehensive test covering all chapters of CBSE Class 12 Physics syllabus including Electrostatics, Current Electricity, Magnetism, Optics, and Modern Physics.",
        pattern: "MCQ (20 × 1) + Short Answer (10 × 2) + Long Answer (5 × 6)",
        year: "2024",
        board: "CBSE",
        attempts: 1250,
        averageScore: 68,
      },
      {
        id: "phy-test-2",
        title: "CBSE Physics Sample Paper 2024",
        subject: "Physics",
        duration: "3 hours",
        totalMarks: 70,
        totalQuestions: 33,
        difficulty: "hard",
        description:
          "Official CBSE sample paper pattern with case study questions, numerical problems, and conceptual questions.",
        pattern:
          "MCQ (16 × 1) + Case Study (4 × 4) + Short Answer (6 × 2) + Long Answer (3 × 5)",
        year: "2024",
        board: "CBSE",
        attempts: 2100,
        averageScore: 62,
      },
      {
        id: "phy-test-3",
        title: "Physics Mock Test - Electricity & Magnetism",
        subject: "Physics",
        duration: "3 hours",
        totalMarks: 70,
        totalQuestions: 30,
        difficulty: "medium",
        description:
          "Focused test on Electricity and Magnetism chapters with advanced numerical problems.",
        pattern: "MCQ (15 × 1) + Numerical (10 × 3) + Theory (5 × 5)",
        board: "CBSE",
        attempts: 890,
        averageScore: 71,
      },
      // Chemistry Test Papers
      {
        id: "chem-test-1",
        title: "CBSE Class 12 Chemistry - Complete Test",
        subject: "Chemistry",
        duration: "3 hours",
        totalMarks: 70,
        totalQuestions: 35,
        difficulty: "medium",
        description:
          "Full syllabus test covering Physical, Organic, and Inorganic Chemistry with balanced question distribution.",
        pattern: "MCQ (20 × 1) + Short Answer (10 × 2) + Long Answer (5 × 6)",
        year: "2024",
        board: "CBSE",
        attempts: 1450,
        averageScore: 65,
      },
      {
        id: "chem-test-2",
        title: "Chemistry Sample Paper - Organic Focus",
        subject: "Chemistry",
        duration: "3 hours",
        totalMarks: 70,
        totalQuestions: 32,
        difficulty: "hard",
        description:
          "Comprehensive test with emphasis on Organic Chemistry reactions, mechanisms, and nomenclature.",
        pattern:
          "MCQ (18 × 1) + Reaction Mechanism (8 × 3) + Long Answer (4 × 7)",
        board: "CBSE",
        attempts: 1120,
        averageScore: 59,
      },
      // Mathematics Test Papers
      {
        id: "math-test-1",
        title: "CBSE Class 12 Mathematics - Board Pattern",
        subject: "Mathematics",
        duration: "3 hours",
        totalMarks: 80,
        totalQuestions: 38,
        difficulty: "medium",
        description:
          "Complete mathematics test following CBSE board exam pattern with Calculus, Algebra, and Geometry.",
        pattern: "MCQ (20 × 1) + Short Answer (12 × 2) + Long Answer (6 × 6)",
        year: "2024",
        board: "CBSE",
        attempts: 1800,
        averageScore: 72,
      },
      {
        id: "math-test-2",
        title: "Mathematics Advanced - Calculus Special",
        subject: "Mathematics",
        duration: "3 hours",
        totalMarks: 80,
        totalQuestions: 35,
        difficulty: "hard",
        description:
          "Advanced test focusing on Differential and Integral Calculus with challenging application problems.",
        pattern:
          "MCQ (15 × 1) + Application Problems (10 × 4) + Proof Based (5 × 7)",
        board: "CBSE",
        attempts: 950,
        averageScore: 68,
      },
      // Biology Test Papers
      {
        id: "bio-test-1",
        title: "CBSE Class 12 Biology - Full Test",
        subject: "Biology",
        duration: "3 hours",
        totalMarks: 70,
        totalQuestions: 35,
        difficulty: "medium",
        description:
          "Comprehensive biology test covering Reproduction, Genetics, Evolution, and Ecology.",
        pattern: "MCQ (20 × 1) + Short Answer (10 × 2) + Long Answer (5 × 6)",
        year: "2024",
        board: "CBSE",
        attempts: 1350,
        averageScore: 69,
      },
      // English Test Papers
      {
        id: "eng-test-1",
        title: "CBSE Class 12 English - Literature & Language",
        subject: "English",
        duration: "3 hours",
        totalMarks: 80,
        totalQuestions: 12,
        difficulty: "medium",
        description:
          "Complete English test with Reading, Writing, Literature, and Grammar sections.",
        pattern: "Reading (20) + Writing (20) + Literature (40)",
        year: "2024",
        board: "CBSE",
        attempts: 2200,
        averageScore: 74,
      },
      // Economics Test Papers
      {
        id: "eco-test-1",
        title: "CBSE Class 12 Economics - Micro & Macro",
        subject: "Economics",
        duration: "3 hours",
        totalMarks: 80,
        totalQuestions: 30,
        difficulty: "medium",
        description:
          "Complete economics test covering both Microeconomics and Macroeconomics with numerical problems.",
        pattern: "MCQ (16 × 1) + Short Answer (8 × 3) + Long Answer (6 × 6)",
        year: "2024",
        board: "CBSE",
        attempts: 980,
        averageScore: 66,
      },
      // Business Studies Test Papers
      {
        id: "bs-test-1",
        title: "CBSE Class 12 Business Studies - Complete",
        subject: "Business Studies",
        duration: "3 hours",
        totalMarks: 80,
        totalQuestions: 32,
        difficulty: "medium",
        description:
          "Full syllabus test covering Management and Business Finance & Marketing.",
        pattern: "MCQ (18 × 1) + Short Answer (8 × 3) + Long Answer (6 × 6)",
        year: "2024",
        board: "CBSE",
        attempts: 1100,
        averageScore: 71,
      },
      // Accountancy Test Papers
      {
        id: "acc-test-1",
        title: "CBSE Class 12 Accountancy - Partnership & Company",
        subject: "Accountancy",
        duration: "3 hours",
        totalMarks: 80,
        totalQuestions: 28,
        difficulty: "hard",
        description:
          "Comprehensive test on Partnership accounts and Company accounts with practical problems.",
        pattern:
          "MCQ (12 × 1) + Practical Problems (8 × 4) + Long Answer (4 × 8)",
        year: "2024",
        board: "CBSE",
        attempts: 850,
        averageScore: 63,
      },
    ];
  };

  useEffect(() => {
    if (selectedGrade) {
      // Generate test papers immediately without any loading state
      const papers = generateTestPapers();
      setTestPapers(papers);
    }
  }, [selectedGrade]);

  // Separate useEffect for loading scheduled tests
  useEffect(() => {
    const storedTests = localStorage.getItem("scheduledTests");
    if (storedTests) {
      try {
        const parsedTests = JSON.parse(storedTests);
        // Convert string dates back to Date objects
        const testsWithDates = parsedTests.map((test: any) => ({
          ...test,
          scheduledDate: new Date(test.scheduledDate),
        }));
        setScheduledTests(testsWithDates);
      } catch (error) {
        console.error("Error parsing scheduled tests:", error);
      }
    }
  }, []);

  // Filter test papers
  const filteredTests = testPapers.filter((test) => {
    const subjectMatch =
      selectedSubject === "all" ||
      test.subject.toLowerCase() === selectedSubject.toLowerCase();
    const difficultyMatch =
      selectedDifficulty === "all" || test.difficulty === selectedDifficulty;
    return subjectMatch && difficultyMatch;
  });

  const subjects = [
    "all",
    "Physics",
    "Chemistry",
    "Mathematics",
    "Biology",
    "English",
    "Economics",
    "Business Studies",
    "Accountancy",
  ];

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

  const startTest = (test: TestPaper) => {
    // Generate CBSE test paper based on selected test
    const patterns = {
      Physics: { mcq: 20, short: 10, long: 5 },
      Chemistry: { mcq: 20, short: 10, long: 5 },
      Mathematics: { mcq: 20, short: 12, long: 6 },
      Biology: { mcq: 20, short: 10, long: 5 },
      English: { mcq: 0, short: 8, long: 4 },
      Economics: { mcq: 16, short: 8, long: 6 },
      "Business Studies": { mcq: 18, short: 8, long: 6 },
      Accountancy: { mcq: 12, short: 8, long: 4 },
    };

    const pattern = patterns[test.subject as keyof typeof patterns] || {
      mcq: 15,
      short: 8,
      long: 4,
    };

    try {
      const generatedTest = generateCBSETestPaper(
        test.subject,
        test.id,
        pattern,
      );
      setCurrentTestPaper(generatedTest);
      setCurrentStep("test");

      toast.success(`Starting ${test.title}`, {
        description: `Duration: ${test.duration} | Total Marks: ${test.totalMarks}`,
      });
    } catch (error) {
      toast.error("Failed to generate test", {
        description: "Please try again or select a different test.",
      });
    }
  };

  const handleTestComplete = (result: FullTestResult) => {
    setTestResult(result);
    setCurrentStep("results");

    // Update scheduled test status if this was a scheduled test
    if (currentTestPaper && currentTestPaper.id.includes("-scheduled-")) {
      const testId = currentTestPaper.id.split("-scheduled-")[0];
      const updatedTests = scheduledTests.map((test) => {
        if (test.testId === testId) {
          return { ...test, status: "completed" };
        }
        return test;
      });
      setScheduledTests(updatedTests);
      localStorage.setItem("scheduledTests", JSON.stringify(updatedTests));
    }
  };

  const handleRetakeTest = () => {
    setCurrentStep("selection");
    setCurrentTestPaper(null);
    setTestResult(null);
  };

  const handleBackToSelection = () => {
    setCurrentStep("selection");
    setCurrentTestPaper(null);
  };

  const handleScheduleTest = (scheduledTest: ScheduledTest) => {
    setScheduledTests((prev) => [...prev, scheduledTest]);
    toast.success("Test scheduled successfully", {
      description: `You will receive a reminder before the test starts.`,
    });
  };

  const startScheduledTest = (test: ScheduledTest) => {
    // Generate CBSE test paper based on selected test
    const testPaper = testPapers.find((t) => t.id === test.testId);
    if (!testPaper) {
      toast.error("Test not found", {
        description: "The selected test could not be found.",
      });
      return;
    }

    const patterns = {
      Physics: { mcq: 20, short: 10, long: 5 },
      Chemistry: { mcq: 20, short: 10, long: 5 },
      Mathematics: { mcq: 20, short: 12, long: 6 },
      Biology: { mcq: 20, short: 10, long: 5 },
      English: { mcq: 0, short: 8, long: 4 },
      Economics: { mcq: 16, short: 8, long: 6 },
      "Business Studies": { mcq: 18, short: 8, long: 6 },
      Accountancy: { mcq: 12, short: 8, long: 4 },
    };

    const pattern = patterns[testPaper.subject as keyof typeof patterns] || {
      mcq: 15,
      short: 8,
      long: 4,
    };

    try {
      // Add -scheduled- to the ID to track that this is a scheduled test
      const generatedTest = generateCBSETestPaper(
        testPaper.subject,
        `${testPaper.id}-scheduled-${Date.now()}`,
        pattern,
      );
      setCurrentTestPaper(generatedTest);
      setCurrentStep("test");

      toast.success(`Starting ${testPaper.title}`, {
        description: `Duration: ${testPaper.duration} | Total Marks: ${testPaper.totalMarks}`,
      });

      // Update test status to 'in-progress'
      const updatedTests = scheduledTests.map((t) => {
        if (t.id === test.id) {
          return { ...t, status: "in-progress" };
        }
        return t;
      });
      setScheduledTests(updatedTests);
      localStorage.setItem("scheduledTests", JSON.stringify(updatedTests));
    } catch (error) {
      toast.error("Failed to generate test", {
        description: "Please try again or select a different test.",
      });
    }
  };

  // Show loading only if no test papers are available and grade is selected
  if (selectedGrade && testPapers.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-app-blue-600 mb-4"></div>
        <p className="text-app-blue-800">Loading test papers...</p>
      </div>
    );
  }

  // Render based on current step
  if (currentStep === "grade") {
    return (
      <GradeSelection
        onSelectGrade={handleSelectGrade}
        onBack={onBack}
        title="Select Your Grade for Full Test"
        description="Choose your grade to get comprehensive test papers designed for your level"
      />
    );
  }

  if (currentStep === "test" && currentTestPaper) {
    return (
      <FullTestInterface
        testPaper={currentTestPaper}
        onComplete={handleTestComplete}
        onBack={handleBackToSelection}
      />
    );
  }

  if (currentStep === "results" && testResult) {
    return (
      <FullTestResults
        result={testResult}
        onRetake={handleRetakeTest}
        onHome={onBack}
      />
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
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
          Full Test - CBSE{" "}
          {selectedGrade
            ? `Class ${selectedGrade.replace("th", "")}`
            : "Class 12"}
        </h1>
        <p className="text-muted-foreground">
          Take comprehensive practice tests following CBSE board exam patterns.
          Test your knowledge across all subjects with authentic question papers
          designed for{" "}
          {selectedGrade
            ? `Class ${selectedGrade.replace("th", "")}`
            : "Class 12"}{" "}
          students.
        </p>
      </div>

      {/* Tabs for Browse and Scheduled Tests */}
      <Tabs
        defaultValue="browse"
        className="mb-6"
        onValueChange={(value) => setCurrentTab(value as TestTab)}
      >
        <TabsList className="grid w-full md:w-[400px] grid-cols-2">
          <TabsTrigger value="browse" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Browse Tests
          </TabsTrigger>
          <TabsTrigger value="scheduled" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Scheduled Tests
          </TabsTrigger>
        </TabsList>

        <TabsContent value="browse" className="mt-6">
          {/* Filter Controls */}
          <div className="mb-6 flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Select Subject
              </label>
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-sm focus:outline-none focus:ring-2 focus:ring-app-blue-500 focus:border-app-blue-500"
              >
                {subjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject === "all" ? "All Subjects" : subject}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Difficulty Level
              </label>
              <div className="flex gap-2">
                {["all", "easy", "medium", "hard"].map((difficulty) => (
                  <Button
                    key={difficulty}
                    variant={
                      selectedDifficulty === difficulty ? "default" : "outline"
                    }
                    size="sm"
                    onClick={() => setSelectedDifficulty(difficulty)}
                    className={
                      selectedDifficulty === difficulty ? "bg-app-blue-600" : ""
                    }
                  >
                    {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Test Papers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTests.map((test) => (
              <Card key={test.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start mb-2">
                    <Badge className={getDifficultyColor(test.difficulty)}>
                      {test.difficulty}
                    </Badge>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Clock className="h-3 w-3 mr-1" />
                      {test.duration}
                    </div>
                  </div>
                  <CardTitle className="text-lg leading-tight">
                    {test.title}
                  </CardTitle>
                  <CardDescription className="text-sm">
                    {test.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">
                        Total Marks:
                      </span>
                      <p className="font-medium">{test.totalMarks}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Questions:</span>
                      <p className="font-medium">{test.totalQuestions}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Attempts:</span>
                      <p className="font-medium">
                        {test.attempts.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Avg Score:</span>
                      <p className="font-medium">{test.averageScore}%</p>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <span className="text-sm text-muted-foreground">
                      Pattern:
                    </span>
                    <p className="text-sm font-medium mt-1">{test.pattern}</p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={() => startTest(test)}
                      className="flex-1 bg-app-teal-500 hover:bg-app-teal-600"
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Start Test
                    </Button>
                    <Button variant="outline" size="sm" className="px-3">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredTests.length === 0 && (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-muted-foreground mb-2">
                No test papers found
              </h3>
              <p className="text-sm text-muted-foreground">
                Try adjusting your filter criteria to find more test papers.
              </p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="scheduled" className="mt-6">
          <TestScheduler
            availableTests={testPapers}
            onScheduleTest={handleScheduleTest}
          />

          {/* Upcoming Tests Section */}
          {scheduledTests.filter((test) => test.status === "upcoming").length >
            0 && (
            <div className="mt-8">
              <h2 className="text-xl font-bold mb-4">Ready to Take</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {scheduledTests
                  .filter((test) => test.status === "upcoming")
                  .map((test) => {
                    const testDate = new Date(test.scheduledDate);
                    const now = new Date();
                    const [hours, minutes] = test.scheduledTime
                      .split(":")
                      .map(Number);
                    testDate.setHours(hours, minutes);

                    // Check if test is ready to take (scheduled time has passed)
                    const isReady = testDate <= now;

                    return (
                      <Card
                        key={test.id}
                        className={`hover:shadow-md transition-shadow ${isReady ? "border-green-300" : ""}`}
                      >
                        <CardHeader className="pb-2">
                          <div className="flex justify-between items-start">
                            <Badge
                              className={
                                isReady
                                  ? "bg-green-100 text-green-800 border-green-200"
                                  : "bg-blue-100 text-blue-800 border-blue-200"
                              }
                            >
                              {isReady ? "Ready" : "Upcoming"}
                            </Badge>
                            <div className="flex items-center text-sm text-muted-foreground">
                              <Clock className="h-3 w-3 mr-1" />
                              {test.duration}
                            </div>
                          </div>
                          <CardTitle className="text-base mt-2">
                            {test.title}
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="text-sm space-y-2">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">
                                Subject:
                              </span>
                              <span className="font-medium">
                                {test.subject}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">
                                Marks:
                              </span>
                              <span className="font-medium">
                                {test.totalMarks}
                              </span>
                            </div>
                          </div>

                          <Separator className="my-3" />

                          <Button
                            onClick={() => startScheduledTest(test)}
                            disabled={!isReady}
                            className="w-full bg-app-teal-500 hover:bg-app-teal-600"
                          >
                            {isReady ? "Start Test Now" : "Not Ready Yet"}
                          </Button>
                        </CardContent>
                      </Card>
                    );
                  })}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default FullTest;
