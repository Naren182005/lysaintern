import Papa from "papaparse";
import * as XLSX from "xlsx";

// Define the structure of a physics question from the Excel file
export interface PhysicsQuestion {
  question_id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_answer: string; // A, B, C, or D
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  subtopic: string;
  marks: number;
}

// Define the MCQ question format used by the UI
export interface MCQQuestion {
  id: string;
  question: string;
  options: {
    id: string;
    text: string;
  }[];
  difficulty: "easy" | "medium" | "hard";
  correctAnswer?: string;
  topic?: string;
  subtopic?: string;
  marks?: number;
}

// Cache for loaded questions
let questionsCache: PhysicsQuestion[] | null = null;
let cacheTimestamp: number = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Load physics questions from the Excel file
 * The file path is: E:\placement\grade-scan-scribe-ai-main\phy.xlsx
 */
export async function loadPhysicsQuestions(): Promise<PhysicsQuestion[]> {
  // Check cache first
  if (questionsCache && Date.now() - cacheTimestamp < CACHE_DURATION) {
    console.log("Using cached physics questions");
    return questionsCache;
  }

  console.log("Loading physics questions...");

  // First, try to load from CSV fallback (more reliable for testing)
  try {
    console.log("Attempting to load from sample CSV file...");
    const csvResponse = await fetch("/physics_sample.csv");

    if (csvResponse.ok) {
      const csvText = await csvResponse.text();
      console.log("CSV file loaded successfully, parsing...");

      return new Promise((resolve, reject) => {
        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            try {
              console.log(
                "CSV parsing completed, processing data...",
                results.data,
              );
              const questions = results.data as PhysicsQuestion[];

              const validQuestions = questions
                .filter(
                  (q) =>
                    q.question_id &&
                    q.question_text &&
                    q.option_a &&
                    q.option_b &&
                    q.option_c &&
                    q.option_d &&
                    q.correct_answer &&
                    ["A", "B", "C", "D"].includes(
                      q.correct_answer.toUpperCase(),
                    ),
                )
                .map((q) => ({
                  ...q,
                  correct_answer: q.correct_answer.toUpperCase(),
                  difficulty:
                    (q.difficulty?.toLowerCase() as
                      | "easy"
                      | "medium"
                      | "hard") || "medium",
                  marks: parseInt(q.marks?.toString()) || 1,
                }));

              console.log(
                `Successfully processed ${validQuestions.length} physics questions from CSV`,
              );

              questionsCache = validQuestions;
              cacheTimestamp = Date.now();

              resolve(validQuestions);
            } catch (error) {
              console.error("Error processing CSV data:", error);
              reject(error);
            }
          },
          error: (error) => {
            console.error("Error parsing CSV:", error);
            reject(error);
          },
        });
      });
    } else {
      console.log("CSV file not found, trying Excel file...");
    }
  } catch (csvError) {
    console.log("CSV loading failed, trying Excel file...", csvError);
  }

  try {
    // Try to load from the Excel file in the project root
    console.log("Attempting to load from Excel file...");
    const response = await fetch("/phy.xlsx");

    if (!response.ok) {
      throw new Error(
        `Failed to load physics questions: ${response.statusText}`,
      );
    }

    const arrayBuffer = await response.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: "array" });

    // Get the first worksheet (assuming questions are in the first sheet)
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];

    // Convert to JSON
    const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

    // Process the data - assume first row is headers
    if (jsonData.length < 2) {
      throw new Error("Excel file appears to be empty or has no data rows");
    }

    const headers = jsonData[0] as string[];
    const dataRows = jsonData.slice(1) as any[][];

    // Map headers to expected field names
    const headerMap: Record<string, string> = {};
    headers.forEach((header, index) => {
      const normalizedHeader = header.toLowerCase().trim();
      if (
        normalizedHeader.includes("question_id") ||
        normalizedHeader.includes("id")
      ) {
        headerMap["question_id"] = index.toString();
      } else if (
        normalizedHeader.includes("question_text") ||
        normalizedHeader.includes("question")
      ) {
        headerMap["question_text"] = index.toString();
      } else if (
        normalizedHeader.includes("option_a") ||
        normalizedHeader.includes("a")
      ) {
        headerMap["option_a"] = index.toString();
      } else if (
        normalizedHeader.includes("option_b") ||
        normalizedHeader.includes("b")
      ) {
        headerMap["option_b"] = index.toString();
      } else if (
        normalizedHeader.includes("option_c") ||
        normalizedHeader.includes("c")
      ) {
        headerMap["option_c"] = index.toString();
      } else if (
        normalizedHeader.includes("option_d") ||
        normalizedHeader.includes("d")
      ) {
        headerMap["option_d"] = index.toString();
      } else if (
        normalizedHeader.includes("correct_answer") ||
        normalizedHeader.includes("answer")
      ) {
        headerMap["correct_answer"] = index.toString();
      } else if (normalizedHeader.includes("difficulty")) {
        headerMap["difficulty"] = index.toString();
      } else if (normalizedHeader.includes("topic")) {
        headerMap["topic"] = index.toString();
      } else if (normalizedHeader.includes("subtopic")) {
        headerMap["subtopic"] = index.toString();
      } else if (normalizedHeader.includes("marks")) {
        headerMap["marks"] = index.toString();
      }
    });

    // Convert rows to PhysicsQuestion objects
    const questions: PhysicsQuestion[] = dataRows
      .map((row, index) => {
        try {
          return {
            question_id: (
              row[parseInt(headerMap["question_id"])] || index + 1
            ).toString(),
            question_text: (
              row[parseInt(headerMap["question_text"])] || ""
            ).toString(),
            option_a: (row[parseInt(headerMap["option_a"])] || "").toString(),
            option_b: (row[parseInt(headerMap["option_b"])] || "").toString(),
            option_c: (row[parseInt(headerMap["option_c"])] || "").toString(),
            option_d: (row[parseInt(headerMap["option_d"])] || "").toString(),
            correct_answer: (row[parseInt(headerMap["correct_answer"])] || "A")
              .toString()
              .toUpperCase(),
            difficulty: (row[parseInt(headerMap["difficulty"])] || "medium")
              .toString()
              .toLowerCase() as "easy" | "medium" | "hard",
            topic: (row[parseInt(headerMap["topic"])] || "Physics").toString(),
            subtopic: (
              row[parseInt(headerMap["subtopic"])] || "General"
            ).toString(),
            marks: parseInt(row[parseInt(headerMap["marks"])] || "1") || 1,
          };
        } catch (error) {
          console.warn(`Error processing row ${index + 1}:`, error);
          return null;
        }
      })
      .filter((q): q is PhysicsQuestion => q !== null);

    // Validate and clean the data
    const validQuestions = questions.filter(
      (q) =>
        q.question_id &&
        q.question_text &&
        q.option_a &&
        q.option_b &&
        q.option_c &&
        q.option_d &&
        q.correct_answer &&
        ["A", "B", "C", "D"].includes(q.correct_answer.toUpperCase()),
    );

    console.log(
      `Loaded ${validQuestions.length} physics questions from Excel file`,
    );

    // Cache the results
    questionsCache = validQuestions;
    cacheTimestamp = Date.now();

    return validQuestions;
  } catch (error) {
    console.error("Error loading physics questions from Excel:", error);

    // If both CSV and Excel fail, create some default questions
    console.log("Creating default physics questions as final fallback...");
    const defaultQuestions: PhysicsQuestion[] = [
      {
        question_id: "1",
        question_text: "What is Newton's First Law of Motion?",
        option_a:
          "An object at rest stays at rest unless acted upon by a force",
        option_b: "Force equals mass times acceleration",
        option_c: "For every action there is an equal and opposite reaction",
        option_d: "Energy cannot be created or destroyed",
        correct_answer: "A",
        difficulty: "easy",
        topic: "Mechanics",
        subtopic: "Laws of Motion",
        marks: 1,
      },
      {
        question_id: "2",
        question_text: "What is the SI unit of force?",
        option_a: "Newton",
        option_b: "Joule",
        option_c: "Watt",
        option_d: "Pascal",
        correct_answer: "A",
        difficulty: "easy",
        topic: "Mechanics",
        subtopic: "Force",
        marks: 1,
      },
      {
        question_id: "3",
        question_text: "Which of the following is a vector quantity?",
        option_a: "Speed",
        option_b: "Distance",
        option_c: "Velocity",
        option_d: "Time",
        correct_answer: "C",
        difficulty: "medium",
        topic: "Mechanics",
        subtopic: "Vectors",
        marks: 2,
      },
      {
        question_id: "4",
        question_text: "What is the formula for kinetic energy?",
        option_a: "½mv²",
        option_b: "mv",
        option_c: "m/v",
        option_d: "v²/m",
        correct_answer: "A",
        difficulty: "medium",
        topic: "Mechanics",
        subtopic: "Energy",
        marks: 2,
      },
      {
        question_id: "5",
        question_text: "What is the escape velocity from Earth's surface?",
        option_a: "11.2 km/s",
        option_b: "9.8 km/s",
        option_c: "7.9 km/s",
        option_d: "15.0 km/s",
        correct_answer: "A",
        difficulty: "hard",
        topic: "Mechanics",
        subtopic: "Gravitation",
        marks: 3,
      },
      {
        question_id: "6",
        question_text: "What is the speed of light in vacuum?",
        option_a: "3 × 10^8 m/s",
        option_b: "3 × 10^6 m/s",
        option_c: "3 × 10^10 m/s",
        option_d: "3 × 10^5 m/s",
        correct_answer: "A",
        difficulty: "easy",
        topic: "Optics",
        subtopic: "Light",
        marks: 1,
      },
      {
        question_id: "7",
        question_text: "What is the SI unit of electric current?",
        option_a: "Ampere",
        option_b: "Volt",
        option_c: "Ohm",
        option_d: "Coulomb",
        correct_answer: "A",
        difficulty: "easy",
        topic: "Electricity",
        subtopic: "Current",
        marks: 1,
      },
      {
        question_id: "8",
        question_text: "What is the formula for calculating work done?",
        option_a: "Force × Distance",
        option_b: "Force ÷ Distance",
        option_c: "Force + Distance",
        option_d: "Force - Distance",
        correct_answer: "A",
        difficulty: "medium",
        topic: "Mechanics",
        subtopic: "Work",
        marks: 2,
      },
      {
        question_id: "9",
        question_text: "Calculate the momentum of a 2kg object moving at 5m/s",
        option_a: "10 kg⋅m/s",
        option_b: "7 kg⋅m/s",
        option_c: "3 kg⋅m/s",
        option_d: "0.4 kg⋅m/s",
        correct_answer: "A",
        difficulty: "medium",
        topic: "Mechanics",
        subtopic: "Momentum",
        marks: 2,
      },
      {
        question_id: "10",
        question_text: "What is the principle behind a hydraulic press?",
        option_a: "Pascal's principle",
        option_b: "Archimedes' principle",
        option_c: "Bernoulli's principle",
        option_d: "Newton's principle",
        correct_answer: "A",
        difficulty: "hard",
        topic: "Mechanics",
        subtopic: "Pressure",
        marks: 3,
      },
    ];

    console.log(`Using ${defaultQuestions.length} default physics questions`);
    questionsCache = defaultQuestions;
    cacheTimestamp = Date.now();

    return defaultQuestions;
  }
}

