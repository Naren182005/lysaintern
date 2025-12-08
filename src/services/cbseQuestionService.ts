// CBSE Question Generation Service
export interface CBSEQuestion {
  id: string;
  type: "mcq" | "short" | "long" | "numerical" | "case-study";
  question: string;
  marks: number;
  options?: {
    id: string;
    text: string;
  }[];
  correctAnswer?: string;
  expectedAnswer?: string;
  hints?: string[];
  difficulty: "easy" | "medium" | "hard";
  chapter: string;
  topic: string;
  timeAllocation: number; // in minutes
  keywords?: string[];
}

export interface CBSETestPaper {
  id: string;
  title: string;
  subject: string;
  duration: number; // in minutes
  totalMarks: number;
  sections: CBSESection[];
  instructions: string[];
  pattern: string;
}

export interface CBSESection {
  id: string;
  name: string;
  instructions: string;
  questions: CBSEQuestion[];
  totalMarks: number;
}

// Physics Questions Database
const physicsQuestions: CBSEQuestion[] = [
  // MCQ Questions
  {
    id: "phy-mcq-1",
    type: "mcq",
    question:
      "The electric field inside a conductor in electrostatic equilibrium is:",
    marks: 1,
    options: [
      { id: "A", text: "Maximum at the center" },
      { id: "B", text: "Zero everywhere" },
      { id: "C", text: "Uniform throughout" },
      { id: "D", text: "Maximum at the surface" },
    ],
    correctAnswer: "B",
    difficulty: "easy",
    chapter: "Electrostatics",
    topic: "Electric Field",
    timeAllocation: 1,
    keywords: ["conductor", "electrostatic equilibrium", "electric field"],
  },
  {
    id: "phy-mcq-2",
    type: "mcq",
    question: "The SI unit of magnetic flux is:",
    marks: 1,
    options: [
      { id: "A", text: "Tesla (T)" },
      { id: "B", text: "Weber (Wb)" },
      { id: "C", text: "Henry (H)" },
      { id: "D", text: "Ampere (A)" },
    ],
    correctAnswer: "B",
    difficulty: "easy",
    chapter: "Electromagnetic Induction",
    topic: "Magnetic Flux",
    timeAllocation: 1,
    keywords: ["magnetic flux", "SI unit", "Weber"],
  },
  {
    id: "phy-mcq-3",
    type: "mcq",
    question: "In Young's double slit experiment, the fringe width is:",
    marks: 1,
    options: [
      { id: "A", text: "Directly proportional to wavelength" },
      { id: "B", text: "Inversely proportional to wavelength" },
      { id: "C", text: "Independent of wavelength" },
      { id: "D", text: "Proportional to square of wavelength" },
    ],
    correctAnswer: "A",
    difficulty: "medium",
    chapter: "Wave Optics",
    topic: "Interference",
    timeAllocation: 1,
    keywords: ["Young's double slit", "fringe width", "wavelength"],
  },
  // Short Answer Questions
  {
    id: "phy-short-1",
    type: "short",
    question:
      "State Gauss's law in electrostatics. Write its mathematical expression.",
    marks: 2,
    expectedAnswer:
      "Gauss's law states that the electric flux through any closed surface is equal to 1/ε₀ times the net charge enclosed by the surface. Mathematical expression: ∮E⃗·dA⃗ = Q_enclosed/ε₀",
    difficulty: "easy",
    chapter: "Electrostatics",
    topic: "Gauss Law",
    timeAllocation: 3,
    keywords: ["Gauss law", "electric flux", "closed surface"],
  },
  {
    id: "phy-short-2",
    type: "short",
    question: "Define mutual inductance. Write its SI unit.",
    marks: 2,
    expectedAnswer:
      "Mutual inductance is the property by which a change in current in one coil induces an EMF in another nearby coil. SI unit is Henry (H).",
    difficulty: "easy",
    chapter: "Electromagnetic Induction",
    topic: "Mutual Inductance",
    timeAllocation: 3,
    keywords: ["mutual inductance", "EMF", "Henry"],
  },
  {
    id: "phy-mcq-4",
    type: "mcq",
    question:
      "The refractive index of a material is 1.5. The critical angle for total internal reflection is:",
    marks: 1,
    options: [
      { id: "A", text: "30°" },
      { id: "B", text: "42°" },
      { id: "C", text: "60°" },
      { id: "D", text: "90°" },
    ],
    correctAnswer: "B",
    difficulty: "medium",
    chapter: "Ray Optics",
    topic: "Total Internal Reflection",
    timeAllocation: 1,
    keywords: [
      "refractive index",
      "critical angle",
      "total internal reflection",
    ],
  },
  {
    id: "phy-mcq-5",
    type: "mcq",
    question: "The energy of a photon is given by:",
    marks: 1,
    options: [
      { id: "A", text: "E = hf" },
      { id: "B", text: "E = mc²" },
      { id: "C", text: "E = ½mv²" },
      { id: "D", text: "E = mgh" },
    ],
    correctAnswer: "A",
    difficulty: "easy",
    chapter: "Dual Nature of Radiation and Matter",
    topic: "Photon Energy",
    timeAllocation: 1,
    keywords: ["photon energy", "Planck constant", "frequency"],
  },
  {
    id: "phy-short-3",
    type: "short",
    question: "State Lenz's law. Give one application.",
    marks: 2,
    expectedAnswer:
      "Lenz's law states that the direction of induced current is such that it opposes the change causing it. Application: Electromagnetic braking in trains.",
    difficulty: "easy",
    chapter: "Electromagnetic Induction",
    topic: "Lenz Law",
    timeAllocation: 3,
    keywords: ["Lenz law", "induced current", "electromagnetic braking"],
  },
  {
    id: "phy-short-4",
    type: "short",
    question:
      "What is meant by coherent sources? Why are they required for interference?",
    marks: 2,
    expectedAnswer:
      "Coherent sources have constant phase difference and same frequency. They are required for interference to produce stable fringe pattern.",
    difficulty: "medium",
    chapter: "Wave Optics",
    topic: "Coherent Sources",
    timeAllocation: 3,
    keywords: ["coherent sources", "phase difference", "interference"],
  },
  // Long Answer Questions
  {
    id: "phy-long-1",
    type: "long",
    question:
      "Derive an expression for the electric field due to an infinite line charge using Gauss's law. Also find the electric field at a distance r from the line charge.",
    marks: 5,
    expectedAnswer:
      "Using Gauss law with cylindrical Gaussian surface, electric field E = λ/(2πε₀r), where λ is linear charge density and r is perpendicular distance from line charge.",
    difficulty: "medium",
    chapter: "Electrostatics",
    topic: "Electric Field",
    timeAllocation: 8,
    keywords: ["infinite line charge", "Gauss law", "cylindrical surface"],
  },
  {
    id: "phy-long-2",
    type: "long",
    question:
      "Explain the working principle of a transformer. Derive the relation between primary and secondary voltages in terms of number of turns.",
    marks: 5,
    expectedAnswer:
      "Transformer works on mutual induction. When AC flows in primary, changing magnetic flux induces EMF in secondary. Voltage relation: Vs/Vp = Ns/Np",
    difficulty: "hard",
    chapter: "Alternating Current",
    topic: "Transformer",
    timeAllocation: 8,
    keywords: ["transformer", "mutual induction", "voltage relation"],
  },
];

