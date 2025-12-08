import React, { useState, useEffect, useCallback } from "react";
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
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Clock,
  FileText,
  CheckCircle2,
  Circle,
  AlertTriangle,
  BookOpen,
  Timer,
  Flag,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "@/components/ui/accessible-toast";
import {
  CBSETestPaper,
  CBSEQuestion,
  CBSESection,
} from "@/services/cbseQuestionService";

interface FullTestInterfaceProps {
  testPaper: CBSETestPaper;
  onComplete: (result: FullTestResult) => void;
  onBack: () => void;
}

export interface FullTestResult {
  testId: string;
  subject: string;
  totalQuestions: number;
  totalMarks: number;
  obtainedMarks: number;
  timeSpent: number;
  sectionResults: SectionResult[];
  answers: Record<string, string>;
  percentage: number;
  grade: string;
}

interface SectionResult {
  sectionId: string;
  sectionName: string;
  totalQuestions: number;
  totalMarks: number;
  obtainedMarks: number;
  attempted: number;
}

const FullTestInterface: React.FC<FullTestInterfaceProps> = ({
  testPaper,
  onComplete,
  onBack,
}) => {
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeRemaining, setTimeRemaining] = useState(testPaper.duration * 60); // Convert to seconds
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [showInstructions, setShowInstructions] = useState(true);
  const [flaggedQuestions, setFlaggedQuestions] = useState<Set<string>>(
    new Set(),
  );
  const [reviewMode, setReviewMode] = useState(false);

  const currentSection = testPaper.sections[currentSectionIndex];
  const currentQuestion = currentSection?.questions[currentQuestionIndex];
  const totalQuestions = testPaper.sections.reduce(
    (sum, section) => sum + section.questions.length,
    0,
  );

  // Timer countdown
  useEffect(() => {
    if (timeRemaining <= 0 || isSubmitted || showInstructions) {
      if (timeRemaining <= 0 && !isSubmitted) {
        handleSubmit();
      }
      return;
    }

    const timer = setInterval(() => {
      setTimeRemaining((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeRemaining, isSubmitted, showInstructions]);

  // Format time display
  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  // Handle answer change
  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: answer,
    }));
  };

  // Navigate to next question
  const handleNext = () => {
    if (currentQuestionIndex < currentSection.questions.length - 1) {
      setCurrentQuestionIndex((prev) => prev + 1);
    } else if (currentSectionIndex < testPaper.sections.length - 1) {
      setCurrentSectionIndex((prev) => prev + 1);
      setCurrentQuestionIndex(0);
    }
  };

  // Navigate to previous question
  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
    } else if (currentSectionIndex > 0) {
      setCurrentSectionIndex((prev) => prev - 1);
      setCurrentQuestionIndex(
        testPaper.sections[currentSectionIndex - 1].questions.length - 1,
      );
    }
  };

  // Toggle question flag
  const toggleFlag = (questionId: string) => {
    setFlaggedQuestions((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(questionId)) {
        newSet.delete(questionId);
      } else {
        newSet.add(questionId);
      }
      return newSet;
    });
  };

  // Calculate results
  const calculateResults = useCallback((): FullTestResult => {
    let totalObtained = 0;
    const sectionResults: SectionResult[] = [];

    testPaper.sections.forEach((section) => {
      let sectionObtained = 0;
      let attempted = 0;

      section.questions.forEach((question) => {
        const userAnswer = answers[question.id];
        if (userAnswer) {
          attempted++;
          if (
            question.type === "mcq" &&
            userAnswer === question.correctAnswer
          ) {
            sectionObtained += question.marks;
          } else if (question.type !== "mcq") {
            // For subjective questions, give partial marks (this would be manual evaluation in real scenario)
            sectionObtained += Math.floor(question.marks * 0.7); // Assuming 70% marks for attempted subjective
          }
        }
      });

      totalObtained += sectionObtained;
      sectionResults.push({
        sectionId: section.id,
        sectionName: section.name,
        totalQuestions: section.questions.length,
        totalMarks: section.totalMarks,
        obtainedMarks: sectionObtained,
        attempted,
      });
    });

    const percentage = (totalObtained / testPaper.totalMarks) * 100;
    const grade =
      percentage >= 90
        ? "A+"
        : percentage >= 80
          ? "A"
          : percentage >= 70
            ? "B+"
            : percentage >= 60
              ? "B"
              : percentage >= 50
                ? "C"
                : percentage >= 40
                  ? "D"
                  : "F";

    return {
      testId: testPaper.id,
      subject: testPaper.subject,
      totalQuestions,
      totalMarks: testPaper.totalMarks,
      obtainedMarks: totalObtained,
      timeSpent: testPaper.duration * 60 - timeRemaining,
      sectionResults,
      answers,
      percentage,
      grade,
    };
  }, [answers, testPaper, timeRemaining, totalQuestions]);

  // Submit test
  const handleSubmit = () => {
    const result = calculateResults();
    setIsSubmitted(true);
    onComplete(result);
    toast.success("Test submitted successfully!", {
      description: `Score: ${result.obtainedMarks}/${result.totalMarks} (${result.percentage.toFixed(1)}%)`,
    });
  };

  // Start test (hide instructions)
  const startTest = () => {
    setShowInstructions(false);
  };

  // Get question status
  const getQuestionStatus = (questionId: string) => {
    if (answers[questionId]) return "answered";
    if (flaggedQuestions.has(questionId)) return "flagged";
    return "unanswered";
  };

  // Instructions screen
  if (showInstructions) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card className="shadow-lg">
          <CardHeader className="bg-app-blue-50">
            <div className="flex justify-between items-center">
              <CardTitle className="text-xl text-app-blue-900 flex items-center gap-2">
                <BookOpen className="h-6 w-6" />
                {testPaper.title}
              </CardTitle>
              <Button variant="ghost" onClick={onBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </div>
            <CardDescription>
              Duration: {Math.floor(testPaper.duration / 60)}h{" "}
              {testPaper.duration % 60}m | Total Marks: {testPaper.totalMarks} |
              Questions: {totalQuestions}
            </CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-3">
                  General Instructions:
                </h3>
                <ul className="space-y-2">
                  {testPaper.instructions.map((instruction, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-app-blue-600 font-bold">
                        {index + 1}.
                      </span>
                      <span>{instruction}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Separator />

              <div>
                <h3 className="text-lg font-semibold mb-3">Test Pattern:</h3>
                <p className="text-muted-foreground mb-4">
                  {testPaper.pattern}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {testPaper.sections.map((section, index) => (
                    <Card key={section.id} className="border-app-blue-200">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm">
                          {section.name}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <p className="text-xs text-muted-foreground mb-2">
                          {section.instructions}
                        </p>
                        <div className="flex justify-between text-sm">
                          <span>Questions: {section.questions.length}</span>
                          <span>Marks: {section.totalMarks}</span>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <div className="flex justify-center pt-4">
                <Button
                  onClick={startTest}
                  className="bg-app-teal-500 hover:bg-app-teal-600 px-8 py-3 text-lg"
                >
                  Start Test
                  <Timer className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!currentQuestion) {
    return <div>Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header with timer and navigation */}
      <div className="bg-white shadow-sm border-b sticky top-0 z-10 p-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-lg font-semibold text-app-blue-900">
              {testPaper.subject} Test
            </h1>
            <Badge variant="outline">
              Section {currentSectionIndex + 1} of {testPaper.sections.length}
            </Badge>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-sm">
              <Clock className="h-4 w-4" />
              <span
                className={`font-mono ${timeRemaining < 300 ? "text-red-600" : "text-app-blue-900"}`}
              >
                {formatTime(timeRemaining)}
              </span>
            </div>
            <Button
              onClick={handleSubmit}
              className="bg-green-600 hover:bg-green-700"
            >
              Submit Test
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 p-6">
        {/* Question Panel */}
        <div className="lg:col-span-3">
          <Card className="shadow-lg">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle className="text-lg">
                    {currentSection.name}
                  </CardTitle>
                  <CardDescription>
                    Question {currentQuestionIndex + 1} of{" "}
                    {currentSection.questions.length} | Marks:{" "}
                    {currentQuestion.marks}
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => toggleFlag(currentQuestion.id)}
                  className={
                    flaggedQuestions.has(currentQuestion.id)
                      ? "bg-yellow-100"
                      : ""
                  }
                >
                  <Flag
                    className={`h-4 w-4 ${flaggedQuestions.has(currentQuestion.id) ? "fill-yellow-500" : ""}`}
                  />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Question */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-base leading-relaxed">
                  {currentQuestion.question}
                </p>
              </div>

              {/* Answer Input */}
              {currentQuestion.type === "mcq" ? (
                <RadioGroup
                  value={answers[currentQuestion.id] || ""}
                  onValueChange={(value) =>
                    handleAnswerChange(currentQuestion.id, value)
                  }
                >
                  {currentQuestion.options?.map((option) => (
                    <div
                      key={option.id}
                      className="flex items-center space-x-2 p-3 rounded-lg hover:bg-gray-50"
                    >
                      <RadioGroupItem value={option.id} id={option.id} />
                      <Label
                        htmlFor={option.id}
                        className="flex-1 cursor-pointer"
                      >
                        <span className="font-medium mr-2">({option.id})</span>
                        {option.text}
                      </Label>
                    </div>
                  ))}
                </RadioGroup>
              ) : (
                <div>
                  <Label htmlFor="answer" className="text-sm font-medium">
                    Your Answer:
                  </Label>
                  <Textarea
                    id="answer"
                    placeholder="Write your answer here..."
                    value={answers[currentQuestion.id] || ""}
                    onChange={(e) =>
                      handleAnswerChange(currentQuestion.id, e.target.value)
                    }
                    className="mt-2 min-h-[120px]"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    {currentQuestion.type === "short"
                      ? "Write in 2-3 lines"
                      : "Write a detailed answer"}
                  </p>
                </div>
              )}

              {/* Navigation */}
              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  disabled={
                    currentSectionIndex === 0 && currentQuestionIndex === 0
                  }
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Previous
                </Button>

                <Button
                  onClick={handleNext}
                  disabled={
                    currentSectionIndex === testPaper.sections.length - 1 &&
                    currentQuestionIndex === currentSection.questions.length - 1
                  }
                >
                  Next
                  <ArrowLeft className="h-4 w-4 ml-2 rotate-180" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Navigation Panel */}
        <div className="lg:col-span-1">
          <Card className="shadow-lg sticky top-24">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Question Navigator</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {testPaper.sections.map((section, sectionIdx) => (
                <div key={section.id}>
                  <h4 className="text-sm font-medium mb-2">{section.name}</h4>
                  <div className="grid grid-cols-5 gap-1">
                    {section.questions.map((question, questionIdx) => {
                      const status = getQuestionStatus(question.id);
                      const isActive =
                        sectionIdx === currentSectionIndex &&
                        questionIdx === currentQuestionIndex;

                      return (
                        <Button
                          key={question.id}
                          variant="outline"
                          size="sm"
                          className={`h-8 w-8 p-0 text-xs ${
                            isActive
                              ? "bg-app-blue-500 text-white"
                              : status === "answered"
                                ? "bg-green-100 text-green-800"
                                : status === "flagged"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-gray-50"
                          }`}
                          onClick={() => {
                            setCurrentSectionIndex(sectionIdx);
                            setCurrentQuestionIndex(questionIdx);
                          }}
                        >
                          {questionIdx + 1}
                        </Button>
                      );
                    })}
                  </div>
                </div>
              ))}

              <Separator />

              <div className="space-y-2 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-100 border rounded"></div>
                  <span>Answered</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-100 border rounded"></div>
                  <span>Flagged</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gray-50 border rounded"></div>
                  <span>Not Visited</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default FullTestInterface;
