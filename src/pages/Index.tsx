
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import ScanCamera from '@/components/camera/ScanCamera';
import QuestionPaperScanner from '@/components/evaluation/QuestionPaperScanner';
import ManualAnswerEntry from '@/components/evaluation/ManualAnswerEntry';
import EvaluationForm from '@/components/evaluation/EvaluationForm';
import ResultsDisplay from '@/components/evaluation/ResultsDisplay';
import EvaluationDemo from '@/components/evaluation/EvaluationDemo';
import HandwritingAnalysis from '@/components/analysis/HandwritingAnalysis';
import HandwritingStatistics from '@/components/analysis/HandwritingStatistics';
import OnlineOfflineToggle from '@/components/navigation/OnlineOfflineToggle';
import MainNavigation from '@/components/navigation/MainNavigation';
import { AppStep, EvaluationResult, HandwritingAnalysisResult } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ScanText, FileText, CheckCircle, PenTool, AlertTriangle, Send, RefreshCw, LogIn, BookOpen, Target, Trophy, Star, Play, ArrowRight, Sparkles, Award, Flame, GraduationCap, Zap, Users, TrendingUp, Clock, Calendar, Brain, BarChart3, Video, Download, FileText as FileTextIcon, Monitor, Smartphone } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { analyzeHandwriting } from '@/utils/evaluationService';
import { handleAsyncError } from '@/utils/errorHandling';
import { toast } from '@/components/ui/accessible-toast';
import ErrorBoundary from '@/components/layout/ErrorBoundary';
import { useUser } from '@/contexts/UserContext';
import { useOnlineMode } from '@/contexts/OnlineModeContext';
import { gsap, useGSAP } from '@/utils/gsapAnimations';
import AnimatedCard from '@/components/animations/AnimatedCard';
import AnimatedButton from '@/components/animations/AnimatedButton';
import AnimatedPage from '@/components/animations/AnimatedPage';
import { ScrollReveal, FloatingElements, ParticleBackground, MorphingBorder } from '@/components/effects';

