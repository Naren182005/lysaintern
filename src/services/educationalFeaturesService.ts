/**
 * Educational Features Service
 * This service provides unique educational features to make the application special
 * Includes study recommendations, learning analytics, and educational insights
 */

import { generateOpenAIAnswer } from "./openaiService";
import {
  validateCBSEQuestion,
  CBSEValidationResult,
} from "./cbseValidationService";

export interface StudyRecommendation {
  id: string;
  title: string;
  description: string;
  priority: "high" | "medium" | "low";
  category: "concept" | "practice" | "revision" | "exam-prep";
  estimatedTime: number; // in minutes
  resources: StudyResource[];
  prerequisites: string[];
  learningOutcomes: string[];
}

export interface StudyResource {
  type: "video" | "article" | "practice" | "notes" | "simulation";
  title: string;
  url?: string;
  description: string;
  duration?: number; // in minutes
  difficulty: "beginner" | "intermediate" | "advanced";
}

export interface LearningAnalytics {
  studentId: string;
  subject: string;
  overallPerformance: number; // 0-100
  strengths: string[];
  weaknesses: string[];
  improvementAreas: string[];
  studyTime: number; // total minutes
  questionsAttempted: number;
  accuracy: number; // 0-100
  consistencyScore: number; // 0-100
  progressTrend: "improving" | "stable" | "declining";
  recommendations: StudyRecommendation[];
  nextMilestone: string;
  estimatedExamReadiness: number; // 0-100
}

export interface ConceptExplanation {
  concept: string;
  subject: string;
  chapter: string;
  simpleExplanation: string;
  detailedExplanation: string;
  realWorldApplications: string[];
  commonMisconceptions: string[];
  keyFormulas: string[];
  practiceQuestions: string[];
  relatedConcepts: string[];
  visualAids: string[];
  mnemonics: string[];
}

export interface ExamStrategy {
  subject: string;
  examType: "board" | "competitive" | "unit-test";
  timeManagement: {
    totalTime: number;
    sectionWiseTime: { [section: string]: number };
    bufferTime: number;
  };
  questionPriority: {
    high: string[];
    medium: string[];
    low: string[];
  };
  strategies: string[];
  commonMistakes: string[];
  lastMinuteTips: string[];
  confidenceBuilders: string[];
}

export interface PersonalizedFeedback {
  studentName: string;
  subject: string;
  currentLevel: string;
  strengths: string[];
  areasForImprovement: string[];
  specificSuggestions: string[];
  motivationalMessage: string;
  nextSteps: string[];
  parentGuidance: string[];
  teacherRecommendations: string[];
}

/**
 * Generates personalized study recommendations based on performance
 */
export async function generateStudyRecommendations(
  subject: string,
  weakAreas: string[],
  currentLevel: string,
  timeAvailable: number,
): Promise<StudyRecommendation[]> {
  try {
    const prompt = `Generate personalized study recommendations for a ${currentLevel} student in ${subject}.

Weak areas identified: ${weakAreas.join(", ")}
Time available per day: ${timeAvailable} minutes

Provide 5 specific recommendations with:
1. Title and description
2. Priority level (high/medium/low)
3. Category (concept/practice/revision/exam-prep)
4. Estimated time needed
5. Learning outcomes
6. Prerequisites

Format as JSON array of recommendations.`;

    const response = await generateOpenAIAnswer(
      prompt,
      "gpt-3.5-turbo",
      "You are an expert educational consultant. Provide personalized study recommendations based on student needs.",
    );

    try {
      const recommendations = JSON.parse(response);
      return recommendations.map((rec: any, index: number) => ({
        id: `rec-${Date.now()}-${index}`,
        title: rec.title || `Study Recommendation ${index + 1}`,
        description: rec.description || "Focus on understanding core concepts",
        priority: rec.priority || "medium",
        category: rec.category || "concept",
        estimatedTime: rec.estimatedTime || 30,
        resources: generateStudyResources(rec.title, subject),
        prerequisites: rec.prerequisites || [],
        learningOutcomes: rec.learningOutcomes || [],
      }));
    } catch (parseError) {
      console.error("Failed to parse recommendations:", parseError);
      return getDefaultRecommendations(subject, weakAreas);
    }
  } catch (error) {
    console.error("Error generating study recommendations:", error);
    return getDefaultRecommendations(subject, weakAreas);
  }
}

/**
 * Analyzes learning patterns and provides insights
 */