// Chemistry Questions Database
const chemistryQuestions: CBSEQuestion[] = [
  {
    id: "chem-mcq-1",
    type: "mcq",
    question: "The IUPAC name of CH₃-CH(CH₃)-CH₂-OH is:",
    marks: 1,
    options: [
      { id: "A", text: "2-methylpropan-1-ol" },
      { id: "B", text: "2-methylpropan-2-ol" },
      { id: "C", text: "butan-2-ol" },
      { id: "D", text: "2-methylbutan-1-ol" },
    ],
    correctAnswer: "A",
    difficulty: "medium",
    chapter: "Alcohols, Phenols and Ethers",
    topic: "IUPAC Nomenclature",
    timeAllocation: 1,
    keywords: ["IUPAC", "alcohol", "nomenclature"],
  },
  {
    id: "chem-mcq-2",
    type: "mcq",
    question:
      "Which of the following is an example of a nucleophilic substitution reaction?",
    marks: 1,
    options: [
      { id: "A", text: "CH₃CH₂Br + OH⁻ → CH₃CH₂OH + Br⁻" },
      { id: "B", text: "CH₄ + Cl₂ → CH₃Cl + HCl" },
      { id: "C", text: "C₂H₄ + HBr → C₂H₅Br" },
      { id: "D", text: "C₆H₆ + Br₂ → C₆H₅Br + HBr" },
    ],
    correctAnswer: "A",
    difficulty: "medium",
    chapter: "Haloalkanes and Haloarenes",
    topic: "Nucleophilic Substitution",
    timeAllocation: 1,
    keywords: ["nucleophilic substitution", "SN reaction", "halide"],
  },
  {
    id: "chem-mcq-3",
    type: "mcq",
    question: "The oxidation state of chromium in K₂Cr₂O₇ is:",
    marks: 1,
    options: [
      { id: "A", text: "+3" },
      { id: "B", text: "+6" },
      { id: "C", text: "+7" },
      { id: "D", text: "+2" },
    ],
    correctAnswer: "B",
    difficulty: "easy",
    chapter: "d and f Block Elements",
    topic: "Oxidation States",
    timeAllocation: 1,
    keywords: ["oxidation state", "chromium", "dichromate"],
  },
  {
    id: "chem-short-1",
    type: "short",
    question:
      'What is meant by the term "coordination number" in coordination compounds? Give an example.',
    marks: 2,
    expectedAnswer:
      "Coordination number is the number of ligand atoms directly bonded to the central metal atom. Example: In [Cu(NH₃)₄]²⁺, coordination number is 4.",
    difficulty: "easy",
    chapter: "Coordination Compounds",
    topic: "Coordination Number",
    timeAllocation: 3,
    keywords: ["coordination number", "ligand", "central metal atom"],
  },
  {
    id: "chem-short-2",
    type: "short",
    question: 'Explain the term "optical isomerism" with an example.',
    marks: 2,
    expectedAnswer:
      "Optical isomerism occurs when compounds have the same molecular formula but differ in their ability to rotate plane-polarized light. Example: Lactic acid (CH₃CHOHCOOH) exists as two optical isomers.",
    difficulty: "medium",
    chapter: "Biomolecules",
    topic: "Optical Isomerism",
    timeAllocation: 3,
    keywords: ["optical isomerism", "plane-polarized light", "stereoisomerism"],
  },
  {
    id: "chem-long-1",
    type: "long",
    question:
      "Describe the preparation of phenol from benzene sulphonic acid. Write the chemical equations involved.",
    marks: 5,
    expectedAnswer:
      "Phenol can be prepared from benzene sulphonic acid by alkali fusion. C₆H₅SO₃H + NaOH → C₆H₅ONa + H₂SO₄, followed by C₆H₅ONa + HCl → C₆H₅OH + NaCl",
    difficulty: "hard",
    chapter: "Alcohols, Phenols and Ethers",
    topic: "Preparation of Phenol",
    timeAllocation: 8,
    keywords: ["phenol preparation", "alkali fusion", "benzene sulphonic acid"],
  },
];