/**
 * Convert PhysicsQuestion to MCQQuestion format for UI compatibility
 */
export function convertToMCQQuestion(
  physicsQuestion: PhysicsQuestion,
): MCQQuestion {
  return {
    id: physicsQuestion.question_id,
    question: physicsQuestion.question_text,
    options: [
      { id: "A", text: physicsQuestion.option_a },
      { id: "B", text: physicsQuestion.option_b },
      { id: "C", text: physicsQuestion.option_c },
      { id: "D", text: physicsQuestion.option_d },
    ],
    difficulty: physicsQuestion.difficulty,
    correctAnswer: physicsQuestion.correct_answer,
    topic: physicsQuestion.topic,
    subtopic: physicsQuestion.subtopic,
    marks: physicsQuestion.marks,
  };
}

/**
 * Get a random selection of physics questions based on difficulty distribution
 */
export async function getPhysicsQuestions(
  totalQuestions: number = 20,
  difficultyDistribution?: {
    easy: number;
    medium: number;
    hard: number;
  },
): Promise<MCQQuestion[]> {
  console.log("getPhysicsQuestions called with:", {
    totalQuestions,
    difficultyDistribution,
  });

  const allQuestions = await loadPhysicsQuestions();
  console.log("All questions loaded:", allQuestions.length);

  if (allQuestions.length === 0) {
    throw new Error("No physics questions available");
  }

  // Default distribution if not provided
  const distribution = difficultyDistribution || {
    easy: Math.ceil(totalQuestions * 0.3), // 30% easy
    medium: Math.ceil(totalQuestions * 0.5), // 50% medium
    hard: Math.ceil(totalQuestions * 0.2), // 20% hard
  };

  // Ensure the total doesn't exceed requested questions
  const actualTotal = Math.min(
    totalQuestions,
    distribution.easy + distribution.medium + distribution.hard,
  );

  // Separate questions by difficulty
  const easyQuestions = allQuestions.filter((q) => q.difficulty === "easy");
  const mediumQuestions = allQuestions.filter((q) => q.difficulty === "medium");
  const hardQuestions = allQuestions.filter((q) => q.difficulty === "hard");

  const selectedQuestions: PhysicsQuestion[] = [];

  // Select easy questions
  const easyCount = Math.min(distribution.easy, easyQuestions.length);
  const selectedEasy = getRandomQuestions(easyQuestions, easyCount);
  selectedQuestions.push(...selectedEasy);

  // Select medium questions
  const mediumCount = Math.min(distribution.medium, mediumQuestions.length);
  const selectedMedium = getRandomQuestions(mediumQuestions, mediumCount);
  selectedQuestions.push(...selectedMedium);

  // Select hard questions
  const hardCount = Math.min(distribution.hard, hardQuestions.length);
  const selectedHard = getRandomQuestions(hardQuestions, hardCount);
  selectedQuestions.push(...selectedHard);

  // If we don't have enough questions in specific difficulties, fill from all available
  const remainingCount = actualTotal - selectedQuestions.length;
  if (remainingCount > 0) {
    const usedIds = new Set(selectedQuestions.map((q) => q.question_id));
    const remainingQuestions = allQuestions.filter(
      (q) => !usedIds.has(q.question_id),
    );
    const additionalQuestions = getRandomQuestions(
      remainingQuestions,
      remainingCount,
    );
    selectedQuestions.push(...additionalQuestions);
  }

  // Shuffle the final selection and convert to MCQ format
  const shuffledQuestions = shuffleArray(selectedQuestions);
  return shuffledQuestions.map(convertToMCQQuestion);
}

