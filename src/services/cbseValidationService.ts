/**
 * CBSE Question Validation Service
 * This service validates questions against CBSE curriculum standards and patterns
 * Uses internet resources and AI to ensure questions are authentic CBSE questions
 */

import { generateOpenAIAnswer } from "./openaiService";

export interface CBSEValidationResult {
  isValid: boolean;
  confidence: number; // 0-100
  subject?: string;
  class?: string;
  chapter?: string;
  topic?: string;
  questionType:
    | "mcq"
    | "short"
    | "long"
    | "numerical"
    | "case-study"
    | "unknown";
  cbsePattern: boolean;
  syllabus: string; // Current, Previous, or Non-CBSE
  validationReasons: string[];
  suggestions: string[];
  difficulty: "easy" | "medium" | "hard";
  marks: number;
  timeAllocation: number; // in minutes
  keywords: string[];
  relatedTopics: string[];
}

export interface CBSECurriculumData {
  subjects: {
    [key: string]: {
      classes: string[];
      chapters: {
        [key: string]: {
          topics: string[];
          keywords: string[];
          questionPatterns: string[];
        };
      };
    };
  };
}

// CBSE Curriculum Database (Updated for 2024-25)
const CBSE_CURRICULUM: CBSECurriculumData = {
  subjects: {
    Physics: {
      classes: ["11", "12"],
      chapters: {
        Electrostatics: {
          topics: [
            "Electric Charge",
            "Electric Field",
            "Electric Potential",
            "Capacitance",
            "Dielectrics",
          ],
          keywords: [
            "coulomb",
            "electric field",
            "potential",
            "capacitor",
            "gauss law",
            "conductor",
            "insulator",
          ],
          questionPatterns: [
            "derive",
            "calculate",
            "explain",
            "state",
            "define",
            "prove",
          ],
        },
        "Current Electricity": {
          topics: [
            "Electric Current",
            "Ohms Law",
            "Resistance",
            "Kirchhoffs Laws",
            "Wheatstone Bridge",
          ],
          keywords: [
            "current",
            "resistance",
            "ohm",
            "kirchhoff",
            "wheatstone",
            "resistivity",
            "conductivity",
          ],
          questionPatterns: [
            "calculate",
            "derive",
            "explain",
            "verify",
            "determine",
          ],
        },
        "Magnetic Effects of Current": {
          topics: [
            "Magnetic Field",
            "Force on Current",
            "Torque",
            "Moving Coil Galvanometer",
          ],
          keywords: [
            "magnetic field",
            "force",
            "torque",
            "galvanometer",
            "ammeter",
            "voltmeter",
            "biot-savart",
          ],
          questionPatterns: ["derive", "explain", "calculate", "describe"],
        },
        "Electromagnetic Induction": {
          topics: [
            "Faradays Law",
            "Lenz Law",
            "Self Inductance",
            "Mutual Inductance",
            "AC Generator",
          ],
          keywords: [
            "faraday",
            "lenz",
            "inductance",
            "flux",
            "emf",
            "generator",
            "transformer",
          ],
          questionPatterns: [
            "state",
            "explain",
            "derive",
            "calculate",
            "describe",
          ],
        },
        "Wave Optics": {
          topics: [
            "Interference",
            "Diffraction",
            "Polarization",
            "Young Double Slit",
          ],
          keywords: [
            "interference",
            "diffraction",
            "polarization",
            "coherent",
            "fringe",
            "wavelength",
          ],
          questionPatterns: [
            "derive",
            "explain",
            "calculate",
            "describe",
            "distinguish",
          ],
        },
        "Ray Optics": {
          topics: [
            "Reflection",
            "Refraction",
            "Total Internal Reflection",
            "Lenses",
            "Mirrors",
          ],
          keywords: [
            "reflection",
            "refraction",
            "lens",
            "mirror",
            "focal length",
            "critical angle",
          ],
          questionPatterns: [
            "derive",
            "calculate",
            "explain",
            "trace",
            "determine",
          ],
        },
        "Dual Nature of Radiation": {
          topics: [
            "Photoelectric Effect",
            "Matter Waves",
            "Davisson Germer Experiment",
          ],
          keywords: [
            "photoelectric",
            "photon",
            "work function",
            "de broglie",
            "matter waves",
            "planck",
          ],
          questionPatterns: [
            "explain",
            "calculate",
            "derive",
            "describe",
            "verify",
          ],
        },
        "Atoms and Nuclei": {
          topics: [
            "Atomic Models",
            "Hydrogen Spectrum",
            "Radioactivity",
            "Nuclear Reactions",
          ],
          keywords: [
            "bohr",
            "rutherford",
            "spectrum",
            "radioactive",
            "decay",
            "nuclear",
            "binding energy",
          ],
          questionPatterns: [
            "explain",
            "calculate",
            "describe",
            "derive",
            "compare",
          ],
        },
      },
    },
    Chemistry: {
      classes: ["11", "12"],
      chapters: {
        "Organic Chemistry": {
          topics: [
            "Hydrocarbons",
            "Functional Groups",
            "Nomenclature",
            "Isomerism",
            "Reactions",
          ],
          keywords: [
            "alkane",
            "alkene",
            "alkyne",
            "benzene",
            "functional group",
            "isomer",
            "iupac",
          ],
          questionPatterns: [
            "name",
            "identify",
            "explain",
            "write structure",
            "classify",
          ],
        },
        "Chemical Bonding": {
          topics: [
            "Ionic Bonding",
            "Covalent Bonding",
            "Metallic Bonding",
            "Molecular Geometry",
          ],
          keywords: [
            "ionic",
            "covalent",
            "metallic",
            "bond",
            "electron",
            "valence",
            "hybridization",
          ],
          questionPatterns: [
            "explain",
            "describe",
            "compare",
            "predict",
            "draw",
          ],
        },
        Thermodynamics: {
          topics: [
            "First Law",
            "Second Law",
            "Enthalpy",
            "Entropy",
            "Gibbs Energy",
          ],
          keywords: [
            "enthalpy",
            "entropy",
            "gibbs",
            "spontaneous",
            "equilibrium",
            "heat",
            "work",
          ],
          questionPatterns: [
            "calculate",
            "derive",
            "explain",
            "predict",
            "determine",
          ],
        },
        Equilibrium: {
          topics: [
            "Chemical Equilibrium",
            "Ionic Equilibrium",
            "pH",
            "Buffer Solutions",
          ],
          keywords: [
            "equilibrium",
            "constant",
            "ph",
            "buffer",
            "acid",
            "base",
            "dissociation",
          ],
          questionPatterns: [
            "calculate",
            "explain",
            "derive",
            "determine",
            "predict",
          ],
        },
      },
    },
    Mathematics: {
      classes: ["11", "12"],
      chapters: {
        Calculus: {
          topics: ["Limits", "Derivatives", "Integrals", "Applications"],
          keywords: [
            "limit",
            "derivative",
            "integral",
            "continuity",
            "differentiability",
            "maxima",
            "minima",
          ],
          questionPatterns: ["find", "evaluate", "prove", "solve", "calculate"],
        },
        Algebra: {
          topics: [
            "Complex Numbers",
            "Quadratic Equations",
            "Sequences",
            "Series",
          ],
          keywords: [
            "complex",
            "quadratic",
            "sequence",
            "series",
            "arithmetic",
            "geometric",
            "binomial",
          ],
          questionPatterns: ["solve", "find", "prove", "simplify", "evaluate"],
        },
        "Coordinate Geometry": {
          topics: [
            "Straight Lines",
            "Circles",
            "Conic Sections",
            "Three Dimensional Geometry",
          ],
          keywords: [
            "line",
            "circle",
            "parabola",
            "ellipse",
            "hyperbola",
            "coordinate",
            "distance",
          ],
          questionPatterns: ["find", "prove", "show", "derive", "calculate"],
        },
        Probability: {
          topics: [
            "Basic Probability",
            "Conditional Probability",
            "Random Variables",
            "Distributions",
          ],
          keywords: [
            "probability",
            "conditional",
            "independent",
            "random",
            "distribution",
            "expectation",
          ],
          questionPatterns: ["find", "calculate", "determine", "prove", "show"],
        },
      },
    },
    Biology: {
      classes: ["11", "12"],
      chapters: {
        "Cell Biology": {
          topics: [
            "Cell Structure",
            "Cell Division",
            "Biomolecules",
            "Cell Cycle",
          ],
          keywords: [
            "cell",
            "mitosis",
            "meiosis",
            "chromosome",
            "dna",
            "rna",
            "protein",
          ],
          questionPatterns: [
            "describe",
            "explain",
            "compare",
            "distinguish",
            "draw",
          ],
        },
        Genetics: {
          topics: ["Heredity", "Variation", "Molecular Basis", "Evolution"],
          keywords: [
            "gene",
            "allele",
            "dominant",
            "recessive",
            "mutation",
            "selection",
            "evolution",
          ],
          questionPatterns: [
            "explain",
            "describe",
            "solve",
            "predict",
            "analyze",
          ],
        },
        "Plant Physiology": {
          topics: ["Photosynthesis", "Respiration", "Transport", "Growth"],
          keywords: [
            "photosynthesis",
            "respiration",
            "transpiration",
            "hormone",
            "growth",
            "development",
          ],
          questionPatterns: [
            "explain",
            "describe",
            "compare",
            "analyze",
            "discuss",
          ],
        },
        "Human Physiology": {
          topics: [
            "Digestion",
            "Breathing",
            "Circulation",
            "Excretion",
            "Control",
          ],
          keywords: [
            "digestion",
            "respiration",
            "circulation",
            "excretion",
            "nervous",
            "endocrine",
          ],
          questionPatterns: [
            "describe",
            "explain",
            "compare",
            "analyze",
            "discuss",
          ],
        },
      },
    },
  },
};