// Mathematics Questions Database
const mathematicsQuestions: CBSEQuestion[] = [
  {
    id: "math-mcq-1",
    type: "mcq",
    question: "The derivative of sin⁻¹(x) with respect to x is:",
    marks: 1,
    options: [
      { id: "A", text: "1/√(1-x²)" },
      { id: "B", text: "1/√(1+x²)" },
      { id: "C", text: "-1/√(1-x²)" },
      { id: "D", text: "√(1-x²)" },
    ],
    correctAnswer: "A",
    difficulty: "easy",
    chapter: "Continuity and Differentiability",
    topic: "Derivatives of Inverse Functions",
    timeAllocation: 1,
    keywords: ["derivative", "inverse trigonometric", "sin inverse"],
  },
  {
    id: "math-mcq-2",
    type: "mcq",
    question: "The value of ∫₀^π sin x dx is:",
    marks: 1,
    options: [
      { id: "A", text: "0" },
      { id: "B", text: "1" },
      { id: "C", text: "2" },
      { id: "D", text: "π" },
    ],
    correctAnswer: "C",
    difficulty: "easy",
    chapter: "Integrals",
    topic: "Definite Integrals",
    timeAllocation: 1,
    keywords: ["definite integral", "trigonometric integration", "sin x"],
  },
  {
    id: "math-mcq-3",
    type: "mcq",
    question: "If A is a 3×3 matrix and |A| = 5, then |3A| is:",
    marks: 1,
    options: [
      { id: "A", text: "15" },
      { id: "B", text: "45" },
      { id: "C", text: "135" },
      { id: "D", text: "125" },
    ],
    correctAnswer: "C",
    difficulty: "medium",
    chapter: "Determinants",
    topic: "Properties of Determinants",
    timeAllocation: 1,
    keywords: ["determinant", "scalar multiplication", "matrix"],
  },
  {
    id: "math-short-1",
    type: "short",
    question:
      "Find the equation of the tangent to the curve y = x³ - 3x + 2 at the point (1, 0).",
    marks: 2,
    expectedAnswer:
      "dy/dx = 3x² - 3. At (1,0): slope = 3(1)² - 3 = 0. Equation: y - 0 = 0(x - 1), so y = 0.",
    difficulty: "medium",
    chapter: "Applications of Derivatives",
    topic: "Tangent and Normal",
    timeAllocation: 3,
    keywords: ["tangent", "derivative", "slope"],
  },
  {
    id: "math-short-2",
    type: "short",
    question: "Solve the differential equation dy/dx = y/x.",
    marks: 2,
    expectedAnswer:
      "Separating variables: dy/y = dx/x. Integrating: ln|y| = ln|x| + C. Therefore, y = kx where k = e^C.",
    difficulty: "medium",
    chapter: "Differential Equations",
    topic: "Variable Separable",
    timeAllocation: 3,
    keywords: ["differential equation", "variable separable", "integration"],
  },
  {
    id: "math-long-1",
    type: "long",
    question:
      "Find the area of the region bounded by the curve y = x², the x-axis, and the lines x = 1 and x = 3.",
    marks: 6,
    expectedAnswer:
      "Area = ∫₁³ x² dx = [x³/3]₁³ = 27/3 - 1/3 = 26/3 square units",
    difficulty: "medium",
    chapter: "Applications of Integrals",
    topic: "Area under Curves",
    timeAllocation: 10,
    keywords: ["definite integral", "area under curve", "parabola"],
  },
  {
    id: "math-long-2",
    type: "long",
    question:
      "Using integration, find the area of the triangle with vertices (0,0), (2,0), and (0,3).",
    marks: 5,
    expectedAnswer:
      "The line joining (2,0) and (0,3) has equation 3x + 2y = 6 or y = 3 - (3x/2). Area = ∫₀² (3 - 3x/2) dx = [3x - 3x²/4]₀² = 6 - 3 = 3 square units.",
    difficulty: "hard",
    chapter: "Applications of Integrals",
    topic: "Area of Triangle",
    timeAllocation: 10,
    keywords: ["integration", "area of triangle", "vertices"],
  },
];

