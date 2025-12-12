
import React, { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import History from "./pages/History";
import MCQTest from "./pages/MCQTest";
import StudentDashboard from "./pages/StudentDashboard";
import LessonsPage from "./pages/LessonsPage";
import NeetJee from "./pages/NeetJee";
import OnlineLearner from "./pages/OnlineLearner";
import PDFMagic from "./pages/PDFMagic";
import FullTest from "./pages/FullTest";
import TestPlannerPage from "./pages/TestPlannerPage";
import AnswerEvaluator from "./pages/AnswerEvaluator";
import NotFound from "./pages/NotFound";
import ErrorBoundary from "@/components/layout/ErrorBoundary";
import { UserProvider } from "@/contexts/UserContext";
import { OnlineModeProvider } from "@/contexts/OnlineModeContext";
import { initializeAccessibility } from "@/utils/accessibility";
import { GlobalAnimationProvider } from "@/components/animations/GlobalAnimationProvider";
// Remove App.css import to avoid style conflicts
// import './App.css';

const queryClient = new QueryClient();

const App = () => {
  // Initialize accessibility features
  useEffect(() => {
    initializeAccessibility();
  }, []);

  return (
    <GlobalAnimationProvider>
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <BrowserRouter future={{
            v7_startTransition: true,
            v7_relativeSplatPath: true
          }}>
            <UserProvider>
              <OnlineModeProvider>
                <TooltipProvider>
                <Routes>
                  <Route path="/" element={
                    <ErrorBoundary>
                      <Index />
                    </ErrorBoundary>
                  } />
                  <Route path="/login" element={
                    <ErrorBoundary>
                      <Login />
                    </ErrorBoundary>
                  } />
                  <Route path="/history" element={
                    <ErrorBoundary>
                      <History />
                    </ErrorBoundary>
                  } />
                  <Route path="/mcq-test" element={
                    <ErrorBoundary>
                      <MCQTest />
                    </ErrorBoundary>
                  } />
                  <Route path="/dashboard" element={
                    <ErrorBoundary>
                      <StudentDashboard />
                    </ErrorBoundary>
                  } />
                  <Route path="/lessons" element={
                    <ErrorBoundary>
                      <LessonsPage />
                    </ErrorBoundary>
                  } />
                  <Route path="/neet-jee" element={
                    <ErrorBoundary>
                      <NeetJee />
                    </ErrorBoundary>
                  } />
                  <Route path="/online-learner" element={
                    <ErrorBoundary>
                      <OnlineLearner />
                    </ErrorBoundary>
                  } />
                  <Route path="/pdf-magic" element={
                    <ErrorBoundary>
                      <PDFMagic />
                    </ErrorBoundary>
                  } />
                  <Route path="/full-test" element={
                    <ErrorBoundary>
                      <FullTest />
                    </ErrorBoundary>
                  } />
                  <Route path="/test-planner" element={
                    <ErrorBoundary>
                      <TestPlannerPage />
                    </ErrorBoundary>
                  } />
                  <Route path="/answer-evaluator" element={
                    <ErrorBoundary>
                      <AnswerEvaluator />
                    </ErrorBoundary>
                  } />
                  {/* CBSE Class Specific Routes */}
                  <Route path="/cbse-10th" element={
                    <ErrorBoundary>
                      <LessonsPage />
                    </ErrorBoundary>
                  } />
                  <Route path="/cbse-12th" element={
                    <ErrorBoundary>
                      <LessonsPage />
                    </ErrorBoundary>
                  } />
                  {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
                <Toaster />
                <Sonner />
              </TooltipProvider>
              </OnlineModeProvider>
            </UserProvider>
          </BrowserRouter>
        </QueryClientProvider>
      </ErrorBoundary>
    </GlobalAnimationProvider>
  );
};

export default App;