export async function analyzeLearningPatterns(studentData: {
  evaluations: any[];
  studyTime: number;
  subject: string;
}): Promise<LearningAnalytics> {
  try {
    const { evaluations, studyTime, subject } = studentData;

    // Calculate basic metrics
    const totalQuestions = evaluations.length;
    const correctAnswers = evaluations.filter(
      (e) => e.marksAwarded > e.totalMarks * 0.7,
    ).length;
    const accuracy =
      totalQuestions > 0 ? (correctAnswers / totalQuestions) * 100 : 0;

    // Analyze performance trends
    const recentEvaluations = evaluations.slice(-10);
    const recentAccuracy =
      recentEvaluations.length > 0
        ? (recentEvaluations.filter((e) => e.marksAwarded > e.totalMarks * 0.7)
            .length /
            recentEvaluations.length) *
          100
        : 0;

    const progressTrend =
      recentAccuracy > accuracy + 5
        ? "improving"
        : recentAccuracy < accuracy - 5
          ? "declining"
          : "stable";

    // Identify strengths and weaknesses using AI
    const performanceAnalysis = await analyzePerformancePatterns(
      evaluations,
      subject,
    );

    // Generate recommendations
    const recommendations = await generateStudyRecommendations(
      subject,
      performanceAnalysis.weaknesses,
      "Class 12",
      60,
    );

    return {
      studentId: "current-student",
      subject,
      overallPerformance: accuracy,
      strengths: performanceAnalysis.strengths,
      weaknesses: performanceAnalysis.weaknesses,
      improvementAreas: performanceAnalysis.improvementAreas,
      studyTime,
      questionsAttempted: totalQuestions,
      accuracy,
      consistencyScore: calculateConsistencyScore(evaluations),
      progressTrend,
      recommendations,
      nextMilestone: determineNextMilestone(accuracy, subject),
      estimatedExamReadiness: calculateExamReadiness(
        accuracy,
        studyTime,
        totalQuestions,
      ),
    };
  } catch (error) {
    console.error("Error analyzing learning patterns:", error);
    return getDefaultAnalytics(studentData.subject);
  }
}

/**
 * Provides detailed concept explanations with multiple learning approaches
 */
export async function explainConcept(
  concept: string,
  subject: string,
  level: string = "intermediate",
): Promise<ConceptExplanation> {
  try {
    const prompt = `Provide a comprehensive explanation of "${concept}" in ${subject} for ${level} level students.

Include:
1. Simple explanation (2-3 sentences)
2. Detailed explanation with examples
3. Real-world applications
4. Common misconceptions
5. Key formulas (if applicable)
6. Related concepts
7. Memory techniques/mnemonics

Format as JSON with all fields.`;

    const response = await generateOpenAIAnswer(
      prompt,
      "gpt-3.5-turbo",
      "You are an expert educator. Explain concepts clearly with multiple learning approaches.",
    );

    try {
      const explanation = JSON.parse(response);
      return {
        concept,
        subject,
        chapter: explanation.chapter || "General",
        simpleExplanation:
          explanation.simpleExplanation ||
          `${concept} is an important concept in ${subject}.`,
        detailedExplanation:
          explanation.detailedExplanation ||
          "Detailed explanation not available.",
        realWorldApplications: explanation.realWorldApplications || [],
        commonMisconceptions: explanation.commonMisconceptions || [],
        keyFormulas: explanation.keyFormulas || [],
        practiceQuestions: explanation.practiceQuestions || [],
        relatedConcepts: explanation.relatedConcepts || [],
        visualAids: explanation.visualAids || [],
        mnemonics: explanation.mnemonics || [],
      };
    } catch (parseError) {
      console.error("Failed to parse concept explanation:", parseError);
      return getDefaultConceptExplanation(concept, subject);
    }
  } catch (error) {
    console.error("Error explaining concept:", error);
    return getDefaultConceptExplanation(concept, subject);
  }
}

/**
 * Generates exam strategies based on subject and exam type
 */