// Biology Questions Database
const biologyQuestions: CBSEQuestion[] = [
  {
    id: "bio-mcq-1",
    type: "mcq",
    question: "Which of the following is not a characteristic of genetic code?",
    marks: 1,
    options: [
      { id: "A", text: "Universal" },
      { id: "B", text: "Degenerate" },
      { id: "C", text: "Overlapping" },
      { id: "D", text: "Unambiguous" },
    ],
    correctAnswer: "C",
    difficulty: "medium",
    chapter: "Molecular Basis of Inheritance",
    topic: "Genetic Code",
    timeAllocation: 1,
    keywords: ["genetic code", "universal", "degenerate", "overlapping"],
  },
  {
    id: "bio-mcq-2",
    type: "mcq",
    question: "The process of formation of gametes is called:",
    marks: 1,
    options: [
      { id: "A", text: "Mitosis" },
      { id: "B", text: "Meiosis" },
      { id: "C", text: "Fertilization" },
      { id: "D", text: "Gametogenesis" },
    ],
    correctAnswer: "D",
    difficulty: "easy",
    chapter: "Sexual Reproduction in Flowering Plants",
    topic: "Gametogenesis",
    timeAllocation: 1,
    keywords: ["gametogenesis", "gametes", "reproduction"],
  },
  {
    id: "bio-mcq-3",
    type: "mcq",
    question:
      "Which enzyme is responsible for unwinding DNA during replication?",
    marks: 1,
    options: [
      { id: "A", text: "DNA polymerase" },
      { id: "B", text: "DNA ligase" },
      { id: "C", text: "Helicase" },
      { id: "D", text: "Primase" },
    ],
    correctAnswer: "C",
    difficulty: "medium",
    chapter: "Molecular Basis of Inheritance",
    topic: "DNA Replication",
    timeAllocation: 1,
    keywords: ["DNA replication", "helicase", "unwinding"],
  },
  {
    id: "bio-short-1",
    type: "short",
    question: "What is the significance of meiosis in sexual reproduction?",
    marks: 2,
    expectedAnswer:
      "Meiosis reduces chromosome number from diploid to haploid, ensures genetic variation through crossing over and independent assortment, and is essential for maintaining chromosome number across generations.",
    difficulty: "medium",
    chapter: "Sexual Reproduction in Flowering Plants",
    topic: "Meiosis",
    timeAllocation: 3,
    keywords: ["meiosis", "sexual reproduction", "genetic variation"],
  },
  {
    id: "bio-short-2",
    type: "short",
    question: "Distinguish between dominant and recessive alleles.",
    marks: 2,
    expectedAnswer:
      "Dominant alleles are expressed in both homozygous and heterozygous conditions (represented by capital letters). Recessive alleles are expressed only in homozygous condition (represented by small letters).",
    difficulty: "easy",
    chapter: "Principles of Inheritance and Variation",
    topic: "Dominant and Recessive",
    timeAllocation: 3,
    keywords: [
      "dominant",
      "recessive",
      "alleles",
      "homozygous",
      "heterozygous",
    ],
  },
  {
    id: "bio-long-1",
    type: "long",
    question:
      "Describe the process of transcription in prokaryotes. Mention the role of RNA polymerase.",
    marks: 5,
    expectedAnswer:
      "Transcription involves initiation (RNA polymerase binds to promoter), elongation (RNA synthesis in 5' to 3' direction), and termination (at terminator sequences). RNA polymerase catalyzes RNA synthesis using DNA template.",
    difficulty: "hard",
    chapter: "Molecular Basis of Inheritance",
    topic: "Transcription",
    timeAllocation: 8,
    keywords: ["transcription", "RNA polymerase", "prokaryotes", "promoter"],
  },
];

