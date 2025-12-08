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
import {
  CheckCircle,
  XCircle,
  RotateCcw,
  Trophy,
  Star,
  Zap,
  Target,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";

interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  difficulty: "easy" | "medium" | "hard";
}

interface LessonQuizProps {
  lessonId: string;
  lessonTitle: string;
  subject: string;
  onQuizComplete: (passed: boolean, score: number, points: number) => void;
  onRetry: () => void;
}

const LessonQuiz: React.FC<LessonQuizProps> = ({
  lessonId,
  lessonTitle,
  subject,
  onQuizComplete,
  onRetry,
}) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  // Generate quiz questions based on lesson and subject
  const generateQuizQuestions = (
    lessonId: string,
    subject: string,
  ): QuizQuestion[] => {
    const questionBank: Record<string, QuizQuestion[]> = {
      Physics: [
        {
          id: "phy-q1",
          question: "What is the SI unit of electric charge?",
          options: ["Ampere", "Coulomb", "Volt", "Ohm"],
          correctAnswer: 1,
          explanation:
            "The SI unit of electric charge is Coulomb (C), named after Charles-Augustin de Coulomb.",
          difficulty: "easy",
        },
        {
          id: "phy-q2",
          question:
            "According to Coulomb's law, the force between two charges is:",
          options: [
            "Directly proportional to distance",
            "Inversely proportional to square of distance",
            "Independent of distance",
            "Directly proportional to square of distance",
          ],
          correctAnswer: 1,
          explanation:
            "Coulomb's law states that the force is inversely proportional to the square of the distance between charges.",
          difficulty: "medium",
        },
        {
          id: "phy-q3",
          question: "Electric field lines never:",
          options: [
            "Start from positive charge",
            "End at negative charge",
            "Cross each other",
            "Form closed loops",
          ],
          correctAnswer: 2,
          explanation:
            "Electric field lines never cross each other because at any point, the electric field has a unique direction.",
          difficulty: "medium",
        },
      ],
      Chemistry: [
        {
          id: "chem-q1",
          question: "What type of crystal lattice does NaCl have?",
          options: [
            "Face-centered cubic",
            "Body-centered cubic",
            "Simple cubic",
            "Hexagonal",
          ],
          correctAnswer: 0,
          explanation:
            "NaCl has a face-centered cubic (FCC) crystal structure.",
          difficulty: "easy",
        },
        {
          id: "chem-q2",
          question: "Which defect decreases the density of a crystal?",
          options: [
            "Schottky defect",
            "Frenkel defect",
            "Interstitial defect",
            "None of these",
          ],
          correctAnswer: 0,
          explanation:
            "Schottky defect involves missing ions, which decreases the density of the crystal.",
          difficulty: "medium",
        },
        {
          id: "chem-q3",
          question: "The coordination number of Na+ in NaCl is:",
          options: ["4", "6", "8", "12"],
          correctAnswer: 1,
          explanation:
            "In NaCl structure, each Na+ ion is surrounded by 6 Cl- ions, giving a coordination number of 6.",
          difficulty: "medium",
        },
      ],
      Mathematics: [
        {
          id: "math-q1",
          question: "What is the domain of f(x) = 1/x?",
          options: [
            "All real numbers",
            "All real numbers except 0",
            "Positive real numbers",
            "Negative real numbers",
          ],
          correctAnswer: 1,
          explanation:
            "The function f(x) = 1/x is undefined at x = 0, so the domain is all real numbers except 0.",
          difficulty: "easy",
        },
        {
          id: "math-q2",
          question: "If f(x) = x² and g(x) = x + 1, what is (f ∘ g)(x)?",
          options: ["x² + 1", "(x + 1)²", "x² + x + 1", "x³ + x²"],
          correctAnswer: 1,
          explanation: "(f ∘ g)(x) = f(g(x)) = f(x + 1) = (x + 1)²",
          difficulty: "medium",
        },
        {
          id: "math-q3",
          question: "The derivative of sin(x) is:",
          options: ["-cos(x)", "cos(x)", "-sin(x)", "tan(x)"],
          correctAnswer: 1,
          explanation: "The derivative of sin(x) with respect to x is cos(x).",
          difficulty: "easy",
        },
      ],
    };

    const subjectQuestions = questionBank[subject] || questionBank["Physics"];
    return subjectQuestions.slice(0, 3); // Always return 3 questions
  };

  useEffect(() => {
    setIsLoading(true);
    // Load attempts from localStorage
    const savedAttempts = localStorage.getItem(`quiz_attempts_${lessonId}`);
    if (savedAttempts) {
      setAttempts(parseInt(savedAttempts));
    }

    setTimeout(() => {
      const quizQuestions = generateQuizQuestions(lessonId, subject);
      setQuestions(quizQuestions);
      setIsLoading(false);
    }, 1000);
  }, [lessonId, subject]);

  const handleAnswerSelect = (answerIndex: number) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentQuestionIndex] = answerIndex;
    setSelectedAnswers(newAnswers);
  };

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      handleSubmitQuiz();
    }
  };

  const handleSubmitQuiz = () => {
    const correctAnswers = questions.reduce((count, question, index) => {
      return selectedAnswers[index] === question.correctAnswer
        ? count + 1
        : count;
    }, 0);

    const finalScore = Math.round((correctAnswers / questions.length) * 100);
    const passed = correctAnswers >= 2; // Need 2 out of 3 correct
    const pointsEarned = passed ? 50 + correctAnswers * 10 : 10; // Bonus points for passing

    setScore(finalScore);
    setShowResults(true);

    // Update attempts
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);
    localStorage.setItem(`quiz_attempts_${lessonId}`, newAttempts.toString());

    // Save quiz completion status
    if (passed) {
      localStorage.setItem(`quiz_completed_${lessonId}`, "true");
      localStorage.setItem(`quiz_score_${lessonId}`, finalScore.toString());
    }

    onQuizComplete(passed, finalScore, pointsEarned);
  };

  const handleRetry = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers([]);
    setShowResults(false);
    onRetry();
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80)
      return { text: "Excellent!", color: "bg-green-100 text-green-800" };
    if (score >= 60)
      return { text: "Good!", color: "bg-yellow-100 text-yellow-800" };
    return { text: "Keep Trying!", color: "bg-red-100 text-red-800" };
  };

  if (isLoading) {
    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="flex flex-col items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-app-blue-600 mb-4"></div>
          <p className="text-app-blue-800">Preparing your quiz...</p>
        </CardContent>
      </Card>
    );
  }

  if (showResults) {
    const correctAnswers = questions.reduce((count, question, index) => {
      return selectedAnswers[index] === question.correctAnswer
        ? count + 1
        : count;
    }, 0);
    const passed = correctAnswers >= 2;
    const badge = getScoreBadge(score);

    return (
      <Card className="w-full max-w-2xl mx-auto">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            {passed ? (
              <Trophy className="h-16 w-16 text-yellow-500" />
            ) : (
              <Target className="h-16 w-16 text-gray-400" />
            )}
          </div>
          <CardTitle className="text-2xl">Quiz Results</CardTitle>
          <CardDescription>
            {lessonTitle} - Attempt #{attempts}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <div className="text-center">
            <div className={`text-4xl font-bold ${getScoreColor(score)} mb-2`}>
              {score}%
            </div>
            <Badge className={badge.color}>{badge.text}</Badge>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between text-sm">
              <span>Correct Answers:</span>
              <span className="font-medium">
                {correctAnswers} / {questions.length}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Passing Score:</span>
              <span className="font-medium">2 / 3 questions</span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Status:</span>
              <span
                className={`font-medium ${passed ? "text-green-600" : "text-red-600"}`}
              >
                {passed ? "PASSED ✓" : "FAILED ✗"}
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {questions.map((question, index) => (
              <div key={question.id} className="p-3 bg-gray-50 rounded-lg">
                <div className="flex items-start justify-between mb-2">
                  <p className="text-sm font-medium">
                    Q{index + 1}: {question.question}
                  </p>
                  {selectedAnswers[index] === question.correctAnswer ? (
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                  ) : (
                    <XCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                  )}
                </div>
                <p className="text-xs text-gray-600 mb-1">
                  Your answer: {question.options[selectedAnswers[index]]}
                </p>
                <p className="text-xs text-green-600 mb-2">
                  Correct answer: {question.options[question.correctAnswer]}
                </p>
                <p className="text-xs text-gray-500">{question.explanation}</p>
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            {passed ? (
              <Button
                onClick={() => window.location.reload()}
                className="flex-1 bg-green-600 hover:bg-green-700"
              >
                <ArrowRight className="h-4 w-4 mr-2" />
                Continue to Next Lesson
              </Button>
            ) : (
              <Button
                onClick={handleRetry}
                className="flex-1 bg-app-blue-600 hover:bg-app-blue-700"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Try Again (Unlimited Attempts)
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const progress = ((currentQuestionIndex + 1) / questions.length) * 100;

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex justify-between items-center mb-2">
          <CardTitle className="text-xl">Lesson Quiz</CardTitle>
          <Badge variant="outline">
            Question {currentQuestionIndex + 1} of {questions.length}
          </Badge>
        </div>
        <CardDescription>
          {lessonTitle} - Complete 2 out of 3 questions correctly to proceed
        </CardDescription>
        <Progress value={progress} className="mt-2" />
      </CardHeader>

      <CardContent className="space-y-6">
        <div>
          <h3 className="text-lg font-medium mb-4">
            {currentQuestion.question}
          </h3>

          <div className="space-y-3">
            {currentQuestion.options.map((option, index) => (
              <Button
                key={index}
                variant={
                  selectedAnswers[currentQuestionIndex] === index
                    ? "default"
                    : "outline"
                }
                className="w-full text-left justify-start h-auto p-4"
                onClick={() => handleAnswerSelect(index)}
              >
                <span className="font-medium mr-3">
                  {String.fromCharCode(65 + index)}.
                </span>
                {option}
              </Button>
            ))}
          </div>
        </div>

        <div className="flex justify-between">
          <div className="flex items-center text-sm text-gray-500">
            <Zap className="h-4 w-4 mr-1" />
            Attempt #{attempts + 1}
          </div>

          <Button
            onClick={handleNextQuestion}
            disabled={selectedAnswers[currentQuestionIndex] === undefined}
            className="bg-app-teal-600 hover:bg-app-teal-700"
          >
            {currentQuestionIndex === questions.length - 1
              ? "Submit Quiz"
              : "Next Question"}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default LessonQuiz;
