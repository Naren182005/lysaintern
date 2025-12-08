import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import {
  Camera,
  CameraOff,
  Scan,
  CheckCircle,
  AlertTriangle,
  Target,
  Zap,
  Eye,
  Award,
  RefreshCw,
  Settings,
  BookOpen,
} from "lucide-react";
import { toast } from "@/components/ui/accessible-toast";
import { evaluateAnswer } from "@/utils/evaluationService";
import { extractTextFromImage } from "@/utils/ocrService";

interface CameraEvaluationResult {
  extractedText: string;
  marksAwarded: number;
  totalMarks: number;
  percentage: number;
  confidence: number;
  keyPointsCovered: string[];
  keyPointsMissing: string[];
  evaluationReason: string;
  grade: string;
}

interface CameraAnswerEvaluatorProps {
  onClose: () => void;
}

const CameraAnswerEvaluator: React.FC<CameraAnswerEvaluatorProps> = ({
  onClose,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isStreaming, setIsStreaming] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState("");
  const [evaluationResult, setEvaluationResult] =
    useState<CameraEvaluationResult | null>(null);

  // Configuration
  const [modelAnswer, setModelAnswer] = useState("");
  const [totalMarks, setTotalMarks] = useState(10);
  const [questionText, setQuestionText] = useState("");
  const [autoEvaluate, setAutoEvaluate] = useState(true);

  // Start camera stream
  const startCamera = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "environment", // Use back camera on mobile
        },
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsStreaming(true);

        toast.success("Camera started successfully", {
          description: "Point camera at student answer to scan",
        });
      }
    } catch (error) {
      console.error("Error starting camera:", error);
      toast.error("Failed to start camera", {
        description: "Please check camera permissions",
      });
    }
  }, []);

  // Stop camera stream
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsStreaming(false);
    setCapturedImage(null);
    setExtractedText("");
    setEvaluationResult(null);
  }, []);

  // Capture image from video stream
  const captureImage = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");

    if (!context) return;

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw current video frame to canvas
    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Convert to base64 image
    const imageDataUrl = canvas.toDataURL("image/jpeg", 0.8);
    setCapturedImage(imageDataUrl);

    // Process the captured image
    await processImage(imageDataUrl);
  }, []);

  // Process captured image with OCR and evaluation
  const processImage = useCallback(
    async (imageDataUrl: string) => {
      if (!modelAnswer.trim()) {
        toast.error("Please enter model answer first", {
          description: "Model answer is required for evaluation",
        });
        return;
      }

      setIsProcessing(true);

      try {
        toast.loading("Extracting text from image...", {
          description: "AI is reading the handwritten answer",
        });

        // Extract text using OCR
        const extractedText = await extractTextFromImage(imageDataUrl);
        setExtractedText(extractedText);

        if (!extractedText.trim()) {
          toast.dismiss();
          toast.error("No text detected", {
            description: "Please ensure the answer is clearly visible",
          });
          return;
        }

        toast.dismiss();
        toast.loading("Evaluating answer...", {
          description: "AI is comparing with model answer",
        });

        // Evaluate the extracted answer
        const result = await evaluateAnswer(
          questionText || "Answer evaluation",
          totalMarks,
          modelAnswer,
          extractedText,
        );

        const percentage = (result.marksAwarded / totalMarks) * 100;
        const grade = getGrade(percentage);
        const confidence = calculateConfidence(extractedText, modelAnswer);

        const evaluationResult: CameraEvaluationResult = {
          extractedText,
          marksAwarded: result.marksAwarded,
          totalMarks,
          percentage,
          confidence,
          keyPointsCovered: result.keyPointsCovered,
          keyPointsMissing: result.keyPointsMissing,
          evaluationReason: result.evaluationReason,
          grade,
        };

        setEvaluationResult(evaluationResult);

        toast.dismiss();
        toast.success("Answer evaluated successfully!", {
          description: `Score: ${result.marksAwarded}/${totalMarks} (${percentage.toFixed(1)}%)`,
        });
      } catch (error) {
        console.error("Error processing image:", error);
        toast.dismiss();
        toast.error("Failed to process image", {
          description: "Please try again with better lighting",
        });
      } finally {
        setIsProcessing(false);
      }
    },
    [modelAnswer, totalMarks, questionText],
  );

  // Calculate confidence score based on text quality and length
  const calculateConfidence = (
    extractedText: string,
    modelAnswer: string,
  ): number => {
    const textLength = extractedText.trim().length;
    const modelLength = modelAnswer.trim().length;

    if (textLength === 0) return 0;

    // Base confidence on text length relative to model answer
    const lengthRatio = Math.min(textLength / modelLength, 1);

    // Check for common OCR issues
    const hasNumbers = /\d/.test(extractedText);
    const hasProperWords =
      extractedText.split(" ").filter((word) => word.length > 2).length > 2;

    let confidence = lengthRatio * 70;
    if (hasNumbers) confidence += 10;
    if (hasProperWords) confidence += 20;

    return Math.min(Math.round(confidence), 95); // Cap at 95%
  };

  const getGrade = (percentage: number): string => {
    if (percentage >= 95) return "A+";
    if (percentage >= 90) return "A";
    if (percentage >= 85) return "B+";
    if (percentage >= 80) return "B";
    if (percentage >= 75) return "C+";
    if (percentage >= 70) return "C";
    if (percentage >= 60) return "D";
    return "F";
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                <Camera className="h-6 w-6 text-purple-600" />
                Real-time Answer Evaluator
              </h2>
              <p className="text-gray-600">
                Point camera at student answer for instant evaluation
              </p>
            </div>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Camera Section */}
            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Eye className="h-5 w-5 text-blue-500" />
                    Camera Feed
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="relative bg-gray-900 rounded-lg overflow-hidden aspect-video">
                    {isStreaming ? (
                      <>
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          muted
                          className="w-full h-full object-cover"
                        />

                        {/* AR Overlay for evaluation result */}
                        {evaluationResult && (
                          <div className="absolute top-4 left-4 right-4">
                            <div className="bg-black bg-opacity-80 text-white p-4 rounded-lg">
                              <div className="flex items-center justify-between mb-2">
                                <Badge
                                  className={`${
                                    evaluationResult.grade === "A+" ||
                                    evaluationResult.grade === "A"
                                      ? "bg-green-500"
                                      : evaluationResult.grade === "B+" ||
                                          evaluationResult.grade === "B"
                                        ? "bg-blue-500"
                                        : evaluationResult.grade === "C+" ||
                                            evaluationResult.grade === "C"
                                          ? "bg-yellow-500"
                                          : "bg-red-500"
                                  } text-white text-lg px-3 py-1`}
                                >
                                  Grade {evaluationResult.grade}
                                </Badge>
                                <div className="text-2xl font-bold">
                                  {evaluationResult.marksAwarded}/
                                  {evaluationResult.totalMarks}
                                </div>
                              </div>
                              <Progress
                                value={evaluationResult.percentage}
                                className="h-2 mb-2"
                              />
                              <div className="text-sm opacity-90">
                                Confidence: {evaluationResult.confidence}% |{" "}
                                {evaluationResult.percentage.toFixed(1)}%
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Scanning overlay */}
                        <div className="absolute inset-0 border-4 border-purple-500 border-dashed opacity-50 pointer-events-none">
                          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                            <Target className="h-12 w-12 text-purple-500 animate-pulse" />
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <div className="text-center text-gray-400">
                          <Camera className="h-16 w-16 mx-auto mb-4" />
                          <p>Camera not started</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Camera Controls */}
                  <div className="flex gap-2 mt-4">
                    {!isStreaming ? (
                      <Button
                        onClick={startCamera}
                        className="bg-green-600 hover:bg-green-700 flex-1"
                      >
                        <Camera className="mr-2 h-4 w-4" />
                        Start Camera
                      </Button>
                    ) : (
                      <>
                        <Button
                          onClick={captureImage}
                          disabled={isProcessing}
                          className="bg-purple-600 hover:bg-purple-700 flex-1"
                        >
                          {isProcessing ? (
                            <>
                              <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                              Processing...
                            </>
                          ) : (
                            <>
                              <Scan className="mr-2 h-4 w-4" />
                              Scan Answer
                            </>
                          )}
                        </Button>
                        <Button onClick={stopCamera} variant="outline">
                          <CameraOff className="mr-2 h-4 w-4" />
                          Stop
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Configuration */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5 text-gray-500" />
                    Configuration
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Question (Optional)
                    </label>
                    <Input
                      placeholder="Enter question text..."
                      value={questionText}
                      onChange={(e) => setQuestionText(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Total Marks
                    </label>
                    <Input
                      type="number"
                      value={totalMarks}
                      onChange={(e) =>
                        setTotalMarks(parseInt(e.target.value) || 10)
                      }
                      className="w-32"
                      min="1"
                      max="100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Model Answer *
                    </label>
                    <Textarea
                      placeholder="Enter the ideal/model answer..."
                      value={modelAnswer}
                      onChange={(e) => setModelAnswer(e.target.value)}
                      className="min-h-[100px]"
                    />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Results Section */}
            <div className="space-y-4">
              {/* Extracted Text */}
              {extractedText && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-blue-500" />
                      Extracted Text
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">
                        {extractedText}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Evaluation Results */}
              {evaluationResult && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Award className="h-5 w-5 text-purple-600" />
                      Evaluation Results
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Score Display */}
                    <div className="text-center p-4 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg">
                      <div className="text-4xl font-bold text-purple-600 mb-2">
                        {evaluationResult.marksAwarded}/
                        {evaluationResult.totalMarks}
                      </div>
                      <div className="text-xl text-gray-600 mb-2">
                        {evaluationResult.percentage.toFixed(1)}% | Grade{" "}
                        {evaluationResult.grade}
                      </div>
                      <Progress
                        value={evaluationResult.percentage}
                        className="h-3"
                      />
                      <div className="text-sm text-gray-500 mt-2">
                        Confidence: {evaluationResult.confidence}%
                      </div>
                    </div>

                    {/* Key Points Analysis */}
                    {evaluationResult.keyPointsCovered.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-green-700 mb-2 flex items-center gap-2">
                          <CheckCircle className="h-4 w-4" />
                          Points Covered
                        </h4>
                        <ul className="space-y-1">
                          {evaluationResult.keyPointsCovered.map(
                            (point, index) => (
                              <li
                                key={index}
                                className="text-sm text-green-600 flex items-start gap-2"
                              >
                                <span className="text-green-500 mt-1">•</span>
                                {point}
                              </li>
                            ),
                          )}
                        </ul>
                      </div>
                    )}

                    {evaluationResult.keyPointsMissing.length > 0 && (
                      <div>
                        <h4 className="font-semibold text-red-700 mb-2 flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4" />
                          Points Missing
                        </h4>
                        <ul className="space-y-1">
                          {evaluationResult.keyPointsMissing.map(
                            (point, index) => (
                              <li
                                key={index}
                                className="text-sm text-red-600 flex items-start gap-2"
                              >
                                <span className="text-red-500 mt-1">•</span>
                                {point}
                              </li>
                            ),
                          )}
                        </ul>
                      </div>
                    )}

                    {/* Evaluation Reason */}
                    <div>
                      <h4 className="font-semibold text-blue-700 mb-2">
                        Evaluation Reasoning
                      </h4>
                      <p className="text-sm text-gray-700 leading-relaxed">
                        {evaluationResult.evaluationReason}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Instructions */}
              {!evaluationResult && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="h-5 w-5 text-yellow-500" />
                      Quick Start Guide
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ol className="space-y-2 text-sm text-gray-600">
                      <li className="flex items-start gap-2">
                        <span className="bg-purple-100 text-purple-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                          1
                        </span>
                        Enter the model answer in the configuration section
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="bg-purple-100 text-purple-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                          2
                        </span>
                        Start the camera and point it at the student's answer
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="bg-purple-100 text-purple-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                          3
                        </span>
                        Click "Scan Answer" to capture and evaluate
                      </li>
                      <li className="flex items-start gap-2">
                        <span className="bg-purple-100 text-purple-600 rounded-full w-5 h-5 flex items-center justify-center text-xs font-bold">
                          4
                        </span>
                        View instant results with AR overlay on camera
                      </li>
                    </ol>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Hidden canvas for image capture */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default CameraAnswerEvaluator;