// English Questions Database
const englishQuestions: CBSEQuestion[] = [
  {
    id: "eng-short-1",
    type: "short",
    question:
      'What is the central theme of the poem "My Mother at Sixty-six" by Kamala Das?',
    marks: 2,
    expectedAnswer:
      "The poem deals with the poet's fear of losing her aging mother and the pain of separation. It explores themes of love, loss, and the inevitability of death.",
    difficulty: "medium",
    chapter: "Flamingo",
    topic: "Poetry",
    timeAllocation: 3,
    keywords: ["Kamala Das", "mother", "aging", "separation"],
  },
  {
    id: "eng-short-2",
    type: "short",
    question:
      'How does the author describe the bangle makers of Firozabad in "Lost Spring"?',
    marks: 2,
    expectedAnswer:
      "The author describes them as trapped in a vicious cycle of poverty, working in hazardous conditions, and being exploited by middlemen and politicians.",
    difficulty: "medium",
    chapter: "Flamingo",
    topic: "Prose",
    timeAllocation: 3,
    keywords: ["bangle makers", "Firozabad", "poverty", "exploitation"],
  },
  {
    id: "eng-long-1",
    type: "long",
    question:
      'Discuss the character of Sophie in "Going Places". How does her fantasy world differ from reality?',
    marks: 6,
    expectedAnswer:
      "Sophie is a dreamer who creates elaborate fantasies about meeting Danny Casey and opening a boutique. Her fantasy world is glamorous and exciting, contrasting sharply with her mundane reality of working-class life.",
    difficulty: "hard",
    chapter: "Flamingo",
    topic: "Character Analysis",
    timeAllocation: 10,
    keywords: ["Sophie", "fantasy", "reality", "Danny Casey", "dreams"],
  },
];

