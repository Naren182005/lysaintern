import React, { useState, useRef, useEffect } from "react";
import * as pdfjsLib from "pdfjs-dist/build/pdf";
import { TextItem } from "pdfjs-dist/types/src/display/api";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Wand2,
  Upload,
  FileText,
  File,
  Sparkles,
  RotateCcw,
  CheckCircle,
  AlertTriangle,
  Trash2,
} from "lucide-react";
import Layout from "@/components/layout/Layout";

interface PDFFile {
  id: string;
  name: string;
  size: number;
  type: string;
  url: string;
  pages: number;
  status: "processing" | "completed" | "error";
}

const PDFMagic = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadedFiles, setUploadedFiles] = useState<PDFFile[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingProgress, setProcessingProgress] = useState(0);

  // States for extracted questions and AI teaching
  const [extractedQuestions, setExtractedQuestions] = useState<string[]>([]);
  const [aiTeachingMode, setAiTeachingMode] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<string>("");
  const [aiResponse, setAiResponse] = useState<string>("");
  const [isGeneratingAiResponse, setIsGeneratingAiResponse] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState<string>("");
  const [useGroq, setUseGroq] = useState(false);

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (file.type === "application/pdf") {
        const newFile: PDFFile = {
          id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
          name: file.name,
          size: file.size,
          type: file.type,
          url: URL.createObjectURL(file),
          pages: Math.floor(Math.random() * 20) + 1, // Simulated page count
          status: "processing",
        };

        setUploadedFiles((prev) => [...prev, newFile]);

        // Simulate processing
        setTimeout(() => {
          setUploadedFiles((prev) =>
            prev.map((f) =>
              f.id === newFile.id ? { ...f, status: "completed" as const } : f,
            ),
          );
        }, 2000);
      }
    });
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    const files = event.dataTransfer.files;

    if (files.length > 0) {
      const input = fileInputRef.current;
      if (input) {
        input.files = files;
        handleFileUpload({ target: { files } } as any);
      }
    }
  };

  // Initialize PDF.js worker
  useEffect(() => {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
  }, []);

  // Function to extract text from a PDF file with improved handling
  const extractTextFromPDF = async (url: string): Promise<string> => {
    try {
      const loadingTask = pdfjsLib.getDocument(url);
      const pdf = await loadingTask.promise;

      let fullText = "";

      // Get total number of pages
      const numPages = pdf.numPages;

      // Extract text from each page with improved formatting
      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const textItems = textContent.items as TextItem[];

        // Process text items with position information to better preserve layout
        const lastY = -1;
        let pageText = "";

        // Group text by lines based on y-coordinate
        const textItemsByLine: { [key: number]: TextItem[] } = {};

        textItems.forEach((item) => {
          // Round the y-coordinate to handle slight variations in positioning
          const yCoord = Math.round(item.transform[5]);

          if (!textItemsByLine[yCoord]) {
            textItemsByLine[yCoord] = [];
          }

          textItemsByLine[yCoord].push(item);
        });

        // Sort lines by y-coordinate (top to bottom)
        const sortedYCoords = Object.keys(textItemsByLine)
          .map(Number)
          .sort((a, b) => b - a); // Reverse sort because PDF coordinates start from bottom

        // Process each line
        sortedYCoords.forEach((yCoord) => {
          // Sort items in the line by x-coordinate (left to right)
          const lineItems = textItemsByLine[yCoord].sort(
            (a, b) => a.transform[4] - b.transform[4],
          );

          // Join items in the line with appropriate spacing
          const lineText = lineItems.map((item) => item.str).join(" ");

          // Add the line to the page text
          pageText += lineText + "\n";
        });

        // Add page number for reference
        fullText += `Page ${i}:\n${pageText}\n`;
      }

      // Post-process the extracted text
      fullText = fullText
        // Fix common PDF extraction issues
        .replace(/\s+/g, " ") // Normalize whitespace
        .replace(/\s*\n\s*/g, "\n") // Clean up line breaks
        .replace(/\n{3,}/g, "\n\n") // Reduce multiple line breaks
        .replace(/([a-z])([A-Z])/g, "$1 $2") // Add space between lowercase and uppercase letters
        .trim();

      return fullText;
    } catch (error) {
      console.error("Error extracting text from PDF:", error);
      return "";
    }
  };

  // Function to extract questions from text
  const extractQuestionsFromText = (text: string): string[] => {
    // Preprocess text to fix common PDF extraction issues
    const preprocessedText = text
      .replace(/\s+/g, " ") // Normalize whitespace
      .replace(/([a-z])([A-Z])/g, "$1 $2") // Add space between lowercase and uppercase letters
      .replace(/\s*\.\s*/g, ". ") // Normalize spacing around periods
      .replace(/\s*\?\s*/g, "? ") // Normalize spacing around question marks
      .replace(/\s*!\s*/g, "! "); // Normalize spacing around exclamation marks

    // Common question patterns with improved regex
    const patterns = [
      // Pattern for questions ending with question mark
      /([^.!?\r\n]{15,}\?)/g,
      // Pattern for numbered questions (more flexible)
      /(?:\d+\.|[A-Z]\.|\([a-z]\)|\([A-Z]\))\s+([^.!?\r\n]{15,}[.!?])/g,
      // Pattern for questions starting with what, why, how, etc.
      /\b(what|why|how|when|where|which|who|describe|explain|define|discuss|compare|analyze|evaluate|examine|illustrate|calculate|solve|prove|determine|find|identify|list|outline|state|summarize)\b[^.!?\r\n]{15,}[.!?]/gi,
      // Pattern for fill in the blank questions
      /[^.!?\r\n]{10,}_{2,}[^.!?\r\n]{10,}[.!?]/g,
      // Pattern for true/false questions
      /[^.!?\r\n]{15,}(true or false)[^.!?\r\n]{0,20}[.!?]/gi,
    ];

    const questions: string[] = [];

    // Apply each pattern and collect matches
    patterns.forEach((pattern) => {
      const matches = preprocessedText.match(pattern);
      if (matches) {
        matches.forEach((match) => {
          // Clean up the question
          const cleanedQuestion = match.trim();
          // Only add if it's not already in the list and is a reasonable length
          if (
            !questions.includes(cleanedQuestion) &&
            cleanedQuestion.length > 20 &&
            cleanedQuestion.length < 500
          ) {
            questions.push(cleanedQuestion);
          }
        });
      }
    });

    // Look for MCQ questions with options
    const mcqPattern =
      /([^.!?\r\n]{15,})[\r\n\s]+(a\)|b\)|c\)|d\)|a\.|b\.|c\.|d\.|\(a\)|\(b\)|\(c\)|\(d\)|A\)|B\)|C\)|D\)|A\.|B\.|C\.|D\.|\(A\)|\(B\)|\(C\)|\(D\))/g;
    let match;
    while ((match = mcqPattern.exec(preprocessedText)) !== null) {
      const question = match[1].trim() + "?";
      if (
        !questions.includes(question) &&
        question.length > 20 &&
        question.length < 500
      ) {
        questions.push(question);
      }
    }

    // If no questions found with patterns, try to extract sentences that might be questions
    if (questions.length === 0) {
      // Split text into sentences
      const sentences = preprocessedText
        .split(/[.!?]\s+/)
        .filter((s) => s.length > 20 && s.length < 200);

      // Take up to 5 sentences that might be questions or important statements
      for (let i = 0; i < Math.min(5, sentences.length); i++) {
        const sentence = sentences[i].trim();
        if (!questions.includes(sentence)) {
          // Add a question mark if it doesn't already have one
          questions.push(sentence.endsWith("?") ? sentence : sentence + "?");
        }
      }
    }

    // Deduplicate and clean questions
    const uniqueQuestions = Array.from(new Set(questions)).map((q) => {
      // Remove excessive whitespace and normalize punctuation
      return q
        .replace(/\s+/g, " ")
        .replace(/\s*([.,;:?!])\s*/g, "$1 ")
        .trim();
    });

    // Limit to 10 questions
    return uniqueQuestions.slice(0, 10);
  };

  // Function to identify a lesson topic from the extracted text
  const identifyLessonTopic = (text: string): string => {
    // Normalize text for better matching
    const normalizedText = text.toLowerCase();

    // Comprehensive list of educational subjects and topics with variations
    const topicCategories = [
      {
        category: "Mathematics",
        keywords: [
          "math",
          "mathematics",
          "algebra",
          "geometry",
          "calculus",
          "statistics",
          "trigonometry",
          "arithmetic",
          "number theory",
          "probability",
          "equation",
          "function",
          "theorem",
          "proof",
          "linear algebra",
          "differential",
          "integral",
          "mathematical",
          "quadratic",
          "polynomial",
        ],
      },
      {
        category: "Physics",
        keywords: [
          "physics",
          "mechanics",
          "dynamics",
          "kinematics",
          "thermodynamics",
          "electromagnetism",
          "optics",
          "quantum",
          "relativity",
          "nuclear",
          "force",
          "energy",
          "motion",
          "gravity",
          "wave",
          "particle",
          "velocity",
          "acceleration",
          "momentum",
          "newton",
        ],
      },
      {
        category: "Chemistry",
        keywords: [
          "chemistry",
          "chemical",
          "organic",
          "inorganic",
          "biochemistry",
          "molecule",
          "atom",
          "element",
          "compound",
          "reaction",
          "acid",
          "base",
          "solution",
          "periodic table",
          "bond",
          "electron",
          "proton",
          "neutron",
          "oxidation",
          "reduction",
        ],
      },
      {
        category: "Biology",
        keywords: [
          "biology",
          "biological",
          "cell",
          "organism",
          "genetics",
          "evolution",
          "ecology",
          "anatomy",
          "physiology",
          "botany",
          "zoology",
          "microbiology",
          "dna",
          "rna",
          "protein",
          "enzyme",
          "photosynthesis",
          "respiration",
          "ecosystem",
          "species",
        ],
      },
      {
        category: "Computer Science",
        keywords: [
          "computer science",
          "programming",
          "algorithm",
          "data structure",
          "software",
          "hardware",
          "database",
          "network",
          "internet",
          "web",
          "code",
          "coding",
          "java",
          "python",
          "c++",
          "javascript",
          "html",
          "css",
          "artificial intelligence",
          "machine learning",
        ],
      },
      {
        category: "History",
        keywords: [
          "history",
          "historical",
          "civilization",
          "empire",
          "war",
          "revolution",
          "ancient",
          "medieval",
          "renaissance",
          "modern",
          "world war",
          "civil war",
          "century",
          "era",
          "dynasty",
          "monarchy",
          "democracy",
          "republic",
          "president",
          "king",
        ],
      },
      {
        category: "Geography",
        keywords: [
          "geography",
          "geographical",
          "map",
          "continent",
          "country",
          "region",
          "climate",
          "landform",
          "mountain",
          "river",
          "ocean",
          "sea",
          "desert",
          "forest",
          "population",
          "settlement",
          "urban",
          "rural",
          "environment",
          "ecosystem",
        ],
      },
      {
        category: "Literature",
        keywords: [
          "literature",
          "literary",
          "novel",
          "poem",
          "poetry",
          "drama",
          "fiction",
          "non-fiction",
          "author",
          "writer",
          "character",
          "plot",
          "theme",
          "setting",
          "narrative",
          "metaphor",
          "simile",
          "symbolism",
          "genre",
          "shakespeare",
        ],
      },
      {
        category: "Language Arts",
        keywords: [
          "language",
          "grammar",
          "syntax",
          "vocabulary",
          "spelling",
          "punctuation",
          "writing",
          "reading",
          "speaking",
          "listening",
          "communication",
          "essay",
          "paragraph",
          "sentence",
          "noun",
          "verb",
          "adjective",
          "adverb",
          "pronoun",
          "preposition",
        ],
      },
      {
        category: "Economics",
        keywords: [
          "economics",
          "economic",
          "market",
          "supply",
          "demand",
          "price",
          "inflation",
          "deflation",
          "gdp",
          "recession",
          "depression",
          "fiscal",
          "monetary",
          "policy",
          "trade",
          "business",
          "finance",
          "investment",
          "stock",
          "bond",
        ],
      },
      {
        category: "Political Science",
        keywords: [
          "political science",
          "politics",
          "government",
          "democracy",
          "republic",
          "monarchy",
          "dictatorship",
          "constitution",
          "law",
          "rights",
          "election",
          "vote",
          "party",
          "parliament",
          "congress",
          "president",
          "prime minister",
          "policy",
          "diplomacy",
          "international",
        ],
      },
      {
        category: "Psychology",
        keywords: [
          "psychology",
          "psychological",
          "behavior",
          "cognition",
          "emotion",
          "perception",
          "memory",
          "learning",
          "motivation",
          "personality",
          "development",
          "mental",
          "brain",
          "neuroscience",
          "therapy",
          "disorder",
          "consciousness",
          "unconscious",
          "freud",
          "jung",
        ],
      },
      {
        category: "Sociology",
        keywords: [
          "sociology",
          "sociological",
          "society",
          "culture",
          "social",
          "group",
          "community",
          "family",
          "religion",
          "education",
          "work",
          "class",
          "race",
          "gender",
          "ethnicity",
          "inequality",
          "poverty",
          "wealth",
          "institution",
          "organization",
        ],
      },
      {
        category: "Art",
        keywords: [
          "art",
          "artistic",
          "painting",
          "sculpture",
          "drawing",
          "design",
          "architecture",
          "photography",
          "film",
          "cinema",
          "theater",
          "dance",
          "music",
          "composition",
          "performance",
          "visual",
          "aesthetic",
          "creative",
          "expression",
          "museum",
        ],
      },
      {
        category: "Physical Education",
        keywords: [
          "physical education",
          "sport",
          "exercise",
          "fitness",
          "health",
          "game",
          "team",
          "competition",
          "training",
          "skill",
          "strength",
          "endurance",
          "flexibility",
          "coordination",
          "basketball",
          "football",
          "soccer",
          "baseball",
          "tennis",
          "swimming",
        ],
      },
      {
        category: "Engineering",
        keywords: [
          "engineering",
          "engineer",
          "design",
          "build",
          "construct",
          "mechanical",
          "electrical",
          "civil",
          "chemical",
          "aerospace",
          "biomedical",
          "industrial",
          "environmental",
          "materials",
          "structure",
          "system",
          "process",
          "technology",
          "innovation",
          "development",
        ],
      },
    ];

    // Count keyword occurrences for each category
    const categoryCounts = topicCategories.map((category) => {
      const count = category.keywords.reduce((total, keyword) => {
        // Use regex to find whole word matches
        const regex = new RegExp("\\b" + keyword + "\\b", "gi");
        const matches = normalizedText.match(regex);
        return total + (matches ? matches.length : 0);
      }, 0);

      return { category: category.category, count };
    });

    // Sort by count (descending)
    categoryCounts.sort((a, b) => b.count - a.count);

    // If we have a clear winner with at least 3 matches
    if (
      categoryCounts[0].count >= 3 &&
      categoryCounts[0].count > (categoryCounts[1]?.count || 0) * 1.5
    ) {
      return categoryCounts[0].category;
    }

    // Try to extract a title from the beginning of the document
    // Look for patterns like "Chapter X: Title" or "Title" at the beginning
    const titlePatterns = [
      /chapter\s+\d+[:\s]+([^\n.]{5,50})/i, // Chapter X: Title
      /unit\s+\d+[:\s]+([^\n.]{5,50})/i, // Unit X: Title
      /section\s+\d+[:\s]+([^\n.]{5,50})/i, // Section X: Title
      /lesson\s+\d+[:\s]+([^\n.]{5,50})/i, // Lesson X: Title
      /module\s+\d+[:\s]+([^\n.]{5,50})/i, // Module X: Title
      /^([A-Z][^\n.]{5,50})/m, // Capitalized title at beginning of line
    ];

    const firstLines = text.split("\n").slice(0, 10).join("\n");

    for (const pattern of titlePatterns) {
      const match = firstLines.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }

    // If we have any category with at least 1 match
    if (categoryCounts[0].count > 0) {
      return categoryCounts[0].category;
    }

    // Last resort: extract first meaningful line
    const firstMeaningfulLine = text
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 10 && line.length < 100)[0];

    if (firstMeaningfulLine) {
      return firstMeaningfulLine.substring(0, 50).trim();
    }

    return "General Subject";
  };

  const handleProcessFiles = async () => {
    if (uploadedFiles.length === 0) return;

    setIsProcessing(true);
    setProcessingProgress(0);
    setExtractedQuestions([]);
    setSelectedLesson("");
    setAiTeachingMode(false);
    setAiResponse("");
    setCurrentQuestion("");

    try {
      // Calculate total steps for all files (extraction + processing)
      const totalSteps = uploadedFiles.length * 2;
      let completedSteps = 0;

      // Update all files to processing status
      setUploadedFiles((prev) =>
        prev.map((f) => ({ ...f, status: "processing" as const })),
      );

      // First pass: Extract text from all PDFs
      const fileContents: { id: string; text: string }[] = [];

      for (let i = 0; i < uploadedFiles.length; i++) {
        const file = uploadedFiles[i];

        try {
          // Extract text from PDF
          const extractedText = await extractTextFromPDF(file.url);

          if (extractedText && extractedText.length > 100) {
            // Ensure we have meaningful content
            fileContents.push({
              id: file.id,
              text: extractedText,
            });

            // Mark file as processing (still need to extract questions)
            setUploadedFiles((prev) =>
              prev.map((f) =>
                f.id === file.id ? { ...f, status: "processing" as const } : f,
              ),
            );
          } else {
            // Mark file as error if text extraction failed or returned too little content
            setUploadedFiles((prev) =>
              prev.map((f) =>
                f.id === file.id ? { ...f, status: "error" as const } : f,
              ),
            );
          }
        } catch (error) {
          console.error(`Error processing file ${file.name}:`, error);
          // Mark file as error
          setUploadedFiles((prev) =>
            prev.map((f) =>
              f.id === file.id ? { ...f, status: "error" as const } : f,
            ),
          );
        }

        // Update progress
        completedSteps++;
        setProcessingProgress(Math.round((completedSteps / totalSteps) * 100));
      }

      // If no files were successfully processed, exit
      if (fileContents.length === 0) {
        throw new Error("No files could be processed successfully");
      }

      // Combine all extracted text for better context
      const combinedText = fileContents.map((fc) => fc.text).join("\n\n");

      // Extract questions from the combined text
      const questions = extractQuestionsFromText(combinedText);

      // Identify a lesson topic from the combined text
      const topic = identifyLessonTopic(combinedText);

      // Update state with extracted questions and topic
      setExtractedQuestions(questions);
      setSelectedLesson(topic);
      setAiTeachingMode(true);

      // Mark all processed files as completed
      setUploadedFiles((prev) =>
        prev.map((f) => {
          const fileContent = fileContents.find((fc) => fc.id === f.id);
          return fileContent ? { ...f, status: "completed" as const } : f;
        }),
      );

      // Update final progress
      setProcessingProgress(100);
    } catch (error) {
      console.error("Error processing files:", error);
      // Mark all files as error that aren't already completed
      setUploadedFiles((prev) =>
        prev.map((f) =>
          f.status !== "completed" ? { ...f, status: "error" as const } : f,
        ),
      );
    } finally {
      setIsProcessing(false);

      // Reset progress after a delay
      setTimeout(() => {
        setProcessingProgress(0);
      }, 1000);
    }
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const removeFile = (fileId: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== fileId));
  };

  const clearAllFiles = () => {
    setUploadedFiles([]);
    setExtractedQuestions([]);
    setAiTeachingMode(false);
    setAiResponse("");
    setCurrentQuestion("");
  };

  // Function to handle question selection and generate AI response
  const handleQuestionSelect = async (question: string) => {
    setCurrentQuestion(question);
    setIsGeneratingAiResponse(true);
    setAiResponse("");

    try {
      // Prepare the prompt for the AI
      const prompt = `You are an expert teacher explaining the following concept to a student: ${question}\n\nProvide a clear, concise explanation with examples that would help a student understand this concept. Format your response in an engaging way that's easy to follow.`;

      // Determine which API to use
      const endpoint = useGroq ? "/api/groq" : "/api/openai";
      const requestBody = useGroq
        ? {
            prompt,
            max_tokens: 500,
            model: "llama3-70b-8192", // Default Groq model
          }
        : {
            prompt,
            max_tokens: 500,
          };

      console.log(
        `Using ${useGroq ? "Groq" : "OpenAI"} API endpoint: ${endpoint}`,
      );

      // Call the selected API
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        throw new Error(
          `Failed to generate AI response using ${useGroq ? "Groq" : "OpenAI"}`,
        );
      }

      const data = await response.json();
      setAiResponse(
        data.text ||
          "I apologize, but I could not generate a response for this question. Please try another question.",
      );

      // Log usage information if available
      if (data.usage) {
        console.log("API usage:", data.usage);
      }
    } catch (error) {
      console.error(
        `Error generating AI response with ${useGroq ? "Groq" : "OpenAI"}:`,
        error,
      );
      setAiResponse(
        `An error occurred while generating the AI response using ${useGroq ? "Groq" : "OpenAI"}. Please try again later.`,
      );
    } finally {
      setIsGeneratingAiResponse(false);
    }
  };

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
              <Wand2 className="h-8 w-8 text-pink-600" />
              Syllabus AI Teacher
            </h1>
            <p className="text-muted-foreground text-lg">
              Extract questions and get AI teaching from your syllabus PDFs
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <div className="space-y-6">
            {/* File Upload */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5 text-pink-500" />
                  Upload Syllabus PDF
                </CardTitle>
                <CardDescription>
                  Drag and drop your syllabus PDF or click to browse
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  className="border-2 border-dashed border-pink-300 rounded-lg p-8 text-center hover:border-pink-400 transition-colors cursor-pointer"
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="h-12 w-12 text-pink-400 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-700 mb-2">
                    Drop your syllabus PDF here or click to browse
                  </p>
                  <p className="text-sm text-gray-500">
                    Upload your course syllabus or textbook PDF (up to 10MB)
                  </p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Uploaded Files */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <File className="h-5 w-5 text-red-500" />
                    Uploaded Files ({uploadedFiles.length})
                  </div>
                  {uploadedFiles.length > 0 && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={clearAllFiles}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4 mr-1" />
                      Clear All
                    </Button>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {uploadedFiles.length === 0 ? (
                  <div className="text-center py-8">
                    <File className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500">No PDF files uploaded yet</p>
                    <p className="text-sm text-gray-400">
                      Upload files to see them here
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {uploadedFiles.map((file) => (
                      <div
                        key={file.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <File className="h-8 w-8 text-red-500" />
                          <div>
                            <p className="font-medium text-gray-900 truncate max-w-[200px]">
                              {file.name}
                            </p>
                            <p className="text-sm text-gray-500">
                              {formatFileSize(file.size)} • {file.pages} pages
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <Badge
                            className={
                              file.status === "completed"
                                ? "bg-green-100 text-green-800"
                                : file.status === "processing"
                                  ? "bg-yellow-100 text-yellow-800"
                                  : "bg-red-100 text-red-800"
                            }
                          >
                            {file.status === "completed" && (
                              <CheckCircle className="h-3 w-3 mr-1" />
                            )}
                            {file.status === "processing" && (
                              <RotateCcw className="h-3 w-3 mr-1 animate-spin" />
                            )}
                            {file.status === "error" && (
                              <AlertTriangle className="h-3 w-3 mr-1" />
                            )}
                            {file.status}
                          </Badge>

                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFile(file.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <Button
                  className="w-full mt-4 bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                  onClick={handleProcessFiles}
                  disabled={isProcessing || uploadedFiles.length === 0}
                >
                  {isProcessing ? (
                    <>
                      <RotateCcw className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="mr-2 h-4 w-4" />
                      Process Syllabus
                    </>
                  )}
                </Button>

                {isProcessing && (
                  <div className="mt-4">
                    <Progress value={processingProgress} className="h-2" />
                    <p className="text-xs text-center mt-1 text-gray-500">
                      {processingProgress}% Complete
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Results Section */}
          <div className="space-y-6">
            {/* Extracted Questions Display */}
            {extractedQuestions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-blue-500" />
                    Extracted Questions
                  </CardTitle>
                  <CardDescription>
                    Questions extracted from your syllabus PDF
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {extractedQuestions.map((question, index) => (
                      <div
                        key={index}
                        className="p-3 bg-blue-50 rounded-lg border border-blue-100"
                      >
                        <p className="text-gray-800">
                          {index + 1}. {question}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* AI Teaching Interface */}
            {aiTeachingMode && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-purple-500" />
                    AI Teaching Mode
                  </CardTitle>
                  <CardDescription className="flex justify-between items-center">
                    <span>Interactive AI teaching from your syllabus</span>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs ${!useGroq ? "font-bold text-blue-600" : "text-gray-500"}`}
                      >
                        OpenAI
                      </span>
                      <button
                        onClick={() => setUseGroq(!useGroq)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${useGroq ? "bg-green-500" : "bg-blue-500"}`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${useGroq ? "translate-x-6" : "translate-x-1"}`}
                        />
                      </button>
                      <span
                        className={`text-xs ${useGroq ? "font-bold text-green-600" : "text-gray-500"}`}
                      >
                        Groq
                      </span>
                    </div>
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="bg-gradient-to-r from-purple-100 to-pink-100 p-4 rounded-lg">
                      <h3 className="font-medium text-lg mb-2">
                        Current Lesson: {selectedLesson}
                      </h3>
                      <div className="aspect-video bg-gradient-to-r from-purple-100 to-pink-100 rounded-lg p-4 mb-4">
                        {isGeneratingAiResponse ? (
                          <div className="h-full flex items-center justify-center">
                            <div className="text-center">
                              <RotateCcw className="h-12 w-12 text-purple-400 mx-auto mb-2 animate-spin" />
                              <p className="text-gray-600">
                                Generating AI response...
                              </p>
                            </div>
                          </div>
                        ) : aiResponse ? (
                          <div className="h-full overflow-auto">
                            <h4 className="font-medium mb-2">
                              Question: {currentQuestion}
                            </h4>
                            <div className="bg-white p-3 rounded-lg shadow-sm">
                              <p className="text-gray-800 whitespace-pre-line">
                                {aiResponse}
                              </p>
                            </div>
                          </div>
                        ) : (
                          <div className="h-full flex items-center justify-center">
                            <div className="text-center">
                              <Sparkles className="h-12 w-12 text-purple-400 mx-auto mb-2" />
                              <p className="text-gray-600">
                                Select a question to start AI teaching
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="space-y-2">
                        <h4 className="font-medium">
                          Select a question to teach:
                        </h4>
                        <div className="max-h-40 overflow-y-auto space-y-2">
                          {extractedQuestions.map((question, index) => (
                            <Button
                              key={index}
                              variant={
                                currentQuestion === question
                                  ? "default"
                                  : "outline"
                              }
                              className="w-full justify-start text-left text-sm h-auto py-2"
                              onClick={() => handleQuestionSelect(question)}
                            >
                              <span className="truncate">
                                {index + 1}. {question}
                              </span>
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Instructions when no content */}
            {!extractedQuestions.length && !aiTeachingMode && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Wand2 className="h-5 w-5 text-purple-500" />
                    How It Works
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <h3 className="font-medium text-lg mb-2 flex items-center gap-2">
                        <FileText className="h-5 w-5 text-blue-500" />
                        Question Extraction
                      </h3>
                      <p className="text-gray-600 mb-2">
                        Upload your syllabus PDF and our AI will automatically
                        extract all questions for easy review and study.
                      </p>
                    </div>

                    <div className="p-4 bg-gray-50 rounded-lg">
                      <h3 className="font-medium text-lg mb-2 flex items-center gap-2">
                        <Sparkles className="h-5 w-5 text-purple-500" />
                        AI Teaching
                      </h3>
                      <p className="text-gray-600 mb-2">
                        Our AI teacher will convert your syllabus into
                        interactive lessons, explaining concepts just like a
                        real teacher.
                      </p>
                    </div>

                    <div className="text-center mt-6">
                      <p className="text-gray-500">
                        Upload a syllabus PDF to get started
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PDFMagic;