/**
 * Get random questions from an array
 */
function getRandomQuestions<T>(questions: T[], count: number): T[] {
  if (count >= questions.length) {
    return [...questions];
  }

  const shuffled = shuffleArray([...questions]);
  return shuffled.slice(0, count);
}

/**
 * Shuffle an array using Fisher-Yates algorithm
 */
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/**
 * Evaluate physics MCQ answers
 */
export function evaluatePhysicsAnswers(
  questions: MCQQuestion[],
  userAnswers: Record<string, string>,
): {
  totalQuestions: number;
  correctAnswers: number;
  score: number;
  totalMarks: number;
  obtainedMarks: number;
  results: Record<
    string,
    {
      question: MCQQuestion;
      userAnswer: string | null;
      correctAnswer: string;
      isCorrect: boolean;
      marks: number;
    }
  >;
} {
  let correctCount = 0;
  let totalMarks = 0;
  let obtainedMarks = 0;
  const results: Record<string, any> = {};

  questions.forEach((question) => {
    const userAnswer = userAnswers[question.id];
    const correctAnswer = question.correctAnswer!;
    const isCorrect = userAnswer === correctAnswer;
    const questionMarks = question.marks || 1;

    totalMarks += questionMarks;

    if (isCorrect) {
      correctCount++;
      obtainedMarks += questionMarks;
    }

    results[question.id] = {
      question,
      userAnswer: userAnswer || null,
      correctAnswer,
      isCorrect,
      marks: isCorrect ? questionMarks : 0,
    };
  });

  const score =
    questions.length > 0
      ? Math.round((correctCount / questions.length) * 100)
      : 0;

  return {
    totalQuestions: questions.length,
    correctAnswers: correctCount,
    score,
    totalMarks,
    obtainedMarks,
    results,
  };
}