// Economics Questions Database
const economicsQuestions: CBSEQuestion[] = [
  {
    id: "eco-mcq-1",
    type: "mcq",
    question: "The law of demand states that:",
    marks: 1,
    options: [
      { id: "A", text: "Price and quantity demanded are directly related" },
      { id: "B", text: "Price and quantity demanded are inversely related" },
      { id: "C", text: "Price and quantity supplied are directly related" },
      { id: "D", text: "Income and demand are inversely related" },
    ],
    correctAnswer: "B",
    difficulty: "easy",
    chapter: "Theory of Consumer Behaviour",
    topic: "Law of Demand",
    timeAllocation: 1,
    keywords: ["law of demand", "price", "quantity demanded"],
  },
  {
    id: "eco-short-1",
    type: "short",
    question: "Define price elasticity of demand. What are its determinants?",
    marks: 3,
    expectedAnswer:
      "Price elasticity of demand measures responsiveness of quantity demanded to changes in price. Determinants: nature of commodity, availability of substitutes, income level, time period.",
    difficulty: "medium",
    chapter: "Theory of Consumer Behaviour",
    topic: "Elasticity of Demand",
    timeAllocation: 4,
    keywords: ["price elasticity", "determinants", "substitutes", "income"],
  },
  {
    id: "eco-long-1",
    type: "long",
    question:
      "Explain the concept of producer equilibrium with the help of marginal revenue and marginal cost approach.",
    marks: 6,
    expectedAnswer:
      "Producer equilibrium occurs when MR = MC. At this point, profit is maximized. If MR > MC, producer should increase output. If MR < MC, producer should decrease output.",
    difficulty: "hard",
    chapter: "Theory of Producer Behaviour",
    topic: "Producer Equilibrium",
    timeAllocation: 10,
    keywords: [
      "producer equilibrium",
      "marginal revenue",
      "marginal cost",
      "profit maximization",
    ],
  },
];

// Business Studies Questions Database
const businessStudiesQuestions: CBSEQuestion[] = [
  {
    id: "bs-mcq-1",
    type: "mcq",
    question: "Which of the following is not a function of management?",
    marks: 1,
    options: [
      { id: "A", text: "Planning" },
      { id: "B", text: "Organizing" },
      { id: "C", text: "Cooperating" },
      { id: "D", text: "Controlling" },
    ],
    correctAnswer: "C",
    difficulty: "easy",
    chapter: "Nature and Significance of Management",
    topic: "Functions of Management",
    timeAllocation: 1,
    keywords: [
      "functions of management",
      "planning",
      "organizing",
      "controlling",
    ],
  },
  {
    id: "bs-short-1",
    type: "short",
    question: "Distinguish between delegation and decentralization.",
    marks: 3,
    expectedAnswer:
      "Delegation is transfer of authority from superior to subordinate for specific tasks. Decentralization is systematic delegation of authority throughout the organization.",
    difficulty: "medium",
    chapter: "Organizing",
    topic: "Delegation vs Decentralization",
    timeAllocation: 4,
    keywords: ["delegation", "decentralization", "authority", "organization"],
  },
];