const Index = () => {
  const navigate = useNavigate();
  const { isAuthenticated, addEvaluation } = useUser();
  const { isOnlineMode, toggleOnlineMode } = useOnlineMode();

  const [currentStep, setCurrentStep] = useState<AppStep>('scanQuestion');
  const [questionText, setQuestionText] = useState('');
  const [questionImageUrl, setQuestionImageUrl] = useState('');
  const [modelAnswer, setModelAnswer] = useState('');
  const [answerText, setAnswerText] = useState('');
  const [answerImageUrl, setAnswerImageUrl] = useState('');
  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult | null>(null);
  const [handwritingResult, setHandwritingResult] = useState<HandwritingAnalysisResult | null>(null);
  const [isAnalyzingHandwriting, setIsAnalyzingHandwriting] = useState(false);
  const [totalMarks, setTotalMarks] = useState(10);
  const [studentName, setStudentName] = useState('');

  // Track which steps have been completed
  const [stepsCompleted, setStepsCompleted] = useState({
    scanQuestion: false,
    manualAnswer: false,
    scanAnswer: false,
    evaluate: false,
    handwritingStats: false,
    results: false
  });

  const handleQuestionCapture = (
    text: string,
    imageUrl: string,
    generatedModelAnswer: string,
    questions?: any[],
    modelAnswers?: string[],
    generateAIAnswers?: boolean
  ) => {
    setQuestionText(text);
    setQuestionImageUrl(imageUrl);
    setModelAnswer(generatedModelAnswer);

    // We're not automatically calculating total marks anymore
    // The user will manually set the total marks in the evaluation form
    console.log(`Using manually set total marks for ${questions ? questions.length : 0} questions`);

    setStepsCompleted(prev => ({ ...prev, scanQuestion: true }));

    // If generateAIAnswers is true and we have a model answer, skip the manual answer step
    if (generateAIAnswers && generatedModelAnswer && generatedModelAnswer.trim() !== '') {
      setStepsCompleted(prev => ({ ...prev, manualAnswer: true }));
      setCurrentStep('scanAnswer');
      toast.success("AI-generated answers ready", {
        description: "Proceeding to scan answer sheet"
      });
    } else {
      // Otherwise, go to manual answer step
      setCurrentStep('manualAnswer');
      if (!generateAIAnswers) {
        toast.info("Manual answer entry required", {
          description: "AI Generate was turned off"
        });
      }
    }
  };

  const handleManualAnswerComplete = (manualModelAnswer: string) => {
    console.log("Manual answer complete, received model answer:", manualModelAnswer);
    setModelAnswer(manualModelAnswer);
    setStepsCompleted(prev => ({ ...prev, manualAnswer: true }));
    // Now proceed to scanning the answer sheet
    setCurrentStep('scanAnswer');
    toast.info("Ready to scan student answer", {
      description: "Please scan the student's handwritten answer sheet"
    });
  };

  const handleAnswerCapture = async (text: string, imageUrl: string) => {
    console.log("Answer capture complete, received text:", text);
    console.log("Answer image URL:", imageUrl);
    setAnswerText(text);
    setAnswerImageUrl(imageUrl);
    setStepsCompleted(prev => ({ ...prev, scanAnswer: true }));

    // Start handwriting analysis
    setIsAnalyzingHandwriting(true);
    toast.loading("Analyzing handwriting...");

    const [result, error] = await handleAsyncError(
      analyzeHandwriting(imageUrl),
      (err) => {
        console.error("Error analyzing handwriting:", err);
        toast.error("Handwriting analysis failed", {
          description: "We'll continue with the evaluation, but handwriting statistics may be limited."
        });
      }
    );

    toast.dismiss(); // Dismiss the loading toast

    if (result) {
      setHandwritingResult(result);
      toast.success("Handwriting analysis complete");
    }

    setIsAnalyzingHandwriting(false);
    setCurrentStep('evaluate');
  };

  const handleEvaluationComplete = (result: EvaluationResult, marks: number) => {
    // Remove handwriting feedback from evaluation result
    if (result.handwritingFeedback) {
      delete result.handwritingFeedback;
    }

    console.log("Evaluation complete with result:", result);

    // Validate the result
    if (!result || !result.marksAwarded || !result.performanceLabel || !result.feedbackSummary) {
      console.error("Invalid evaluation result received:", result);
      toast.error("Invalid evaluation result", {
        description: "The evaluation result is missing required properties. Please try again."
      });
      return;
    }

    // Ensure any lingering toasts are dismissed
    toast.dismiss();

    // Store the evaluation result and total marks
    setEvaluationResult(result);
    setTotalMarks(marks);

    // Log the stored values to verify they're set correctly
    console.log("Stored evaluation result:", result);
    console.log("Stored total marks:", marks);

    // Update step completion status
    setStepsCompleted(prev => ({ ...prev, evaluate: true }));

    // Proceed to the next step
    setCurrentStep('handwritingStats');
  };

  const handleContinueToResults = () => {
    // Ensure any lingering toasts are dismissed
    // First immediate dismiss
    toast.dismiss();

    // Use a small delay to ensure any pending toasts are also dismissed
    setTimeout(() => {
      toast.dismiss();
      console.log("All toasts dismissed before showing results");
    }, 100);

    setStepsCompleted(prev => ({ ...prev, handwritingStats: true }));
    setCurrentStep('results');
  };

  // Function to handle step changes from the navigation
  const handleStepChange = (step: AppStep) => {
    setCurrentStep(step);
  };

  // Function to handle online/offline mode toggle
  const handleModeToggle = () => {
    toggleOnlineMode();
  };

  const resetApp = () => {
    setQuestionText('');
    setQuestionImageUrl('');
    setModelAnswer('');
    setAnswerText('');
    setAnswerImageUrl('');
    setEvaluationResult(null);
    setHandwritingResult(null);
    setStepsCompleted({
      scanQuestion: false,
      manualAnswer: false,
      scanAnswer: false,
      evaluate: false,
      handwritingStats: false,
      results: false
    });
    setCurrentStep('scanQuestion');
  };

  // We no longer need the renderStepIndicator function as we're using the StepNavigation component

  // Check authentication on mount
  useEffect(() => {
    if (!isAuthenticated && currentStep !== 'scanQuestion') {
      toast.error('Please sign in to continue', {
        description: 'You need to be signed in to evaluate answers'
      });
      navigate('/login');
    }
  }, [isAuthenticated, currentStep, navigate]);

  // Save evaluation to history when complete
  useEffect(() => {
    if (evaluationResult && currentStep === 'results' && studentName && answerImageUrl) {
      addEvaluation({
        studentName,
        questionText,
        marksAwarded: evaluationResult.marksAwarded,
        totalMarks,
        imageUrl: answerImageUrl
      });
    }
  }, [evaluationResult, currentStep, addEvaluation, studentName, questionText, totalMarks, answerImageUrl]);



  const renderStepContent = () => {
    // If not authenticated and not on the first step, show login prompt
    if (!isAuthenticated && currentStep !== 'scanQuestion') {
      return (
        <div className="text-center py-12 bg-slate-50 rounded-lg border border-slate-200">
          <LogIn className="h-12 w-12 text-app-blue-300 mx-auto mb-4" />
          <h2 className="text-lg font-medium text-app-blue-900 mb-2">Sign in Required</h2>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Please sign in to continue with the evaluation process. Your evaluations will be saved to your account.
          </p>
          <Button
            onClick={() => navigate('/login')}
            className="bg-app-blue-500 hover:bg-app-blue-600"
          >
            <LogIn className="mr-2 h-4 w-4" />
            Sign In
          </Button>
        </div>
      );
    }

    switch (currentStep) {
      case 'scanQuestion':
        return (
          <div className="grid grid-cols-1 gap-8">
            <div className="md:col-span-2">
              <QuestionPaperScanner onCapture={handleQuestionCapture} />
            </div>
            <Card className="col-span-1 md:col-span-2 border-app-blue-100 shadow-md">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-app-blue-800 mb-4 flex items-center">
                  <FileText size={20} className="mr-2 text-app-blue-600" />
                  How it works
                </h2>
                <ol className="list-decimal list-inside space-y-3 text-muted-foreground">
                  <li className="pl-2">Scan the question paper using your device camera</li>
                  <li className="pl-2">Review, scan, upload, or edit the model answer</li>
                  <li className="pl-2">Next, scan the student's handwritten answer sheet</li>
                  <li className="pl-2">Our AI will analyze the handwriting and evaluate the answer</li>
                  <li className="pl-2">Review the detailed feedback and grading results</li>
                </ol>
              </CardContent>
            </Card>
          </div>
        );

      case 'manualAnswer':
        return (
          <div className="grid grid-cols-1 gap-8">
            <div className="md:col-span-2">
              <ManualAnswerEntry
                questionText={questionText}
                questionImageUrl={questionImageUrl}
                onComplete={handleManualAnswerComplete}
              />
            </div>
            <Card className="col-span-1 md:col-span-2 border-app-blue-100 shadow-md">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-app-blue-800 mb-4 flex items-center">
                  <FileText size={20} className="mr-2 text-app-blue-600" />
                  Model Answer
                </h2>
                <p className="text-muted-foreground mb-4">
                  Review the AI-generated model answer, scan or upload a model answer image, or enter your own. This will be used to evaluate the student's answer.
                </p>
                <div className="flex items-center p-3 bg-amber-50 border border-amber-200 rounded-md">
                  <AlertTriangle className="h-5 w-5 text-amber-500 mr-2 flex-shrink-0" />
                  <p className="text-sm text-amber-800">
                    For best results, ensure the model answer contains all the key points expected in a correct answer.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'scanAnswer':
        return (
          <div className="grid grid-cols-1 gap-4">
            <div className="md:col-span-2">
              <ScanCamera onCapture={handleAnswerCapture} />
            </div>
            <Card className="col-span-1 md:col-span-2 border-app-teal-100 shadow-md">
              <CardContent className="p-6">
                <h2 className="text-lg font-semibold text-app-blue-800 mb-4 flex items-center">
                  <ScanText size={20} className="mr-2 text-app-teal-600" />
                  Scanning Answer Sheet
                </h2>
                <p className="text-muted-foreground mb-4">
                  Position the student's handwritten answer sheet within the frame and capture a clear image.
                  Our AI will analyze both the content and the handwriting quality.
                </p>
                <div className="flex items-center p-3 bg-amber-50 border border-amber-200 rounded-md">
                  <AlertTriangle className="h-5 w-5 text-amber-500 mr-2 flex-shrink-0" />
                  <p className="text-sm text-amber-800">
                    For best results, ensure good lighting and that the entire answer sheet is visible.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 'evaluate':
        return (
          <div className="grid grid-cols-1 gap-4">
            <EvaluationForm
              studentAnswerText={answerText}
              imageUrl={answerImageUrl}
              questionText={questionText}
              questionImageUrl={questionImageUrl}
              modelAnswer={modelAnswer}
              onEvaluationComplete={handleEvaluationComplete}
            />
          </div>
        );

      case 'handwritingStats':
        return (
          <div className="grid grid-cols-1 gap-8">
            {handwritingResult && answerImageUrl && (
              <HandwritingStatistics
                imageUrl={answerImageUrl}
                handwritingResult={handwritingResult}
                evaluationResult={evaluationResult}
                totalMarks={totalMarks}
                onContinue={handleContinueToResults}
              />
            )}
          </div>
        );

      case 'results':
        // Ensure all toasts are dismissed when rendering the results page
        toast.dismiss();

        // Log the current state of evaluationResult
        console.log("Current evaluationResult in results step:", evaluationResult);
        console.log("Current totalMarks in results step:", totalMarks);

        // Create a safe copy of the evaluation result to avoid any reference issues
        const safeEvaluationResult = evaluationResult ? { ...evaluationResult } : null;

        if (!safeEvaluationResult) {
          console.error("No evaluation result available for results step");
          return (
            <div className="grid grid-cols-1 gap-8">
              <Card className="border-red-200 shadow-lg">
                <CardContent className="p-6">
                  <div className="text-center py-8">
                    <h3 className="text-xl font-semibold text-red-600 mb-4">Error: No Evaluation Results</h3>
                    <p className="text-muted-foreground mb-6">
                      There was a problem with the evaluation process. Please try again.
                    </p>
                    <Button onClick={resetApp} className="bg-app-blue-500 hover:bg-app-blue-600">
                      Start New Evaluation
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          );
        }

        // Validate the evaluation result and provide default values if needed
        if (safeEvaluationResult.marksAwarded === undefined) {
          console.warn("marksAwarded is undefined, setting default value");
          safeEvaluationResult.marksAwarded = 0;
        }

        if (!safeEvaluationResult.performanceLabel) {
          console.warn("performanceLabel is missing, setting default value");
          safeEvaluationResult.performanceLabel = 'Poor';
        }

        if (!safeEvaluationResult.feedbackSummary || !Array.isArray(safeEvaluationResult.feedbackSummary)) {
          console.warn("feedbackSummary is missing or not an array, setting default value");
          safeEvaluationResult.feedbackSummary = ["No feedback available"];
        }

        // Ensure other required properties exist
        if (!safeEvaluationResult.keyPointsCovered) {
          safeEvaluationResult.keyPointsCovered = [];
        }

        if (!safeEvaluationResult.keyPointsMissing) {
          safeEvaluationResult.keyPointsMissing = [];
        }

        if (!safeEvaluationResult.evaluationReason) {
          safeEvaluationResult.evaluationReason = "Evaluation completed";
        }

        // Toast dismissal is now handled by the useEffect at the component level

        return (
          <div className="grid grid-cols-1 gap-8">
            <div className="md:col-span-2">
              <ResultsDisplay
                result={safeEvaluationResult}
                totalMarks={totalMarks || 10} // Provide a default value for totalMarks
                onReset={resetApp}
                onBack={() => setCurrentStep('handwritingStats')}
                studentName={studentName}
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <AnimatedPage animationType="fade" enableScrollAnimations={true}>
      <Layout>
        <ParticleBackground />
        <div className="max-w-7xl mx-auto">
          <ParticleBackground>
            {/* Hero Section */}
            <ScrollReveal>
              <div className="text-center space-y-6 py-12">
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-600 rounded-full blur-lg opacity-30 animate-pulse"></div>
                  <GraduationCap className="relative w-20 h-20 text-blue-600" />
                </div>
              </div>

              <h1 className="text-5xl md:text-7xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-teal-600 bg-clip-text text-transparent">
                GradeScan AI
              </h1>
              
              <p className="text-xl md:text-2xl text-gray-600 max-w-4xl mx-auto">
                Complete AI-Powered Learning Platform for CBSE 10th & 12th Students
              </p>

              <div className="flex flex-wrap justify-center gap-4 mt-8">
                <AnimatedButton 
                  onClick={() => navigate('/')}
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-4 text-lg"
                  animation="bounce"
                >
                  <Sparkles className="w-5 h-5 mr-2" />
                  Start Evaluating
                  <ArrowRight className="w-5 h-5 ml-2" />
                </AnimatedButton>

                <AnimatedButton 
                  onClick={() => navigate('/mcq-test')}
                  variant="outline"
                  className="border-2 border-blue-500 text-blue-600 hover:bg-blue-50 px-8 py-4 text-lg"
                  animation="scale"
                >
                  <Target className="w-5 h-5 mr-2" />
                  Take Practice Test
                </AnimatedButton>
              </div>
            </div>
            </ScrollReveal>
          </ParticleBackground>

          {/* CBSE Class Selection */}
          <ScrollReveal>
            <div className="py-12">
              <h2 className="text-3xl font-bold text-center mb-8">Choose Your Class</h2>
              <div className="grid md:grid-cols-2 gap-8">
                <AnimatedCard 
                  className="group cursor-pointer transform transition-all duration-300 hover:scale-105"
                  onClick={() => navigate('/cbse-10th')}
                  hoverEffect="scale"
                >
                  <CardContent className="p-8 text-center">
                    <div className="w-16 h-16 bg-gradient-to-r from-green-400 to-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                      10
                    </div>
                    <h3 className="text-2xl font-bold mb-2">CBSE Class 10th</h3>
                    <p className="text-gray-600 mb-4">Complete preparation for board exams with AI-powered learning</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      <Badge variant="secondary">Mathematics</Badge>
                      <Badge variant="secondary">Science</Badge>
                      <Badge variant="secondary">Social Studies</Badge>
                      <Badge variant="secondary">English</Badge>
                    </div>
                  </CardContent>
                </AnimatedCard>

                <AnimatedCard 
                  className="group cursor-pointer transform transition-all duration-300 hover:scale-105"
                  onClick={() => navigate('/cbse-12th')}
                  hoverEffect="scale"
                >
                  <CardContent className="p-8 text-center">
                    <div className="w-16 h-16 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                      12
                    </div>
                    <h3 className="text-2xl font-bold mb-2">CBSE Class 12th</h3>
                    <p className="text-gray-600 mb-4">Advanced preparation for competitive exams and boards</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                      <Badge variant="secondary">Physics</Badge>
                      <Badge variant="secondary">Chemistry</Badge>
                      <Badge variant="secondary">Mathematics</Badge>
                      <Badge variant="secondary">Biology</Badge>
                    </div>
                  </CardContent>
                </AnimatedCard>
              </div>
            </div>
          </ScrollReveal>

          {/* Main Features Grid */}
          <ScrollReveal>
            <div className="py-12">
              <h2 className="text-3xl font-bold text-center mb-8">Powerful Learning Features</h2>
              <div className="grid md:grid-cols-3 gap-6">
                <AnimatedCard hoverEffect="lift">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-400 to-blue-600 rounded-full flex items-center justify-center text-white mx-auto mb-4">
                      <ScanText className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">AI Answer Evaluation</h3>
                    <p className="text-gray-600">Scan and evaluate handwritten answers with instant AI feedback</p>
                  </CardContent>
                </AnimatedCard>

                <AnimatedCard hoverEffect="lift">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-gradient-to-r from-green-400 to-green-600 rounded-full flex items-center justify-center text-white mx-auto mb-4">
                      <Target className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Online MCQ Tests</h3>
                    <p className="text-gray-600">Practice with adaptive MCQ tests for all subjects</p>
                  </CardContent>
                </AnimatedCard>

                <AnimatedCard hoverEffect="lift">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-gradient-to-r from-purple-400 to-purple-600 rounded-full flex items-center justify-center text-white mx-auto mb-4">
                      <Video className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Video Lessons</h3>
                    <p className="text-gray-600">Interactive video lessons with concept explanations</p>
                  </CardContent>
                </AnimatedCard>

                <AnimatedCard hoverEffect="lift">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-gradient-to-r from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white mx-auto mb-4">
                      <Calendar className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Study Planner</h3>
                    <p className="text-gray-600">Personalized study schedules with exam countdown</p>
                  </CardContent>
                </AnimatedCard>

                <AnimatedCard hoverEffect="lift">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-gradient-to-r from-red-400 to-red-600 rounded-full flex items-center justify-center text-white mx-auto mb-4">
                      <BarChart3 className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">Performance Analytics</h3>
                    <p className="text-gray-600">Track progress with detailed analytics and insights</p>
                  </CardContent>
                </AnimatedCard>

                <AnimatedCard hoverEffect="lift">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 bg-gradient-to-r from-teal-400 to-teal-600 rounded-full flex items-center justify-center text-white mx-auto mb-4">
                      <Brain className="w-6 h-6" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">NEET/JEE Prep</h3>
                    <p className="text-gray-600">Specialized preparation for medical and engineering exams</p>
                  </CardContent>
                </AnimatedCard>
              </div>
            </div>
          </ScrollReveal>

          {/* Quick Navigation */}
          <ScrollReveal>
            <div className="py-12">
              <h2 className="text-3xl font-bold text-center mb-8">Quick Access</h2>
              <div className="grid md:grid-cols-4 gap-4">
                <AnimatedButton 
                  onClick={() => navigate('/dashboard')}
                  className="p-4 h-auto flex flex-col items-center"
                  animation="float"
                >
                  <Trophy className="w-8 h-8 mb-2" />
                  <span>Dashboard</span>
                </AnimatedButton>

                <AnimatedButton 
                  onClick={() => navigate('/lessons')}
                  className="p-4 h-auto flex flex-col items-center"
                  animation="float"
                >
                  <BookOpen className="w-8 h-8 mb-2" />
                  <span>Lessons</span>
                </AnimatedButton>

                <AnimatedButton 
                  onClick={() => navigate('/mcq-test')}
                  className="p-4 h-auto flex flex-col items-center"
                  animation="float"
                >
                  <Target className="w-8 h-8 mb-2" />
                  <span>Practice Test</span>
                </AnimatedButton>

                <AnimatedButton 
                  onClick={() => navigate('/neet-jee')}
                  className="p-4 h-auto flex flex-col items-center"
                  animation="float"
                >
                  <Brain className="w-8 h-8 mb-2" />
                  <span>NEET/JEE</span>
                </AnimatedButton>
              </div>
            </div>
          </ScrollReveal>

          {/* Original Evaluation Section */}
          <ScrollReveal>
            <div className="py-12 border-t">
              <h2 className="text-3xl font-bold text-center mb-8">AI Answer Evaluation</h2>
              <MainNavigation
                currentStep={currentStep}
                onStepChange={handleStepChange}
              />
              <div className="transition-all duration-300 animate-fade-in">
                {renderStepContent()}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </Layout>
    </AnimatedPage>
  );
};

// Wrap the component with ErrorBoundary
const IndexWithErrorBoundary = () => (
  <ErrorBoundary
    fallback={
      <Layout>
        <div className="max-w-4xl mx-auto text-center py-12">
          <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-6" />
          <h1 className="text-2xl md:text-3xl font-bold text-app-blue-900 mb-4">
            Something went wrong
          </h1>
          <p className="text-muted-foreground mb-8 max-w-lg mx-auto">
            We encountered an unexpected error. Please try refreshing the page.
          </p>
          <Button
            onClick={() => window.location.reload()}
            className="bg-app-blue-500 hover:bg-app-blue-600 flex items-center mx-auto"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Reload Application
          </Button>
        </div>
      </Layout>
    }
  >
    <Index />
  </ErrorBoundary>
);

export default IndexWithErrorBoundary;
