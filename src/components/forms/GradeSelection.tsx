import React from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ArrowLeft,
  GraduationCap,
  BookOpen,
  Users,
  Trophy,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export type Grade = "10th" | "12th";

interface GradeSelectionProps {
  onSelectGrade: (grade: Grade) => void;
  onBack: () => void;
  title?: string;
  description?: string;
}

const GradeSelection: React.FC<GradeSelectionProps> = ({
  onSelectGrade,
  onBack,
  title = "Select Your Grade",
  description = "Choose your current grade to get content tailored for your level",
}) => {
  const grades = [
    {
      grade: "10th" as Grade,
      title: "Class 10th",
      subtitle: "CBSE Board",
      description: "Foundation concepts and board exam preparation",
      subjects: [
        "Mathematics",
        "Science",
        "Social Science",
        "English",
        "Hindi",
      ],
      features: ["Basic Concepts", "Board Exam Focus", "Foundation Building"],
      color: "bg-blue-500",
      hoverColor: "hover:bg-blue-600",
      borderColor: "border-blue-200",
      icon: BookOpen,
      badge: "Foundation",
    },
    {
      grade: "12th" as Grade,
      title: "Class 12th",
      subtitle: "CBSE Board",
      description: "Advanced concepts and competitive exam preparation",
      subjects: ["Physics", "Chemistry", "Mathematics", "Biology", "English"],
      features: ["Advanced Concepts", "NEET/JEE Prep", "Board + Competitive"],
      color: "bg-purple-500",
      hoverColor: "hover:bg-purple-600",
      borderColor: "border-purple-200",
      icon: GraduationCap,
      badge: "Advanced",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="mb-4 text-muted-foreground hover:text-app-blue-900"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>

        <div className="text-center">
          <h1 className="text-3xl font-bold text-app-blue-900 mb-2">{title}</h1>
          <p className="text-muted-foreground text-lg">{description}</p>
        </div>
      </div>

      {/* Grade Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {grades.map((gradeInfo) => {
          const IconComponent = gradeInfo.icon;

          return (
            <Card
              key={gradeInfo.grade}
              className={`cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 ${gradeInfo.borderColor} border-2 hover:border-opacity-50`}
              onClick={() => onSelectGrade(gradeInfo.grade)}
            >
              <CardHeader className="text-center pb-4">
                <div className="flex justify-center items-center mb-4">
                  <div
                    className={`${gradeInfo.color} text-white p-4 rounded-full`}
                  >
                    <IconComponent className="h-8 w-8" />
                  </div>
                </div>

                <div className="flex justify-center mb-2">
                  <Badge className={`${gradeInfo.color} text-white`}>
                    {gradeInfo.badge}
                  </Badge>
                </div>

                <CardTitle className="text-2xl font-bold text-gray-900">
                  {gradeInfo.title}
                </CardTitle>
                <CardDescription className="text-lg font-medium text-gray-600">
                  {gradeInfo.subtitle}
                </CardDescription>
                <p className="text-sm text-muted-foreground mt-2">
                  {gradeInfo.description}
                </p>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Features */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
                    <Trophy className="h-4 w-4 mr-2 text-yellow-500" />
                    Key Features
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {gradeInfo.features.map((feature, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {feature}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Subjects */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2 flex items-center">
                    <Users className="h-4 w-4 mr-2 text-green-500" />
                    Main Subjects
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {gradeInfo.subjects.map((subject, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="text-xs"
                      >
                        {subject}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Action Button */}
                <Button
                  className={`w-full ${gradeInfo.color} ${gradeInfo.hoverColor} text-white mt-4`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectGrade(gradeInfo.grade);
                  }}
                >
                  Select {gradeInfo.title}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Additional Info */}
      <div className="text-center mt-8 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> Content, difficulty levels, and exam patterns
          will be customized based on your selected grade.
        </p>
      </div>
    </div>
  );
};

export default GradeSelection;