export async function generateExamStrategy(
  subject: string,
  examType: "board" | "competitive" | "unit-test",
  duration: number,
): Promise<ExamStrategy> {
  try {
    const prompt = `Create an exam strategy for ${subject} ${examType} exam (${duration} minutes).

Include:
1. Time management plan
2. Question priority (high/medium/low)
3. Specific strategies
4. Common mistakes to avoid
5. Last-minute tips
6. Confidence building techniques

Format as JSON with all sections.`;

    const response = await generateOpenAIAnswer(
      prompt,
      "gpt-3.5-turbo",
      "You are an expert exam strategist. Provide practical and effective exam strategies.",
    );

    try {
      const strategy = JSON.parse(response);
      return {
        subject,
        examType,
        timeManagement: strategy.timeManagement || {
          totalTime: duration,
          sectionWiseTime: {
            "Section A": duration * 0.3,
            "Section B": duration * 0.7,
          },
          bufferTime: duration * 0.1,
        },
        questionPriority: strategy.questionPriority || {
          high: ["Easy questions", "Familiar topics"],
          medium: ["Moderate difficulty", "Partial knowledge"],
          low: ["Difficult questions", "Unfamiliar topics"],
        },
        strategies: strategy.strategies || [
          "Read all questions first",
          "Start with easy questions",
        ],
        commonMistakes: strategy.commonMistakes || [
          "Not reading questions carefully",
          "Poor time management",
        ],
        lastMinuteTips: strategy.lastMinuteTips || [
          "Review key formulas",
          "Stay calm and focused",
        ],
        confidenceBuilders: strategy.confidenceBuilders || [
          "Practice deep breathing",
          "Positive self-talk",
        ],
      };
    } catch (parseError) {
      console.error("Failed to parse exam strategy:", parseError);
      return getDefaultExamStrategy(subject, examType, duration);
    }
  } catch (error) {
    console.error("Error generating exam strategy:", error);
    return getDefaultExamStrategy(subject, examType, duration);
  }
}

/**
 * Provides personalized feedback based on performance
 */
export async function generatePersonalizedFeedback(
  studentName: string,
  subject: string,
  recentPerformance: any[],
): Promise<PersonalizedFeedback> {
  try {
    const averageScore =
      recentPerformance.reduce(
        (sum, p) => sum + p.marksAwarded / p.totalMarks,
        0,
      ) / recentPerformance.length;
    const performanceLevel =
      averageScore > 0.8
        ? "Excellent"
        : averageScore > 0.6
          ? "Good"
          : "Needs Improvement";

    const prompt = `Generate personalized feedback for ${studentName} in ${subject}.

Recent performance: ${performanceLevel} (${(averageScore * 100).toFixed(1)}% average)
Number of evaluations: ${recentPerformance.length}

Provide:
1. Specific strengths identified
2. Areas for improvement
3. Actionable suggestions
4. Motivational message
5. Next steps for learning
6. Guidance for parents
7. Recommendations for teachers

Format as JSON with all fields.`;

    const response = await generateOpenAIAnswer(
      prompt,
      "gpt-3.5-turbo",
      "You are a supportive educational counselor. Provide encouraging and constructive feedback.",
    );

    try {
      const feedback = JSON.parse(response);
      return {
        studentName,
        subject,
        currentLevel: performanceLevel,
        strengths: feedback.strengths || ["Shows dedication to learning"],
        areasForImprovement: feedback.areasForImprovement || [
          "Continue practicing regularly",
        ],
        specificSuggestions: feedback.specificSuggestions || [
          "Focus on weak areas",
        ],
        motivationalMessage:
          feedback.motivationalMessage || "Keep up the great work!",
        nextSteps: feedback.nextSteps || ["Continue regular practice"],
        parentGuidance: feedback.parentGuidance || [
          "Encourage regular study habits",
        ],
        teacherRecommendations: feedback.teacherRecommendations || [
          "Provide additional practice materials",
        ],
      };
    } catch (parseError) {
      console.error("Failed to parse feedback:", parseError);
      return getDefaultFeedback(studentName, subject, performanceLevel);
    }
  } catch (error) {
    console.error("Error generating feedback:", error);
    return getDefaultFeedback(studentName, subject, "Good");
  }
}

/**
 * Validates and enhances questions with educational insights
 */
export async function enhanceQuestionWithEducationalInsights(
  questionText: string,
): Promise<{
  validation: CBSEValidationResult;
  conceptExplanation?: ConceptExplanation;
  studyTips: string[];
  relatedQuestions: string[];
  commonErrors: string[];
}> {
  try {
    // Validate the question
    const validation = await validateCBSEQuestion(questionText);

    // Get concept explanation if valid
    let conceptExplanation: ConceptExplanation | undefined;
    if (validation.isValid && validation.topic) {
      conceptExplanation = await explainConcept(
        validation.topic,
        validation.subject || "General",
      );
    }

    // Generate study tips
    const studyTips = await generateStudyTips(questionText, validation.subject);

    // Generate related questions
    const relatedQuestions = await generateRelatedQuestions(
      questionText,
      validation.subject,
    );

    // Identify common errors
    const commonErrors = await identifyCommonErrors(
      questionText,
      validation.questionType,
    );

    return {
      validation,
      conceptExplanation,
      studyTips,
      relatedQuestions,
      commonErrors,
    };
  } catch (error) {
    console.error("Error enhancing question:", error);
    const validation = await validateCBSEQuestion(questionText);
    return {
      validation,
      studyTips: ["Practice regularly", "Understand concepts thoroughly"],
      relatedQuestions: [],
      commonErrors: ["Calculation mistakes", "Misreading questions"],
    };
  }
}