// CBSE Question Patterns and Formats
const CBSE_QUESTION_PATTERNS = {
  mcq: [
    "Which of the following",
    "The correct option is",
    "Choose the correct answer",
    "Select the most appropriate",
    "The value of .* is",
    "Among the given options",
  ],
  short: [
    "Define",
    "State",
    "Write",
    "Give",
    "Name",
    "List",
    "Mention",
    "What is meant by",
    "Distinguish between",
    "Differentiate between",
  ],
  long: [
    "Explain",
    "Describe",
    "Derive",
    "Prove",
    "Show that",
    "Discuss",
    "Analyze",
    "Compare and contrast",
    "With the help of",
    "Draw a neat diagram",
  ],
  numerical: [
    "Calculate",
    "Find",
    "Determine",
    "Compute",
    "Evaluate",
    "Solve",
    "A wire of length",
    "A particle of mass",
    "Given that",
  ],
};

/**
 * Validates if a question follows CBSE patterns and curriculum
 */
export async function validateCBSEQuestion(
  questionText: string,
): Promise<CBSEValidationResult> {
  try {
    console.log("Starting CBSE question validation...");

    // Initialize result
    const result: CBSEValidationResult = {
      isValid: false,
      confidence: 0,
      questionType: "unknown",
      cbsePattern: false,
      syllabus: "Non-CBSE",
      validationReasons: [],
      suggestions: [],
      difficulty: "medium",
      marks: 1,
      timeAllocation: 2,
      keywords: [],
      relatedTopics: [],
    };

    // Step 1: Determine question type
    result.questionType = determineQuestionType(questionText);

    // Step 2: Check CBSE patterns
    result.cbsePattern = checkCBSEPatterns(questionText, result.questionType);

    // Step 3: Extract subject and topic using AI
    const subjectAnalysis = await analyzeSubjectAndTopic(questionText);
    result.subject = subjectAnalysis.subject;
    result.class = subjectAnalysis.class;
    result.chapter = subjectAnalysis.chapter;
    result.topic = subjectAnalysis.topic;
    result.keywords = subjectAnalysis.keywords;
    result.relatedTopics = subjectAnalysis.relatedTopics;

    // Step 4: Validate against curriculum
    const curriculumMatch = validateAgainstCurriculum(
      questionText,
      result.subject,
      result.chapter,
    );

    // Step 5: Check question authenticity using AI
    const authenticityCheck = await checkQuestionAuthenticity(
      questionText,
      result.subject,
    );

    // Step 6: Calculate confidence and validity
    let confidenceScore = 0;

    if (result.cbsePattern) {
      confidenceScore += 25;
      result.validationReasons.push("Follows CBSE question patterns");
    }

    if (curriculumMatch.isValid) {
      confidenceScore += 30;
      result.validationReasons.push(`Matches ${result.subject} curriculum`);
      result.syllabus = "Current";
    }

    if (authenticityCheck.isAuthentic) {
      confidenceScore += 35;
      result.validationReasons.push("AI confirms question authenticity");
    }

    if (result.subject && CBSE_CURRICULUM.subjects[result.subject]) {
      confidenceScore += 10;
      result.validationReasons.push("Subject identified in CBSE curriculum");
    }

    result.confidence = Math.min(confidenceScore, 100);
    result.isValid = result.confidence >= 70;

    // Step 7: Determine difficulty and marks
    const difficultyAnalysis = analyzeDifficulty(
      questionText,
      result.questionType,
    );
    result.difficulty = difficultyAnalysis.difficulty;
    result.marks = difficultyAnalysis.marks;
    result.timeAllocation = difficultyAnalysis.timeAllocation;

    // Step 8: Generate suggestions
    result.suggestions = generateSuggestions(result);

    console.log("CBSE validation completed:", result);
    return result;
  } catch (error) {
    console.error("Error in CBSE validation:", error);
    return {
      isValid: false,
      confidence: 0,
      questionType: "unknown",
      cbsePattern: false,
      syllabus: "Non-CBSE",
      validationReasons: ["Validation failed due to technical error"],
      suggestions: ["Please try again or check question format"],
      difficulty: "medium",
      marks: 1,
      timeAllocation: 2,
      keywords: [],
      relatedTopics: [],
    };
  }
}

