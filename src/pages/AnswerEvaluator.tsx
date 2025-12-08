import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Layout from "@/components/layout/Layout";
import { ArrowLeft, CheckCircle, Camera, Zap, Award } from "lucide-react";
import { toast } from "@/components/ui/accessible-toast";
import CameraAnswerEvaluator from "@/components/evaluation/CameraAnswerEvaluator";

const AnswerEvaluator: React.FC = () => {
  const navigate = useNavigate();
  const [showCameraEvaluator, setShowCameraEvaluator] = useState(false);

  return (
    <Layout>
      <div className="container mx-auto py-8 px-4">
        {/* Header */}
        <div className="mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/")}
            className="mb-4 text-muted-foreground hover:text-app-blue-900"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>

          <div className="text-center">
            <h1 className="text-3xl font-bold text-app-blue-900 mb-2 flex items-center justify-center gap-3">
              <CheckCircle className="h-8 w-8" />
              Answer Evaluator
            </h1>
            <p className="text-muted-foreground text-lg mb-4">
              AI-powered answer evaluation with detailed feedback and
              suggestions
            </p>

            {/* Camera Evaluator Button */}
            <div className="flex justify-center gap-4">
              <Button
                onClick={() => setShowCameraEvaluator(true)}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white px-6 py-3"
                size="lg"
              >
                <Camera className="mr-2 h-5 w-5" />
                Real-time Camera Evaluation
              </Button>

              <Button
                variant="outline"
                className="border-purple-200 text-purple-700 hover:bg-purple-50 px-6 py-3"
                size="lg"
                onClick={() => {
                  toast.success("Camera Evaluation Tips", {
                    description:
                      "1. Ensure good lighting 2. Hold camera steady 3. Keep answer clearly visible 4. Enter model answer first",
                  });
                }}
              >
                <Zap className="mr-2 h-5 w-5" />
                Quick Tips
              </Button>
            </div>
          </div>
        </div>

        {/* Features Showcase */}
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-blue-50">
              <CardContent className="p-4 text-center">
                <Camera className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                <h3 className="font-semibold text-purple-900 mb-1">
                  Real-time Scanning
                </h3>
                <p className="text-sm text-purple-700">
                  Point camera at answers for instant OCR text extraction
                </p>
              </CardContent>
            </Card>

            <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-teal-50">
              <CardContent className="p-4 text-center">
                <Zap className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <h3 className="font-semibold text-blue-900 mb-1">
                  AI Evaluation
                </h3>
                <p className="text-sm text-blue-700">
                  Advanced AI compares with model answers instantly
                </p>
              </CardContent>
            </Card>

            <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
              <CardContent className="p-4 text-center">
                <Award className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <h3 className="font-semibold text-green-900 mb-1">
                  AR Overlay
                </h3>
                <p className="text-sm text-green-700">
                  See marks and grades overlaid on camera feed
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Camera Answer Evaluator Modal */}
        {showCameraEvaluator && (
          <CameraAnswerEvaluator
            onClose={() => setShowCameraEvaluator(false)}
          />
        )}
      </div>
    </Layout>
  );
};

export default AnswerEvaluator;