// Helper functions

function generateStudyResources(
  topic: string,
  subject: string,
): StudyResource[] {
  return [
    {
      type: "video",
      title: `${topic} - Video Explanation`,
      description: `Comprehensive video explanation of ${topic}`,
      duration: 15,
      difficulty: "intermediate",
    },
    {
      type: "practice",
      title: `${topic} - Practice Questions`,
      description: `Practice questions on ${topic}`,
      difficulty: "intermediate",
    },
    {
      type: "notes",
      title: `${topic} - Study Notes`,
      description: `Detailed notes on ${topic}`,
      difficulty: "beginner",
    },
  ];
}

function getDefaultRecommendations(
  subject: string,
  weakAreas: string[],
): StudyRecommendation[] {
  return [
    {
      id: "default-1",
      title: `Focus on ${weakAreas[0] || "Core Concepts"}`,
      description: `Strengthen understanding of ${weakAreas[0] || "fundamental concepts"} in ${subject}`,
      priority: "high",
      category: "concept",
      estimatedTime: 45,
      resources: generateStudyResources(
        weakAreas[0] || "Core Concepts",
        subject,
      ),
      prerequisites: [],
      learningOutcomes: [
        "Better conceptual understanding",
        "Improved problem-solving skills",
      ],
    },
  ];
}

async function analyzePerformancePatterns(
  evaluations: any[],
  subject: string,
): Promise<{
  strengths: string[];
  weaknesses: string[];
  improvementAreas: string[];
}> {
  // Simple analysis based on scores
  const highScoring = evaluations.filter(
    (e) => e.marksAwarded / e.totalMarks > 0.8,
  );
  const lowScoring = evaluations.filter(
    (e) => e.marksAwarded / e.totalMarks < 0.5,
  );

  return {
    strengths:
      highScoring.length > 0
        ? ["Good performance in recent evaluations"]
        : ["Shows consistent effort"],
    weaknesses:
      lowScoring.length > 0 ? ["Needs improvement in some areas"] : [],
    improvementAreas: [
      "Regular practice",
      "Concept clarity",
      "Time management",
    ],
  };
}

function calculateConsistencyScore(evaluations: any[]): number {
  if (evaluations.length < 2) return 50;

  const scores = evaluations.map((e) => e.marksAwarded / e.totalMarks);
  const mean = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  const variance =
    scores.reduce((sum, score) => sum + Math.pow(score - mean, 2), 0) /
    scores.length;
  const standardDeviation = Math.sqrt(variance);

  // Lower standard deviation = higher consistency
  return Math.max(0, Math.min(100, 100 - standardDeviation * 100));
}

function determineNextMilestone(accuracy: number, subject: string): string {
  if (accuracy < 50) return `Achieve 50% accuracy in ${subject}`;
  if (accuracy < 70) return `Achieve 70% accuracy in ${subject}`;
  if (accuracy < 85) return `Achieve 85% accuracy in ${subject}`;
  return `Maintain excellence in ${subject}`;
}

function calculateExamReadiness(
  accuracy: number,
  studyTime: number,
  questionsAttempted: number,
): number {
  const accuracyScore = accuracy;
  const practiceScore = Math.min(100, (questionsAttempted / 50) * 100);
  const timeScore = Math.min(100, (studyTime / 1800) * 100); // 30 hours = 100%

  return accuracyScore * 0.5 + practiceScore * 0.3 + timeScore * 0.2;
}

function getDefaultAnalytics(subject: string): LearningAnalytics {
  return {
    studentId: "current-student",
    subject,
    overallPerformance: 60,
    strengths: ["Shows dedication to learning"],
    weaknesses: ["Needs more practice"],
    improvementAreas: ["Regular study schedule", "Concept clarity"],
    studyTime: 0,
    questionsAttempted: 0,
    accuracy: 60,
    consistencyScore: 50,
    progressTrend: "stable",
    recommendations: [],
    nextMilestone: `Improve performance in ${subject}`,
    estimatedExamReadiness: 40,
  };
}