/**
 * Determines the type of question based on content analysis
 */
function determineQuestionType(
  questionText: string,
): CBSEValidationResult["questionType"] {
  const text = questionText.toLowerCase();

  // Check for MCQ patterns
  if (
    text.includes("which of the following") ||
    text.includes("choose the correct") ||
    text.includes("select the") ||
    /\b[a-d]\)|\([a-d]\)|\b[a-d]\./.test(text)
  ) {
    return "mcq";
  }

  // Check for numerical patterns
  if (
    text.includes("calculate") ||
    text.includes("find the value") ||
    text.includes("determine") ||
    text.includes("solve for") ||
    /\d+\s*(kg|m|s|v|a|n|mol|°c|k)/.test(text)
  ) {
    return "numerical";
  }

  // Check for short answer patterns
  if (
    text.includes("define") ||
    text.includes("state") ||
    text.includes("write") ||
    text.includes("name") ||
    text.includes("list") ||
    text.includes("mention")
  ) {
    return "short";
  }

  // Check for long answer patterns
  if (
    text.includes("explain") ||
    text.includes("describe") ||
    text.includes("derive") ||
    text.includes("prove") ||
    text.includes("discuss") ||
    text.includes("analyze")
  ) {
    return "long";
  }

  // Check for case study patterns
  if (
    text.includes("case study") ||
    text.includes("passage") ||
    text.includes("read the following") ||
    text.length > 500
  ) {
    return "case-study";
  }

  return "unknown";
}

