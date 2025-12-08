import React, { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen, GraduationCap, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Grade } from "./GradeSelection";

interface GradeSubjectSelectionProps {
  grade: Grade | null;
  onSelectSubject: (subjectId: string) => void;
  onBack: () => void;
}

// Define grade-specific subjects
const GRADE_SUBJECTS = {
  "10th": [
    {
      id: "mathematics",
      name: "Mathematics",
      description:
        "Real Numbers, Polynomials, Linear Equations, Quadratic Equations, Arithmetic Progressions, Coordinate Geometry, Trigonometry",
      icon: "📐",
      color: "bg-blue-500",
      hoverColor: "hover:bg-blue-600",
    },
    {
      id: "science",
      name: "Science",
      description:
        "Light, Human Eye, Electricity, Magnetic Effects, Life Processes, Control and Coordination, Natural Resources",
      icon: "🔬",
      color: "bg-green-500",
      hoverColor: "hover:bg-green-600",
    },
    {
      id: "social_science",
      name: "Social Science",
      description:
        "History (Nationalism in India), Geography (Resources and Development), Political Science (Power Sharing), Economics (Development)",
      icon: "🌍",
      color: "bg-orange-500",
      hoverColor: "hover:bg-orange-600",
    },
    {
      id: "english",
      name: "English",
      description:
        "Reading Comprehension, Writing Skills, Grammar, Literature (First Flight, Footprints without Feet)",
      icon: "📚",
      color: "bg-purple-500",
      hoverColor: "hover:bg-purple-600",
    },
    {
      id: "hindi",
      name: "Hindi",
      description: "व्याकरण, गद्य, पद्य, लेखन कौशल, भाषा अध्ययन",
      icon: "🇮🇳",
      color: "bg-red-500",
      hoverColor: "hover:bg-red-600",
    },
  ],
  "12th": [
    {
      id: "physics",
      name: "Physics",
      description:
        "Electrostatics, Current Electricity, Magnetic Effects, Electromagnetic Induction, Optics, Modern Physics",
      icon: "⚛️",
      color: "bg-blue-500",
      hoverColor: "hover:bg-blue-600",
    },
    {
      id: "chemistry",
      name: "Chemistry",
      description:
        "Solid State, Solutions, Electrochemistry, Chemical Kinetics, Coordination Compounds, Organic Chemistry",
      icon: "🧪",
      color: "bg-green-500",
      hoverColor: "hover:bg-green-600",
    },
    {
      id: "mathematics",
      name: "Mathematics",
      description:
        "Relations and Functions, Algebra, Calculus, Vectors, Three Dimensional Geometry, Linear Programming, Probability",
      icon: "📐",
      color: "bg-purple-500",
      hoverColor: "hover:bg-purple-600",
    },
    {
      id: "biology",
      name: "Biology",
      description:
        "Reproduction, Genetics and Evolution, Biology and Human Welfare, Biotechnology, Ecology",
      icon: "🧬",
      color: "bg-teal-500",
      hoverColor: "hover:bg-teal-600",
    },
    {
      id: "english",
      name: "English",
      description:
        "Reading Comprehension, Writing Skills, Grammar, Literature (Flamingo, Vistas)",
      icon: "📚",
      color: "bg-orange-500",
      hoverColor: "hover:bg-orange-600",
    },
  ],
};

const GradeSubjectSelection: React.FC<GradeSubjectSelectionProps> = ({
  grade,
  onSelectSubject,
  onBack,
}) => {
  const [selectedSubject, setSelectedSubject] = useState<string>("");

  const subjects = grade ? GRADE_SUBJECTS[grade] || [] : [];

  const handleSubjectSelect = (subjectId: string) => {
    setSelectedSubject(subjectId);
    onSelectSubject(subjectId);
  };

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
          Back to Grade Selection
        </Button>

        <div className="text-center">
          <h1 className="text-3xl font-bold text-app-blue-900 mb-2 flex items-center justify-center gap-3">
            <GraduationCap className="h-8 w-8" />
            Select Subject - Class {grade?.replace("th", "")}
          </h1>
          <p className="text-muted-foreground text-lg">
            Choose a subject to start your MCQ test for Class{" "}
            {grade?.replace("th", "")} CBSE
          </p>
        </div>
      </div>

      {/* Subject Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {subjects.map((subject) => (
          <Card
            key={subject.id}
            className={`cursor-pointer transition-all duration-300 hover:shadow-xl hover:scale-105 border-2 hover:border-opacity-50 ${
              selectedSubject === subject.id
                ? "ring-4 ring-blue-500 ring-offset-2"
                : ""
            }`}
            onClick={() => handleSubjectSelect(subject.id)}
          >
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center items-center mb-4">
                <div
                  className={`${subject.color} text-white p-4 rounded-full text-2xl`}
                >
                  {subject.icon}
                </div>
              </div>

              <CardTitle className="text-xl font-bold text-gray-900 flex items-center justify-center gap-2">
                <BookOpen className="h-5 w-5" />
                {subject.name}
              </CardTitle>

              <div className="flex justify-center mt-2">
                <Badge className="bg-blue-100 text-blue-800">
                  Class {grade?.replace("th", "")} CBSE
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground text-center leading-relaxed">
                {subject.description}
              </p>

              {/* Action Button */}
              <Button
                className={`w-full ${subject.color} ${subject.hoverColor} text-white`}
                onClick={(e) => {
                  e.stopPropagation();
                  handleSubjectSelect(subject.id);
                }}
              >
                {selectedSubject === subject.id ? (
                  <>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Selected
                  </>
                ) : (
                  <>Start {subject.name} Test</>
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Additional Info */}
      <div className="text-center mt-8 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> All MCQ questions are designed according to
          CBSE Class {grade?.replace("th", "")} curriculum and exam pattern.
        </p>
      </div>
    </div>
  );
};

export default GradeSubjectSelection;