// Accountancy Questions Database
const accountancyQuestions: CBSEQuestion[] = [
  {
    id: "acc-mcq-1",
    type: "mcq",
    question: "Goodwill is:",
    marks: 1,
    options: [
      { id: "A", text: "A tangible asset" },
      { id: "B", text: "An intangible asset" },
      { id: "C", text: "A current asset" },
      { id: "D", text: "A liability" },
    ],
    correctAnswer: "B",
    difficulty: "easy",
    chapter: "Partnership Accounts",
    topic: "Goodwill",
    timeAllocation: 1,
    keywords: ["goodwill", "intangible asset", "partnership"],
  },
  {
    id: "acc-long-1",
    type: "long",
    question:
      "Explain the methods of valuation of goodwill. Calculate goodwill by average profit method if profits for last 3 years are ₹50,000, ₹60,000, and ₹70,000.",
    marks: 8,
    expectedAnswer:
      "Methods: Average profit method, Super profit method, Capitalization method. Average profit = (50,000 + 60,000 + 70,000) ÷ 3 = ₹60,000. Goodwill = Average profit × Number of years purchase.",
    difficulty: "hard",
    chapter: "Partnership Accounts",
    topic: "Valuation of Goodwill",
    timeAllocation: 12,
    keywords: [
      "goodwill valuation",
      "average profit method",
      "super profit",
      "capitalization",
    ],
  },
];

// Question databases by subject
const questionDatabases: Record<string, CBSEQuestion[]> = {
  Physics: physicsQuestions,
  Chemistry: chemistryQuestions,
  Mathematics: mathematicsQuestions,
  Biology: biologyQuestions,
  English: englishQuestions,
  Economics: economicsQuestions,
  "Business Studies": businessStudiesQuestions,
  Accountancy: accountancyQuestions,
};

export function generateCBSETestPaper(
  subject: string,
  testId: string,
  pattern: {
    mcq: number;
    short: number;
    long: number;
  },
): CBSETestPaper {
  const questions = questionDatabases[subject] || [];

  // Filter questions by type
  const mcqQuestions = questions.filter((q) => q.type === "mcq");
  const shortQuestions = questions.filter((q) => q.type === "short");
  const longQuestions = questions.filter((q) => q.type === "long");

  // Randomly select questions
  const selectedMCQ = getRandomQuestions(mcqQuestions, pattern.mcq);
  const selectedShort = getRandomQuestions(shortQuestions, pattern.short);
  const selectedLong = getRandomQuestions(longQuestions, pattern.long);

  // Calculate total marks
  const totalMarks =
    selectedMCQ.reduce((sum, q) => sum + q.marks, 0) +
    selectedShort.reduce((sum, q) => sum + q.marks, 0) +
    selectedLong.reduce((sum, q) => sum + q.marks, 0);

  // Create sections
  const sections: CBSESection[] = [];

  if (selectedMCQ.length > 0) {
    sections.push({
      id: "section-a",
      name: "Section A - Multiple Choice Questions",
      instructions:
        "Choose the correct option for each question. Each question carries 1 mark.",
      questions: selectedMCQ,
      totalMarks: selectedMCQ.length,
    });
  }

  if (selectedShort.length > 0) {
    sections.push({
      id: "section-b",
      name: "Section B - Short Answer Questions",
      instructions:
        "Answer the following questions in 2-3 lines. Each question carries 2 marks.",
      questions: selectedShort,
      totalMarks: selectedShort.length * 2,
    });
  }

  if (selectedLong.length > 0) {
    sections.push({
      id: "section-c",
      name: "Section C - Long Answer Questions",
      instructions:
        "Answer the following questions in detail. Each question carries 5-6 marks.",
      questions: selectedLong,
      totalMarks: selectedLong.reduce((sum, q) => sum + q.marks, 0),
    });
  }

  return {
    id: testId,
    title: `CBSE Class 12 ${subject} - Full Test`,
    subject,
    duration: 180, // 3 hours
    totalMarks,
    sections,
    instructions: [
      "Read all instructions carefully before attempting the paper.",
      "All questions are compulsory.",
      "Use of calculator is not allowed.",
      "Draw neat and labeled diagrams wherever required.",
      "Write your answers in the space provided.",
    ],
    pattern: `MCQ (${pattern.mcq} × 1) + Short Answer (${pattern.short} × 2) + Long Answer (${pattern.long} × 5-6)`,
  };
}

function getRandomQuestions<T>(questions: T[], count: number): T[] {
  const shuffled = [...questions].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, questions.length));
}