function getDefaultConceptExplanation(
  concept: string,
  subject: string,
): ConceptExplanation {
  return {
    concept,
    subject,
    chapter: "General",
    simpleExplanation: `${concept} is an important concept in ${subject} that requires understanding and practice.`,
    detailedExplanation: `${concept} involves multiple aspects that are fundamental to understanding ${subject}. Regular practice and conceptual clarity are essential.`,
    realWorldApplications: ["Used in various practical applications"],
    commonMisconceptions: ["Students often confuse basic principles"],
    keyFormulas: [],
    practiceQuestions: [],
    relatedConcepts: [],
    visualAids: [],
    mnemonics: [],
  };
}

function getDefaultExamStrategy(
  subject: string,
  examType: string,
  duration: number,
): ExamStrategy {
  return {
    subject,
    examType: examType as "board" | "competitive" | "unit-test",
    timeManagement: {
      totalTime: duration,
      sectionWiseTime: {
        "Section A": duration * 0.4,
        "Section B": duration * 0.6,
      },
      bufferTime: duration * 0.1,
    },
    questionPriority: {
      high: ["Easy questions", "Familiar topics"],
      medium: ["Moderate difficulty questions"],
      low: ["Difficult questions", "Time-consuming problems"],
    },
    strategies: [
      "Read all questions first",
      "Start with easy questions",
      "Manage time effectively",
    ],
    commonMistakes: [
      "Not reading questions carefully",
      "Poor time management",
      "Leaving questions blank",
    ],
    lastMinuteTips: [
      "Review key formulas",
      "Stay calm",
      "Check answers if time permits",
    ],
    confidenceBuilders: [
      "Practice deep breathing",
      "Positive self-talk",
      "Focus on what you know",
    ],
  };
}

function getDefaultFeedback(
  studentName: string,
  subject: string,
  level: string,
): PersonalizedFeedback {
  return {
    studentName,
    subject,
    currentLevel: level,
    strengths: ["Shows dedication to learning", "Consistent effort"],
    areasForImprovement: ["Regular practice", "Concept clarity"],
    specificSuggestions: [
      "Create a study schedule",
      "Practice more questions",
      "Seek help when needed",
    ],
    motivationalMessage: `Keep up the great work, ${studentName}! Every step forward is progress.`,
    nextSteps: [
      "Continue regular practice",
      "Focus on weak areas",
      "Track progress",
    ],
    parentGuidance: [
      "Encourage regular study habits",
      "Provide a quiet study environment",
      "Celebrate small victories",
    ],
    teacherRecommendations: [
      "Provide additional practice materials",
      "Give constructive feedback",
      "Monitor progress regularly",
    ],
  };
}

async function generateStudyTips(
  questionText: string,
  subject?: string,
): Promise<string[]> {
  try {
    const prompt = `Generate 3-5 specific study tips for mastering questions like: "${questionText}"

Subject: ${subject || "General"}

Provide practical, actionable tips that help students understand and solve similar questions.`;

    const response = await generateOpenAIAnswer(
      prompt,
      "gpt-3.5-turbo",
      "You are an expert study coach. Provide practical study tips.",
    );

    return response
      .split("\n")
      .filter((tip) => tip.trim().length > 0)
      .slice(0, 5);
  } catch (error) {
    return [
      "Practice regularly",
      "Understand the concept thoroughly",
      "Work through examples step by step",
    ];
  }
}

async function generateRelatedQuestions(
  questionText: string,
  subject?: string,
): Promise<string[]> {
  try {
    const prompt = `Generate 3 related questions similar to: "${questionText}"

Subject: ${subject || "General"}

Make them slightly different but testing the same concept.`;

    const response = await generateOpenAIAnswer(
      prompt,
      "gpt-3.5-turbo",
      "You are an expert question generator. Create related practice questions.",
    );

    return response
      .split("\n")
      .filter((q) => q.trim().length > 0)
      .slice(0, 3);
  } catch (error) {
    return [];
  }
}

async function identifyCommonErrors(
  questionText: string,
  questionType: string,
): Promise<string[]> {
  const commonErrorsByType = {
    mcq: [
      "Not reading all options",
      "Rushing through questions",
      "Second-guessing correct answers",
    ],
    short: ["Incomplete answers", "Missing key points", "Poor handwriting"],
    long: ["Lack of structure", "Missing diagrams", "Insufficient explanation"],
    numerical: ["Calculation errors", "Wrong formula usage", "Unit mistakes"],
    "case-study": [
      "Not reading the passage carefully",
      "Missing context",
      "Incomplete analysis",
    ],
  };

  return (
    commonErrorsByType[questionType as keyof typeof commonErrorsByType] || [
      "Careless mistakes",
      "Time management issues",
    ]
  );
}
