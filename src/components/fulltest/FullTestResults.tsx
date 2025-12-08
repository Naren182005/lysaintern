import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Award,
  Clock,
  Target,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Home,
  RotateCcw,
  Download,
  Share2,
  BookOpen,
} from "lucide-react";
import { FullTestResult } from "./FullTestInterface";

interface FullTestResultsProps {
  result: FullTestResult;
  onRetake: () => void;
  onHome: () => void;
}

const FullTestResults: React.FC<FullTestResultsProps> = ({
  result,
  onRetake,
  onHome,
}) => {
  // Format time display
  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m ${secs}s`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    } else {
      return `${secs}s`;
    }
  };

  // Get performance level and color
  const getPerformanceLevel = (percentage: number) => {
    if (percentage >= 90)
      return {
        level: "Excellent",
        color: "bg-green-100 text-green-800 border-green-200",
      };
    if (percentage >= 80)
      return {
        level: "Very Good",
        color: "bg-blue-100 text-blue-800 border-blue-200",
      };
    if (percentage >= 70)
      return {
        level: "Good",
        color: "bg-yellow-100 text-yellow-800 border-yellow-200",
      };
    if (percentage >= 60)
      return {
        level: "Average",
        color: "bg-orange-100 text-orange-800 border-orange-200",
      };
    if (percentage >= 40)
      return {
        level: "Below Average",
        color: "bg-red-100 text-red-800 border-red-200",
      };
    return {
      level: "Poor",
      color: "bg-gray-100 text-gray-800 border-gray-200",
    };
  };

  const performance = getPerformanceLevel(result.percentage);
  const totalAttempted = result.sectionResults.reduce(
    (sum, section) => sum + section.attempted,
    0,
  );

  // Calculate insights
  const insights = [
    {
      icon: Target,
      title: "Accuracy",
      value: `${((result.obtainedMarks / result.totalMarks) * 100).toFixed(1)}%`,
      description: "Overall accuracy in the test",
    },
    {
      icon: Clock,
      title: "Time Management",
      value: formatTime(result.timeSpent),
      description: "Total time spent on the test",
    },
    {
      icon: CheckCircle2,
      title: "Questions Attempted",
      value: `${totalAttempted}/${result.totalQuestions}`,
      description: "Questions you attempted",
    },
    {
      icon: TrendingUp,
      title: "Grade",
      value: result.grade,
      description: "Your performance grade",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header Card */}
      <Card className="shadow-lg border-app-blue-100">
        <CardHeader className="bg-gradient-to-r from-app-blue-50 to-app-teal-50">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-2xl text-app-blue-900 flex items-center gap-2">
                <Award className="h-6 w-6" />
                Test Results
              </CardTitle>
              <CardDescription className="text-lg">
                {result.subject} • {new Date().toLocaleDateString()}
              </CardDescription>
            </div>
            <Badge className={performance.color + " text-lg px-4 py-2"}>
              {performance.level}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Score Overview */}
            <div className="space-y-4">
              <div className="text-center">
                <div className="text-4xl font-bold text-app-blue-900 mb-2">
                  {result.obtainedMarks}/{result.totalMarks}
                </div>
                <div className="text-2xl font-semibold text-app-teal-600 mb-4">
                  {result.percentage.toFixed(1)}%
                </div>
                <Progress value={result.percentage} className="h-3 mb-2" />
                <p className="text-sm text-muted-foreground">
                  Overall Performance
                </p>
              </div>
            </div>

            {/* Key Insights */}
            <div className="grid grid-cols-2 gap-4">
              {insights.map((insight, index) => (
                <div
                  key={index}
                  className="text-center p-3 bg-gray-50 rounded-lg"
                >
                  <insight.icon className="h-6 w-6 mx-auto mb-2 text-app-blue-600" />
                  <div className="font-semibold text-app-blue-900">
                    {insight.value}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {insight.title}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Section-wise Analysis */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Section-wise Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {result.sectionResults.map((section, index) => {
              const sectionPercentage =
                (section.obtainedMarks / section.totalMarks) * 100;
              const attemptPercentage =
                (section.attempted / section.totalQuestions) * 100;

              return (
                <div key={section.sectionId} className="border rounded-lg p-4">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-semibold text-app-blue-900">
                      {section.sectionName}
                    </h3>
                    <Badge variant="outline">
                      {section.obtainedMarks}/{section.totalMarks} marks
                    </Badge>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">
                        Score
                      </div>
                      <Progress
                        value={sectionPercentage}
                        className="h-2 mb-1"
                      />
                      <div className="text-xs text-muted-foreground">
                        {sectionPercentage.toFixed(1)}%
                      </div>
                    </div>

                    <div>
                      <div className="text-sm text-muted-foreground mb-1">
                        Attempted
                      </div>
                      <Progress
                        value={attemptPercentage}
                        className="h-2 mb-1"
                      />
                      <div className="text-xs text-muted-foreground">
                        {section.attempted}/{section.totalQuestions} questions
                      </div>
                    </div>

                    <div className="flex items-center justify-center">
                      {sectionPercentage >= 80 ? (
                        <CheckCircle2 className="h-6 w-6 text-green-500" />
                      ) : sectionPercentage >= 60 ? (
                        <AlertTriangle className="h-6 w-6 text-yellow-500" />
                      ) : (
                        <XCircle className="h-6 w-6 text-red-500" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Recommendations for Improvement
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {result.percentage < 60 && (
              <div className="flex items-start gap-3 p-3 bg-red-50 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5" />
                <div>
                  <div className="font-medium text-red-800">
                    Focus on Fundamentals
                  </div>
                  <div className="text-sm text-red-700">
                    Your score indicates need for stronger foundation. Review
                    basic concepts and practice more.
                  </div>
                </div>
              </div>
            )}

            {totalAttempted < result.totalQuestions * 0.8 && (
              <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
                <Clock className="h-5 w-5 text-yellow-500 mt-0.5" />
                <div>
                  <div className="font-medium text-yellow-800">
                    Improve Time Management
                  </div>
                  <div className="text-sm text-yellow-700">
                    You attempted only {totalAttempted} out of{" "}
                    {result.totalQuestions} questions. Practice with time
                    limits.
                  </div>
                </div>
              </div>
            )}

            {result.sectionResults.some(
              (section) => section.obtainedMarks / section.totalMarks < 0.5,
            ) && (
              <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                <BookOpen className="h-5 w-5 text-blue-500 mt-0.5" />
                <div>
                  <div className="font-medium text-blue-800">
                    Section-specific Practice
                  </div>
                  <div className="text-sm text-blue-700">
                    Some sections need more attention. Focus on weaker areas
                    identified above.
                  </div>
                </div>
              </div>
            )}

            {result.percentage >= 80 && (
              <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5" />
                <div>
                  <div className="font-medium text-green-800">
                    Excellent Performance!
                  </div>
                  <div className="text-sm text-green-700">
                    Great job! Continue practicing to maintain this level and
                    aim for perfection.
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4 justify-center">
        <Button
          onClick={onRetake}
          className="bg-app-teal-500 hover:bg-app-teal-600"
        >
          <RotateCcw className="h-4 w-4 mr-2" />
          Retake Test
        </Button>

        <Button variant="outline" onClick={onHome}>
          <Home className="h-4 w-4 mr-2" />
          Back to Home
        </Button>

        <Button variant="outline" onClick={() => window.print()}>
          <Download className="h-4 w-4 mr-2" />
          Download Report
        </Button>

        <Button
          variant="outline"
          onClick={() => {
            if (navigator.share) {
              navigator.share({
                title: "My Test Results",
                text: `I scored ${result.obtainedMarks}/${result.totalMarks} (${result.percentage.toFixed(1)}%) in ${result.subject} test!`,
              });
            }
          }}
        >
          <Share2 className="h-4 w-4 mr-2" />
          Share Results
        </Button>
      </div>
    </div>
  );
};

export default FullTestResults;
