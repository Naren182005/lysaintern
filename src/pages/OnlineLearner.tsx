import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import GradeSelection, { Grade } from "@/components/forms/GradeSelection";
import GradeSubjectSelection from "@/components/forms/GradeSubjectSelection";
import LessonSelection from "@/components/learning/LessonSelection";
import VideoPlayer from "@/components/learning/VideoPlayer";
import { useUser } from "@/contexts/UserContext";
import { useOnlineMode } from "@/contexts/OnlineModeContext";

// Define the steps of the online learner flow
type LearnerStep = "grade" | "subject" | "lessons" | "video" | "offline";

interface SelectedLesson {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  duration: string;
  difficulty: "easy" | "medium" | "hard";
}

const OnlineLearnerPage: React.FC = () => {
  // Initialize user context for future authentication features
  useUser();
  const { isOnlineMode } = useOnlineMode();
  const navigate = useNavigate();

  // State management
  const [currentStep, setCurrentStep] = useState<LearnerStep>("grade");
  const [selectedGrade, setSelectedGrade] = useState<Grade | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [selectedLesson, setSelectedLesson] = useState<SelectedLesson | null>(
    null,
  );

  // Handle grade selection
  const handleSelectGrade = (grade: Grade) => {
    setSelectedGrade(grade);
    setCurrentStep("subject");
  };

  // Handle subject selection
  const handleSelectSubject = (subjectId: string) => {
    setSelectedSubject(subjectId);
    setCurrentStep("lessons");
  };

  // Handle lesson selection
  const handleSelectLesson = (lesson: SelectedLesson) => {
    setSelectedLesson(lesson);
    setCurrentStep("video");
  };

  // Handle go back to lessons
  const handleBackToLessons = () => {
    setSelectedLesson(null);
    setCurrentStep("lessons");
  };

  // Handle go to home
  const handleGoHome = () => {
    navigate("/");
  };

  // Render the appropriate component based on the current step
  const renderContent = () => {
    if (!isOnlineMode) {
      return (
        <div className="flex flex-col items-center justify-center p-8">
          <div className="bg-white border border-app-blue-100 rounded-md p-6 shadow-sm max-w-md text-center">
            <h3 className="text-lg font-medium text-app-blue-900 mb-4">
              Online Mode Required
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              Online Learner requires internet connection. Please switch to
              online mode to access video lessons.
            </p>
            <Button
              onClick={() => navigate("/")}
              className="bg-app-teal-500 hover:bg-app-teal-600"
            >
              Go Back to Home
            </Button>
          </div>
        </div>
      );
    }

    switch (currentStep) {
      case "grade":
        return (
          <GradeSelection
            onSelectGrade={handleSelectGrade}
            onBack={handleGoHome}
            title="Select Your Grade for Online Learning"
            description="Choose your grade to get video lessons tailored for your level"
          />
        );
      case "subject":
        return (
          <GradeSubjectSelection
            grade={selectedGrade}
            onSelectSubject={handleSelectSubject}
            onBack={() => setCurrentStep("grade")}
          />
        );
      case "lessons":
        return (
          <LessonSelection
            subject={selectedSubject}
            grade={selectedGrade}
            onSelectLesson={handleSelectLesson}
            onBack={() => setCurrentStep("subject")}
          />
        );
      case "video":
        return selectedLesson ? (
          <VideoPlayer
            lesson={selectedLesson}
            subject={selectedSubject}
            grade={selectedGrade}
            onBack={handleBackToLessons}
            onHome={handleGoHome}
          />
        ) : null;
      default:
        return (
          <div className="flex flex-col items-center justify-center p-8">
            <div className="bg-white border border-app-blue-100 rounded-md p-6 shadow-sm max-w-md text-center">
              <h3 className="text-lg font-medium text-app-blue-900 mb-4">
                Welcome to Online Learner
              </h3>
              <p className="text-sm text-muted-foreground mb-6">
                Select a domain to start your learning journey with curated
                video lessons.
              </p>
              <Button
                onClick={() => setCurrentStep("domain")}
                className="bg-app-teal-500 hover:bg-app-teal-600"
              >
                Start Learning
              </Button>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-app-blue-50/30 py-12">
      <div className="container mx-auto px-4">
        <div className="mb-6 flex justify-between items-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleGoHome}
            className="text-muted-foreground hover:text-app-blue-900"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </div>

        <h1 className="text-2xl font-bold text-app-blue-900 mb-8 text-center">
          Online Learner Platform
        </h1>

        {renderContent()}
      </div>
    </div>
  );
};

export default OnlineLearnerPage;