/**
 * Get questions filtered by topic
 */
export async function getPhysicsQuestionsByTopic(
  topic: string,
  count: number = 10,
): Promise<MCQQuestion[]> {
  const allQuestions = await loadPhysicsQuestions();
  const topicQuestions = allQuestions.filter((q) =>
    q.topic.toLowerCase().includes(topic.toLowerCase()),
  );

  const selectedQuestions = getRandomQuestions(topicQuestions, count);
  return selectedQuestions.map(convertToMCQQuestion);
}

/**
 * Get all available topics
 */
export async function getAvailableTopics(): Promise<string[]> {
  const allQuestions = await loadPhysicsQuestions();
  const topics = [...new Set(allQuestions.map((q) => q.topic))];
  return topics.sort();
}

/**
 * Get all available subtopics for a given topic
 */
export async function getAvailableSubtopics(topic: string): Promise<string[]> {
  const allQuestions = await loadPhysicsQuestions();
  const subtopics = [
    ...new Set(
      allQuestions
        .filter((q) => q.topic.toLowerCase() === topic.toLowerCase())
        .map((q) => q.subtopic),
    ),
  ];
  return subtopics.sort();
}

/**
 * Get question statistics
 */
export async function getQuestionStatistics(): Promise<{
  total: number;
  byDifficulty: Record<string, number>;
  byTopic: Record<string, number>;
}> {
  const allQuestions = await loadPhysicsQuestions();

  const byDifficulty: Record<string, number> = {};
  const byTopic: Record<string, number> = {};

  allQuestions.forEach((q) => {
    byDifficulty[q.difficulty] = (byDifficulty[q.difficulty] || 0) + 1;
    byTopic[q.topic] = (byTopic[q.topic] || 0) + 1;
  });

  return {
    total: allQuestions.length,
    byDifficulty,
    byTopic,
  };
}

/**
 * Debug function to test physics question loading
 * Can be called from browser console: window.testPhysicsQuestions()
 */
export async function testPhysicsQuestions(): Promise<void> {
  try {
    console.log("Testing physics question loading...");
    const questions = await loadPhysicsQuestions();
    console.log(`Loaded ${questions.length} physics questions:`, questions);

    const mcqQuestions = await getPhysicsQuestions(5, {
      easy: 2,
      medium: 2,
      hard: 1,
    });
    console.log(
      `Generated ${mcqQuestions.length} MCQ questions:`,
      mcqQuestions,
    );

    const stats = await getQuestionStatistics();
    console.log("Question statistics:", stats);
  } catch (error) {
    console.error("Error testing physics questions:", error);
  }
}

// Make the test function available globally for debugging
if (typeof window !== "undefined") {
  (window as any).testPhysicsQuestions = testPhysicsQuestions;
}