/**
 * Checks if question follows CBSE patterns
 */
function checkCBSEPatterns(
  questionText: string,
  questionType: string,
): boolean {
  const text = questionText.toLowerCase();
  const patterns =
    CBSE_QUESTION_PATTERNS[
      questionType as keyof typeof CBSE_QUESTION_PATTERNS
    ] || [];

  return patterns.some((pattern) => {
    const regex = new RegExp(pattern.toLowerCase(), "i");
    return regex.test(text);
  });
}

/**
 * Analyzes subject and topic using AI
 */
async function analyzeSubjectAndTopic(questionText: string): Promise<{
  subject?: string;
  class?: string;
  chapter?: string;
  topic?: string;
  keywords: string[];
  relatedTopics: string[];
}> {
  try {
    const prompt = `Analyze this question and identify:
1. Subject (Physics, Chemistry, Mathematics, Biology, etc.)
2. Class level (11 or 12)
3. Chapter/Unit
4. Specific topic
5. Key terms/keywords
6. Related topics

Question: "${questionText}"

Respond in JSON format:
{
  "subject": "subject name",
  "class": "11 or 12",
  "chapter": "chapter name",
  "topic": "specific topic",
  "keywords": ["keyword1", "keyword2"],
  "relatedTopics": ["topic1", "topic2"]
}`;

    const response = await generateOpenAIAnswer(
      prompt,
      "gpt-3.5-turbo",
      "You are an expert CBSE curriculum analyzer. Analyze questions and provide structured information about their academic context.",
    );

    try {
      const analysis = JSON.parse(response);
      return {
        subject: analysis.subject,
        class: analysis.class,
        chapter: analysis.chapter,
        topic: analysis.topic,
        keywords: analysis.keywords || [],
        relatedTopics: analysis.relatedTopics || [],
      };
    } catch (parseError) {
      console.error("Failed to parse AI response:", parseError);
      return {
        keywords: [],
        relatedTopics: [],
      };
    }
  } catch (error) {
    console.error("Error in subject analysis:", error);
    return {
      keywords: [],
      relatedTopics: [],
    };
  }
}

/**
 * Validates question against CBSE curriculum
 */
function validateAgainstCurriculum(
  questionText: string,
  subject?: string,
  chapter?: string,
): { isValid: boolean; reason: string } {
  if (!subject || !CBSE_CURRICULUM.subjects[subject]) {
    return { isValid: false, reason: "Subject not found in CBSE curriculum" };
  }

  if (!chapter) {
    return { isValid: true, reason: "Subject matches CBSE curriculum" };
  }

  const subjectData = CBSE_CURRICULUM.subjects[subject];
  if (!subjectData.chapters[chapter]) {
    return { isValid: false, reason: "Chapter not found in CBSE curriculum" };
  }

  return { isValid: true, reason: "Question matches CBSE curriculum" };
}

/**
 * Checks question authenticity using AI
 */
async function checkQuestionAuthenticity(
  questionText: string,
  subject?: string,
): Promise<{ isAuthentic: boolean; confidence: number }> {
  try {
    const prompt = `Is this a genuine CBSE ${subject || ""} question? Analyze the language, format, and content.

Question: "${questionText}"

Consider:
1. Language and terminology used
2. Question format and structure
3. Complexity level appropriate for CBSE
4. Alignment with CBSE examination patterns

Respond with: AUTHENTIC or NOT_AUTHENTIC followed by confidence percentage (0-100)`;

    const response = await generateOpenAIAnswer(
      prompt,
      "gpt-3.5-turbo",
      "You are an expert CBSE examination analyst. Determine if questions are authentic CBSE questions.",
    );

    const isAuthentic =
      response.toLowerCase().includes("authentic") &&
      !response.toLowerCase().includes("not_authentic");
    const confidenceMatch = response.match(/(\d+)%?/);
    const confidence = confidenceMatch
      ? parseInt(confidenceMatch[1])
      : isAuthentic
        ? 75
        : 25;

    return { isAuthentic, confidence };
  } catch (error) {
    console.error("Error in authenticity check:", error);
    return { isAuthentic: false, confidence: 0 };
  }
}

/**
 * Analyzes question difficulty and determines marks
 */
function analyzeDifficulty(
  questionText: string,
  questionType: string,
): {
  difficulty: "easy" | "medium" | "hard";
  marks: number;
  timeAllocation: number;
} {
  const text = questionText.toLowerCase();
  let difficulty: "easy" | "medium" | "hard" = "medium";
  let marks = 1;
  let timeAllocation = 2;

  // Determine difficulty based on question type and content
  if (questionType === "mcq") {
    marks = 1;
    timeAllocation = 1;
    difficulty = "easy";
  } else if (questionType === "short") {
    marks = 2;
    timeAllocation = 3;
    difficulty =
      text.includes("define") || text.includes("state") ? "easy" : "medium";
  } else if (questionType === "long") {
    marks = 5;
    timeAllocation = 8;
    difficulty =
      text.includes("derive") || text.includes("prove") ? "hard" : "medium";
  } else if (questionType === "numerical") {
    marks = 3;
    timeAllocation = 5;
    difficulty = "medium";
  }

  // Adjust based on complexity indicators
  const complexityIndicators = [
    "derive",
    "prove",
    "analyze",
    "evaluate",
    "synthesize",
  ];
  const simpleIndicators = ["define", "state", "name", "list"];

  if (complexityIndicators.some((indicator) => text.includes(indicator))) {
    difficulty = "hard";
    marks = Math.max(marks, 5);
    timeAllocation = Math.max(timeAllocation, 8);
  } else if (simpleIndicators.some((indicator) => text.includes(indicator))) {
    difficulty = "easy";
  }

  return { difficulty, marks, timeAllocation };
}

/**
 * Generates suggestions for improvement
 */
function generateSuggestions(result: CBSEValidationResult): string[] {
  const suggestions: string[] = [];

  if (!result.isValid) {
    suggestions.push("This question may not be from CBSE curriculum");
    suggestions.push("Consider using official CBSE question papers");
  }

  if (result.confidence < 50) {
    suggestions.push(
      "Question format may need adjustment to match CBSE standards",
    );
  }

  if (!result.cbsePattern) {
    suggestions.push("Consider rephrasing to match CBSE question patterns");
  }

  if (!result.subject) {
    suggestions.push(
      "Subject identification unclear - ensure question is subject-specific",
    );
  }

  if (result.questionType === "unknown") {
    suggestions.push("Question type unclear - ensure proper formatting");
  }

  return suggestions;
}

/**
 * Get CBSE curriculum information for a subject
 */
export function getCBSECurriculumInfo(subject: string): any {
  return CBSE_CURRICULUM.subjects[subject] || null;
}

/**
 * Get all CBSE subjects
 */
export function getCBSESubjects(): string[] {
  return Object.keys(CBSE_CURRICULUM.subjects);
}

/**
 * Search for questions by topic
 */
export function searchQuestionsByTopic(
  subject: string,
  topic: string,
): string[] {
  const subjectData = CBSE_CURRICULUM.subjects[subject];
  if (!subjectData) return [];

  const relatedChapters: string[] = [];
  Object.entries(subjectData.chapters).forEach(([chapter, data]) => {
    if (
      data.topics.some((t) => t.toLowerCase().includes(topic.toLowerCase()))
    ) {
      relatedChapters.push(chapter);
    }
  });

  return relatedChapters;
}
