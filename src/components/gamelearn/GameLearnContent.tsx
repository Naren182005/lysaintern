import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/accessible-toast";
import {
  GraduationCap,
  Trophy,
  Target,
  BookOpen,
  Play,
  Clock,
  Star,
  Search,
  Filter,
  Award,
  Users,
  TrendingUp,
  ArrowLeft,
  ExternalLink,
  CheckCircle,
  Lock,
} from "lucide-react";

interface Lesson {
  id: string;
  title: string;
  description: string;
  subject: string;
  chapter: string;
  difficulty: "easy" | "medium" | "hard";
  duration: number;
  videoUrl: string;
  isCompleted?: boolean;
  progress?: number;
}

const GameLearnContent: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");
  const [currentView, setCurrentView] = useState<"home" | "subject" | "lesson">(
    "home",
  );
  const [selectedSubjectData, setSelectedSubjectData] = useState<any>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  // Comprehensive CBSE Class 12 Lessons Data for ALL subjects
  const lessons: Lesson[] = [
    // Physics Lessons (Science Stream)
    {
      id: "phy-1",
      title: "Electric Charges and Fields",
      description:
        "Understanding electric charges, Coulomb's law, and electric field concepts",
      subject: "physics",
      chapter: "Chapter 1",
      difficulty: "easy",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=x1-SibwIPM4",
      isCompleted: true,
      progress: 100,
    },
    {
      id: "phy-2",
      title: "Electrostatic Potential and Capacitance",
      description:
        "Learn about electric potential, potential difference, and capacitors",
      subject: "physics",
      chapter: "Chapter 2",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=ZrMw3HAM7a8",
      isCompleted: true,
      progress: 100,
    },
    {
      id: "phy-3",
      title: "Current Electricity",
      description:
        "Study electric current, resistance, and electrical circuits",
      subject: "physics",
      chapter: "Chapter 3",
      difficulty: "medium",
      duration: 55,
      videoUrl: "https://www.youtube.com/watch?v=mc979OhitAg",
      isCompleted: false,
      progress: 60,
    },
    {
      id: "phy-4",
      title: "Moving Charges and Magnetism",
      description:
        "Explore magnetic effects of current and electromagnetic induction",
      subject: "physics",
      chapter: "Chapter 4",
      difficulty: "hard",
      duration: 60,
      videoUrl: "https://www.youtube.com/watch?v=OoO5d5P0Jn4",
    },
    {
      id: "phy-5",
      title: "Magnetism and Matter",
      description:
        "Understanding magnetic properties of materials and Earth's magnetism",
      subject: "physics",
      chapter: "Chapter 5",
      difficulty: "medium",
      duration: 40,
      videoUrl: "https://www.youtube.com/watch?v=7CLP_5n5SuI",
    },
    {
      id: "phy-6",
      title: "Electromagnetic Induction",
      description:
        "Learn Faraday's law, Lenz's law, and electromagnetic induction",
      subject: "physics",
      chapter: "Chapter 6",
      difficulty: "hard",
      duration: 65,
      videoUrl: "https://www.youtube.com/watch?v=N7tIi71-AjA",
    },
    {
      id: "phy-7",
      title: "Alternating Current",
      description: "Study AC circuits, transformers, and power transmission",
      subject: "physics",
      chapter: "Chapter 7",
      difficulty: "hard",
      duration: 55,
      videoUrl: "https://www.youtube.com/watch?v=ep3D_LC2UzU",
    },
    {
      id: "phy-8",
      title: "Electromagnetic Waves",
      description: "Understanding electromagnetic spectrum and wave properties",
      subject: "physics",
      chapter: "Chapter 8",
      difficulty: "medium",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=FWCN_uI5ygY",
    },
    {
      id: "phy-9",
      title: "Ray Optics and Optical Instruments",
      description:
        "Learn about reflection, refraction, and optical instruments",
      subject: "physics",
      chapter: "Chapter 9",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=O-FvRyQOlbc",
    },
    {
      id: "phy-10",
      title: "Wave Optics",
      description: "Study interference, diffraction, and polarization of light",
      subject: "physics",
      chapter: "Chapter 10",
      difficulty: "hard",
      duration: 60,
      videoUrl: "https://www.youtube.com/watch?v=Iuv6hY6zsd0",
    },
    {
      id: "phy-11",
      title: "Dual Nature of Radiation and Matter",
      description:
        "Understanding photoelectric effect and de Broglie wavelength",
      subject: "physics",
      chapter: "Chapter 11",
      difficulty: "hard",
      duration: 55,
      videoUrl: "https://www.youtube.com/watch?v=h1D6Yq8vbXc",
    },
    {
      id: "phy-12",
      title: "Atoms",
      description: "Learn about atomic models and hydrogen spectrum",
      subject: "physics",
      chapter: "Chapter 12",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=yDh0OM8X5s4",
    },
    {
      id: "phy-13",
      title: "Nuclei",
      description:
        "Study nuclear physics, radioactivity, and nuclear reactions",
      subject: "physics",
      chapter: "Chapter 13",
      difficulty: "hard",
      duration: 60,
      videoUrl: "https://www.youtube.com/watch?v=3koQhWCCd_4",
    },
    {
      id: "phy-14",
      title: "Semiconductor Electronics",
      description: "Understanding diodes, transistors, and logic gates",
      subject: "physics",
      chapter: "Chapter 14",
      difficulty: "medium",
      duration: 55,
      videoUrl: "https://www.youtube.com/watch?v=33vbFFFn04k",
    },
    {
      id: "phy-15",
      title: "Communication Systems",
      description: "Learn about modulation, transmission, and communication",
      subject: "physics",
      chapter: "Chapter 15",
      difficulty: "medium",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=rQhzHdmno6c",
    },

    // Chemistry Lessons (Science Stream)
    {
      id: "chem-1",
      title: "The Solid State",
      description:
        "Understanding crystal structures, unit cells, and solid properties",
      subject: "chemistry",
      chapter: "Chapter 1",
      difficulty: "medium",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=TQQXOcMYubE",
    },
    {
      id: "chem-2",
      title: "Solutions",
      description:
        "Learn about concentration, colligative properties, and solutions",
      subject: "chemistry",
      chapter: "Chapter 2",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=9h2f1Bjr0p4",
    },
    {
      id: "chem-3",
      title: "Electrochemistry",
      description: "Study electrochemical cells, batteries, and electrolysis",
      subject: "chemistry",
      chapter: "Chapter 3",
      difficulty: "hard",
      duration: 55,
      videoUrl: "https://www.youtube.com/watch?v=StKxtXcbNdE",
    },
    {
      id: "chem-4",
      title: "Chemical Kinetics",
      description:
        "Understanding reaction rates, rate laws, and reaction mechanisms",
      subject: "chemistry",
      chapter: "Chapter 4",
      difficulty: "hard",
      duration: 60,
      videoUrl: "https://www.youtube.com/watch?v=0jbD1YQyAMU",
    },
    {
      id: "chem-5",
      title: "Surface Chemistry",
      description: "Learn about adsorption, catalysis, and colloids",
      subject: "chemistry",
      chapter: "Chapter 5",
      difficulty: "medium",
      duration: 40,
      videoUrl: "https://www.youtube.com/watch?v=IQX7RJMYVpM",
    },
    {
      id: "chem-6",
      title: "General Principles and Processes of Isolation of Elements",
      description: "Study metallurgy and extraction of metals",
      subject: "chemistry",
      chapter: "Chapter 6",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=Kp7hhQSYuQg",
    },
    {
      id: "chem-7",
      title: "The p-Block Elements",
      description: "Understanding group 15, 16, 17, and 18 elements",
      subject: "chemistry",
      chapter: "Chapter 7",
      difficulty: "hard",
      duration: 65,
      videoUrl: "https://www.youtube.com/watch?v=2RLJWfcrKIc",
    },
    {
      id: "chem-8",
      title: "The d- and f-Block Elements",
      description:
        "Learn about transition metals and inner transition elements",
      subject: "chemistry",
      chapter: "Chapter 8",
      difficulty: "hard",
      duration: 60,
      videoUrl: "https://www.youtube.com/watch?v=VuoO4MlWCuE",
    },
    {
      id: "chem-9",
      title: "Coordination Compounds",
      description: "Study coordination chemistry and complex compounds",
      subject: "chemistry",
      chapter: "Chapter 9",
      difficulty: "hard",
      duration: 55,
      videoUrl: "https://www.youtube.com/watch?v=QepJkF9ZhQI",
    },
    {
      id: "chem-10",
      title: "Haloalkanes and Haloarenes",
      description: "Understanding organic halogen compounds",
      subject: "chemistry",
      chapter: "Chapter 10",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=Hs6T8_CqGdE",
    },
    {
      id: "chem-11",
      title: "Alcohols, Phenols and Ethers",
      description: "Learn about alcohols, phenols, and ethers",
      subject: "chemistry",
      chapter: "Chapter 11",
      difficulty: "medium",
      duration: 55,
      videoUrl: "https://www.youtube.com/watch?v=4Wcc0_vvGQs",
    },
    {
      id: "chem-12",
      title: "Aldehydes, Ketones and Carboxylic Acids",
      description: "Study carbonyl compounds and carboxylic acids",
      subject: "chemistry",
      chapter: "Chapter 12",
      difficulty: "hard",
      duration: 60,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "chem-13",
      title: "Amines",
      description: "Understanding nitrogen-containing organic compounds",
      subject: "chemistry",
      chapter: "Chapter 13",
      difficulty: "medium",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "chem-14",
      title: "Biomolecules",
      description: "Learn about carbohydrates, proteins, and nucleic acids",
      subject: "chemistry",
      chapter: "Chapter 14",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=H8WJ2KENlK0",
    },
    {
      id: "chem-15",
      title: "Polymers",
      description: "Study synthetic and natural polymers",
      subject: "chemistry",
      chapter: "Chapter 15",
      difficulty: "easy",
      duration: 40,
      videoUrl: "https://www.youtube.com/watch?v=gMUEN7briRQ",
    },
    {
      id: "chem-16",
      title: "Chemistry in Everyday Life",
      description: "Understanding drugs, food chemistry, and cleansing agents",
      subject: "chemistry",
      chapter: "Chapter 16",
      difficulty: "easy",
      duration: 35,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },

    // Mathematics Lessons (Science Stream)
    {
      id: "math-1",
      title: "Relations and Functions",
      description:
        "Understanding types of relations, functions, and their properties",
      subject: "mathematics",
      chapter: "Chapter 1",
      difficulty: "easy",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=MdAWlxU7yQU",
    },
    {
      id: "math-2",
      title: "Inverse Trigonometric Functions",
      description:
        "Learn about inverse trigonometric functions and their properties",
      subject: "mathematics",
      chapter: "Chapter 2",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
    },
    {
      id: "math-3",
      title: "Matrices",
      description: "Study matrix operations, determinants, and applications",
      subject: "mathematics",
      chapter: "Chapter 3",
      difficulty: "medium",
      duration: 55,
      videoUrl: "https://www.youtube.com/watch?v=0oGJTQCy4cQ",
    },
    {
      id: "math-4",
      title: "Determinants",
      description:
        "Understanding determinants, their properties, and applications",
      subject: "mathematics",
      chapter: "Chapter 4",
      difficulty: "hard",
      duration: 60,
      videoUrl: "https://www.youtube.com/watch?v=Ip3X9LOh2dk",
    },
    {
      id: "math-5",
      title: "Continuity and Differentiability",
      description: "Learn about limits, continuity, and differentiation",
      subject: "mathematics",
      chapter: "Chapter 5",
      difficulty: "hard",
      duration: 65,
      videoUrl: "https://www.youtube.com/watch?v=S0_qX4VJhMQ",
    },
    {
      id: "math-6",
      title: "Application of Derivatives",
      description: "Study applications of derivatives in real-world problems",
      subject: "mathematics",
      chapter: "Chapter 6",
      difficulty: "hard",
      duration: 60,
      videoUrl: "https://www.youtube.com/watch?v=WUvTyaaNkzM",
    },
    {
      id: "math-7",
      title: "Integrals",
      description: "Understanding integration techniques and applications",
      subject: "mathematics",
      chapter: "Chapter 7",
      difficulty: "hard",
      duration: 70,
      videoUrl: "https://www.youtube.com/watch?v=rfG8ce4nNh0",
    },
    {
      id: "math-8",
      title: "Application of Integrals",
      description: "Learn about area calculation and integration applications",
      subject: "mathematics",
      chapter: "Chapter 8",
      difficulty: "medium",
      duration: 55,
      videoUrl: "https://www.youtube.com/watch?v=FnJqaIESC2s",
    },
    {
      id: "math-9",
      title: "Differential Equations",
      description: "Study differential equations and their solutions",
      subject: "mathematics",
      chapter: "Chapter 9",
      difficulty: "hard",
      duration: 65,
      videoUrl: "https://www.youtube.com/watch?v=p_di4Zn4wz4",
    },
    {
      id: "math-10",
      title: "Vector Algebra",
      description: "Understanding vectors, dot product, and cross product",
      subject: "mathematics",
      chapter: "Chapter 10",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=fNk_zzaMoSs",
    },
    {
      id: "math-11",
      title: "Three Dimensional Geometry",
      description: "Learn about 3D coordinate geometry and planes",
      subject: "mathematics",
      chapter: "Chapter 11",
      difficulty: "hard",
      duration: 60,
      videoUrl: "https://www.youtube.com/watch?v=hhFzJvaY__U",
    },
    {
      id: "math-12",
      title: "Linear Programming",
      description: "Study optimization problems and linear programming",
      subject: "mathematics",
      chapter: "Chapter 12",
      difficulty: "medium",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=Bzzqx1F23a8",
    },
    {
      id: "math-13",
      title: "Probability",
      description: "Understanding probability theory and distributions",
      subject: "mathematics",
      chapter: "Chapter 13",
      difficulty: "medium",
      duration: 55,
      videoUrl: "https://www.youtube.com/watch?v=uzkc-qNVoOk",
    },

    // Biology Lessons (Science Stream)
    {
      id: "bio-1",
      title: "Reproduction in Organisms",
      description: "Understanding modes of reproduction in living organisms",
      subject: "biology",
      chapter: "Chapter 1",
      difficulty: "easy",
      duration: 40,
      videoUrl: "https://www.youtube.com/watch?v=kMWxuF9YcQw",
    },
    {
      id: "bio-2",
      title: "Sexual Reproduction in Flowering Plants",
      description: "Learn about plant reproduction and fertilization",
      subject: "biology",
      chapter: "Chapter 2",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=BFjCInRA_u8",
    },
    {
      id: "bio-3",
      title: "Human Reproduction",
      description: "Study human reproductive system and processes",
      subject: "biology",
      chapter: "Chapter 3",
      difficulty: "medium",
      duration: 55,
      videoUrl: "https://www.youtube.com/watch?v=RFDatAXlLFU",
    },
    {
      id: "bio-4",
      title: "Reproductive Health",
      description: "Understanding reproductive health and family planning",
      subject: "biology",
      chapter: "Chapter 4",
      difficulty: "easy",
      duration: 35,
      videoUrl: "https://www.youtube.com/watch?v=QOVauhF-Q2o",
    },
    {
      id: "bio-5",
      title: "Principles of Inheritance and Variation",
      description: "Learn about genetics and heredity",
      subject: "biology",
      chapter: "Chapter 5",
      difficulty: "hard",
      duration: 65,
      videoUrl: "https://www.youtube.com/watch?v=CBezq1fFUEA",
    },
    {
      id: "bio-6",
      title: "Molecular Basis of Inheritance",
      description: "Study DNA, RNA, and protein synthesis",
      subject: "biology",
      chapter: "Chapter 6",
      difficulty: "hard",
      duration: 70,
      videoUrl: "https://www.youtube.com/watch?v=8kK2zwjRV0M",
    },
    {
      id: "bio-7",
      title: "Evolution",
      description: "Understanding evolutionary theory and evidence",
      subject: "biology",
      chapter: "Chapter 7",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=hOfRN0KihOU",
    },
    {
      id: "bio-8",
      title: "Human Health and Disease",
      description: "Learn about immunity and disease prevention",
      subject: "biology",
      chapter: "Chapter 8",
      difficulty: "medium",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=lXfEK8G8CUI",
    },
    {
      id: "bio-9",
      title: "Strategies for Enhancement in Food Production",
      description: "Study agricultural practices and biotechnology",
      subject: "biology",
      chapter: "Chapter 9",
      difficulty: "medium",
      duration: 40,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "bio-10",
      title: "Microbes in Human Welfare",
      description: "Understanding beneficial microorganisms",
      subject: "biology",
      chapter: "Chapter 10",
      difficulty: "easy",
      duration: 35,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "bio-11",
      title: "Biotechnology Principles and Processes",
      description: "Learn about genetic engineering and biotechnology",
      subject: "biology",
      chapter: "Chapter 11",
      difficulty: "hard",
      duration: 60,
      videoUrl: "https://www.youtube.com/watch?v=I9ArIJWYrEY",
    },
    {
      id: "bio-12",
      title: "Biotechnology and its Applications",
      description:
        "Study applications of biotechnology in medicine and agriculture",
      subject: "biology",
      chapter: "Chapter 12",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "bio-13",
      title: "Organisms and Populations",
      description: "Understanding ecology and population dynamics",
      subject: "biology",
      chapter: "Chapter 13",
      difficulty: "medium",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=GdAWmaSxNlY",
    },
    {
      id: "bio-14",
      title: "Ecosystem",
      description: "Learn about ecosystem structure and function",
      subject: "biology",
      chapter: "Chapter 14",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "bio-15",
      title: "Biodiversity and Conservation",
      description: "Study biodiversity patterns and conservation strategies",
      subject: "biology",
      chapter: "Chapter 15",
      difficulty: "easy",
      duration: 40,
      videoUrl: "https://www.youtube.com/watch?v=GlWNuzrqe7U",
    },
    {
      id: "bio-16",
      title: "Environmental Issues",
      description: "Understanding environmental problems and solutions",
      subject: "biology",
      chapter: "Chapter 16",
      difficulty: "easy",
      duration: 35,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },

    // Business Studies Lessons (Commerce Stream)
    {
      id: "bs-1",
      title: "Nature and Significance of Management",
      description: "Understanding management principles and functions",
      subject: "business-studies",
      chapter: "Chapter 1",
      difficulty: "easy",
      duration: 40,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "bs-2",
      title: "Principles of Management",
      description: "Learn about Fayol's and Taylor's principles",
      subject: "business-studies",
      chapter: "Chapter 2",
      difficulty: "medium",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "bs-3",
      title: "Business Environment",
      description: "Study internal and external business environment",
      subject: "business-studies",
      chapter: "Chapter 3",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "bs-4",
      title: "Planning",
      description: "Understanding planning process and types",
      subject: "business-studies",
      chapter: "Chapter 4",
      difficulty: "easy",
      duration: 35,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "bs-5",
      title: "Organising",
      description: "Learn about organizational structure and design",
      subject: "business-studies",
      chapter: "Chapter 5",
      difficulty: "medium",
      duration: 40,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "bs-6",
      title: "Staffing",
      description: "Study recruitment, selection, and training",
      subject: "business-studies",
      chapter: "Chapter 6",
      difficulty: "medium",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "bs-7",
      title: "Directing",
      description: "Understanding leadership, motivation, and communication",
      subject: "business-studies",
      chapter: "Chapter 7",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "bs-8",
      title: "Controlling",
      description: "Learn about control process and techniques",
      subject: "business-studies",
      chapter: "Chapter 8",
      difficulty: "easy",
      duration: 35,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "bs-9",
      title: "Financial Management",
      description: "Study financial planning and capital structure",
      subject: "business-studies",
      chapter: "Chapter 9",
      difficulty: "hard",
      duration: 55,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "bs-10",
      title: "Financial Markets",
      description: "Understanding money market and capital market",
      subject: "business-studies",
      chapter: "Chapter 10",
      difficulty: "medium",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "bs-11",
      title: "Marketing",
      description: "Learn about marketing mix and consumer protection",
      subject: "business-studies",
      chapter: "Chapter 11",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "bs-12",
      title: "Consumer Protection",
      description: "Study consumer rights and redressal mechanisms",
      subject: "business-studies",
      chapter: "Chapter 12",
      difficulty: "easy",
      duration: 40,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },

    // Accountancy Lessons (Commerce Stream)
    {
      id: "acc-1",
      title: "Accounting for Partnership Firms - Fundamentals",
      description: "Understanding partnership accounting basics",
      subject: "accountancy",
      chapter: "Chapter 1",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "acc-2",
      title: "Goodwill: Nature and Valuation",
      description: "Learn about goodwill calculation and methods",
      subject: "accountancy",
      chapter: "Chapter 2",
      difficulty: "hard",
      duration: 60,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "acc-3",
      title: "Change in Profit Sharing Ratio",
      description: "Study adjustments in partnership profit sharing",
      subject: "accountancy",
      chapter: "Chapter 3",
      difficulty: "hard",
      duration: 55,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "acc-4",
      title: "Admission of a Partner",
      description: "Understanding new partner admission process",
      subject: "accountancy",
      chapter: "Chapter 4",
      difficulty: "hard",
      duration: 65,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "acc-5",
      title: "Retirement/Death of a Partner",
      description: "Learn about partner retirement and death settlements",
      subject: "accountancy",
      chapter: "Chapter 5",
      difficulty: "hard",
      duration: 60,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "acc-6",
      title: "Dissolution of Partnership Firm",
      description: "Study partnership dissolution procedures",
      subject: "accountancy",
      chapter: "Chapter 6",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "acc-7",
      title: "Accounting for Share Capital",
      description: "Understanding company share capital accounting",
      subject: "accountancy",
      chapter: "Chapter 7",
      difficulty: "hard",
      duration: 65,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "acc-8",
      title: "Issue of Debentures",
      description: "Learn about debenture issue and redemption",
      subject: "accountancy",
      chapter: "Chapter 8",
      difficulty: "hard",
      duration: 60,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "acc-9",
      title: "Financial Statements of a Company",
      description: "Study company financial statement preparation",
      subject: "accountancy",
      chapter: "Chapter 9",
      difficulty: "hard",
      duration: 70,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "acc-10",
      title: "Financial Statement Analysis",
      description: "Understanding ratio analysis and interpretation",
      subject: "accountancy",
      chapter: "Chapter 10",
      difficulty: "medium",
      duration: 55,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },

    // Economics Lessons (Commerce/Arts Stream)
    {
      id: "eco-1",
      title: "Introduction to Microeconomics",
      description: "Understanding basic economic concepts and problems",
      subject: "economics",
      chapter: "Chapter 1",
      difficulty: "easy",
      duration: 40,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eco-2",
      title: "Theory of Consumer Behaviour",
      description: "Learn about utility analysis and demand theory",
      subject: "economics",
      chapter: "Chapter 2",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eco-3",
      title: "Production and Costs",
      description: "Study production function and cost analysis",
      subject: "economics",
      chapter: "Chapter 3",
      difficulty: "hard",
      duration: 55,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eco-4",
      title: "Theory of Firm under Perfect Competition",
      description: "Understanding perfect competition market structure",
      subject: "economics",
      chapter: "Chapter 4",
      difficulty: "medium",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eco-5",
      title: "Market Equilibrium",
      description: "Learn about market equilibrium and price determination",
      subject: "economics",
      chapter: "Chapter 5",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eco-6",
      title: "Non-competitive Markets",
      description: "Study monopoly, oligopoly, and monopolistic competition",
      subject: "economics",
      chapter: "Chapter 6",
      difficulty: "hard",
      duration: 60,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eco-7",
      title: "Introduction to Macroeconomics",
      description: "Understanding macroeconomic concepts and aggregates",
      subject: "economics",
      chapter: "Chapter 7",
      difficulty: "easy",
      duration: 40,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eco-8",
      title: "National Income Accounting",
      description: "Learn about GDP, GNP, and national income calculation",
      subject: "economics",
      chapter: "Chapter 8",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eco-9",
      title: "Money and Banking",
      description: "Study money supply, banking, and monetary policy",
      subject: "economics",
      chapter: "Chapter 9",
      difficulty: "medium",
      duration: 55,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eco-10",
      title: "Determination of Income and Employment",
      description: "Understanding Keynesian theory and multiplier",
      subject: "economics",
      chapter: "Chapter 10",
      difficulty: "hard",
      duration: 60,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eco-11",
      title: "Government Budget and the Economy",
      description: "Learn about fiscal policy and government budget",
      subject: "economics",
      chapter: "Chapter 11",
      difficulty: "medium",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eco-12",
      title: "Balance of Payments",
      description: "Study international trade and balance of payments",
      subject: "economics",
      chapter: "Chapter 12",
      difficulty: "medium",
      duration: 50,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },

    // English Lessons (All Streams)
    {
      id: "eng-1",
      title: "Flamingo - The Last Lesson",
      description:
        "Understanding Alphonse Daudet's story about linguistic chauvinism",
      subject: "english",
      chapter: "Chapter 1",
      difficulty: "easy",
      duration: 40,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eng-2",
      title: "Flamingo - Lost Spring",
      description: "Learn about Anees Jung's essay on child labor",
      subject: "english",
      chapter: "Chapter 2",
      difficulty: "medium",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eng-3",
      title: "Flamingo - Deep Water",
      description: "Study William Douglas's autobiographical account",
      subject: "english",
      chapter: "Chapter 3",
      difficulty: "easy",
      duration: 35,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eng-4",
      title: "Flamingo - The Rattrap",
      description: "Understanding Selma Lagerlöf's story about human dignity",
      subject: "english",
      chapter: "Chapter 4",
      difficulty: "medium",
      duration: 40,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eng-5",
      title: "Flamingo - Indigo",
      description:
        "Learn about Louis Fischer's account of Gandhi's Champaran movement",
      subject: "english",
      chapter: "Chapter 5",
      difficulty: "medium",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eng-6",
      title: "Vistas - The Third Level",
      description: "Study Jack Finney's science fiction story",
      subject: "english",
      chapter: "Chapter 6",
      difficulty: "medium",
      duration: 35,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eng-7",
      title: "Vistas - The Tiger King",
      description: "Understanding Kalki's satirical story",
      subject: "english",
      chapter: "Chapter 7",
      difficulty: "easy",
      duration: 40,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
    {
      id: "eng-8",
      title: "Vistas - The Enemy",
      description: "Learn about Pearl S. Buck's story of humanity",
      subject: "english",
      chapter: "Chapter 8",
      difficulty: "medium",
      duration: 45,
      videoUrl: "https://www.youtube.com/watch?v=Nt_Q_xlhQZs",
    },
  ];

  // Filter lessons based on search and filters
  const filteredLessons = lessons.filter((lesson) => {
    const matchesSearch =
      lesson.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lesson.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject =
      selectedSubject === "all" || lesson.subject === selectedSubject;
    const matchesDifficulty =
      selectedDifficulty === "all" || lesson.difficulty === selectedDifficulty;

    return matchesSearch && matchesSubject && matchesDifficulty;
  });

  // Group lessons by subject
  const lessonsBySubject = {
    physics: filteredLessons.filter((l) => l.subject === "physics"),
    chemistry: filteredLessons.filter((l) => l.subject === "chemistry"),
    mathematics: filteredLessons.filter((l) => l.subject === "mathematics"),
    biology: filteredLessons.filter((l) => l.subject === "biology"),
    "business-studies": filteredLessons.filter(
      (l) => l.subject === "business-studies",
    ),
    accountancy: filteredLessons.filter((l) => l.subject === "accountancy"),
    economics: filteredLessons.filter((l) => l.subject === "economics"),
    english: filteredLessons.filter((l) => l.subject === "english"),
  };

  const getSubjectIcon = (subject: string) => {
    switch (subject) {
      case "physics":
        return "⚛️";
      case "chemistry":
        return "🧪";
      case "mathematics":
        return "🧮";
      case "biology":
        return "🧬";
      case "business-studies":
        return "💼";
      case "accountancy":
        return "📊";
      case "economics":
        return "📈";
      case "english":
        return "📚";
      default:
        return "📖";
    }
  };

  const getSubjectColor = (subject: string) => {
    switch (subject) {
      case "physics":
        return "from-blue-500 to-blue-600";
      case "chemistry":
        return "from-green-500 to-green-600";
      case "mathematics":
        return "from-purple-500 to-purple-600";
      case "biology":
        return "from-emerald-500 to-emerald-600";
      case "business-studies":
        return "from-orange-500 to-orange-600";
      case "accountancy":
        return "from-red-500 to-red-600";
      case "economics":
        return "from-yellow-500 to-yellow-600";
      case "english":
        return "from-pink-500 to-pink-600";
      default:
        return "from-gray-500 to-gray-600";
    }
  };

  const features = [
    {
      icon: <Target className="w-6 h-6 text-green-500" />,
      title: "Level Up System",
      description: "Gain XP and level up as you master new concepts",
      color: "from-green-400 to-teal-500",
    },
    {
      icon: <BookOpen className="w-6 h-6 text-blue-500" />,
      title: "Interactive Tests",
      description: "Take comprehensive tests to evaluate your knowledge",
      color: "from-blue-400 to-purple-500",
    },
    {
      icon: <Users className="w-6 h-6 text-purple-500" />,
      title: "Personalized Learning",
      description: "AI-powered recommendations based on your progress",
      color: "from-purple-400 to-pink-500",
    },
  ];

  const subjects = [
    {
      name: "Physics",
      icon: "⚛️",
      lessons: lessonsBySubject.physics.length,
      color: "from-blue-500 to-blue-600",
      description: "Master fundamental physics concepts",
      subject: "physics",
    },
    {
      name: "Chemistry",
      icon: "🧪",
      lessons: lessonsBySubject.chemistry.length,
      color: "from-green-500 to-green-600",
      description: "Explore chemical reactions and compounds",
      subject: "chemistry",
    },
    {
      name: "Mathematics",
      icon: "🧮",
      lessons: lessonsBySubject.mathematics.length,
      color: "from-purple-500 to-purple-600",
      description: "Solve complex mathematical problems",
      subject: "mathematics",
    },
    {
      name: "Biology",
      icon: "🧬",
      lessons: lessonsBySubject.biology.length,
      color: "from-emerald-500 to-emerald-600",
      description: "Understand life sciences and living organisms",
      subject: "biology",
    },
    {
      name: "Business Studies",
      icon: "💼",
      lessons: lessonsBySubject["business-studies"].length,
      color: "from-orange-500 to-orange-600",
      description: "Learn business management and entrepreneurship",
      subject: "business-studies",
    },
    {
      name: "Accountancy",
      icon: "📊",
      lessons: lessonsBySubject.accountancy.length,
      color: "from-red-500 to-red-600",
      description: "Master financial accounting and analysis",
      subject: "accountancy",
    },
    {
      name: "Economics",
      icon: "📈",
      lessons: lessonsBySubject.economics.length,
      color: "from-yellow-500 to-yellow-600",
      description: "Understand economic principles and markets",
      subject: "economics",
    },
    {
      name: "English",
      icon: "📚",
      lessons: lessonsBySubject.english.length,
      color: "from-pink-500 to-pink-600",
      description: "Enhance language and literature skills",
      subject: "english",
    },
  ];

  const handleSubjectClick = (subjectKey: string) => {
    const subjectData = subjects.find((s) => s.subject === subjectKey);
    const subjectLessons = lessons.filter((l) => l.subject === subjectKey);

    setSelectedSubjectData({
      ...subjectData,
      lessons: subjectLessons,
    });
    setCurrentView("subject");
    toast.success(`Exploring ${subjectData?.name} lessons`);
  };

  const handleLessonClick = (lesson: Lesson) => {
    setSelectedLesson(lesson);
    setCurrentView("lesson");
    toast.success(`Opening: ${lesson.title}`);
  };

  const handleBackToHome = () => {
    setCurrentView("home");
    setSelectedSubjectData(null);
    setSelectedLesson(null);
  };

  const handleBackToSubject = () => {
    setCurrentView("subject");
    setSelectedLesson(null);
  };

  const openVideoLesson = (videoUrl: string) => {
    window.open(videoUrl, "_blank");
    toast.success("Opening video lesson in new tab");
  };

  const handleContinueLearning = () => {
    // Find the first incomplete lesson or the first lesson
    const incompleteLesson = lessons.find((l) => !l.isCompleted) || lessons[0];
    if (incompleteLesson) {
      handleLessonClick(incompleteLesson);
    } else {
      toast.info("All lessons completed! Great job!");
    }
  };

  const handleTakePracticeTest = () => {
    navigate("/mcq-test");
    toast.success("Redirecting to practice test");
  };

  const handleStartJourney = () => {
    handleContinueLearning();
  };

  const handleMarkComplete = (lessonId: string) => {
    // In a real app, this would update the backend
    toast.success("Lesson marked as complete! 🎉");
    // You could update local state here if needed
  };

  // Render lesson detail view
  const renderLessonView = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          onClick={handleBackToSubject}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to {selectedSubjectData?.name}
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div
          className={`h-32 bg-gradient-to-r ${selectedSubjectData?.color} flex items-center justify-center`}
        >
          <div className="text-center text-white">
            <div className="text-4xl mb-2">{selectedSubjectData?.icon}</div>
            <h1 className="text-2xl font-bold">{selectedLesson?.title}</h1>
          </div>
        </div>
        <CardContent className="p-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold mb-2">Lesson Details</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Chapter:</span>
                  <span className="font-medium">{selectedLesson?.chapter}</span>
                </div>
                <div className="flex justify-between">
                  <span>Duration:</span>
                  <span className="font-medium">
                    {selectedLesson?.duration} minutes
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Difficulty:</span>
                  <Badge
                    className={`${
                      selectedLesson?.difficulty === "easy"
                        ? "bg-green-100 text-green-800"
                        : selectedLesson?.difficulty === "medium"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-red-100 text-red-800"
                    }`}
                  >
                    {selectedLesson?.difficulty}
                  </Badge>
                </div>
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-sm text-gray-600 mb-4">
                {selectedLesson?.description}
              </p>
              <div className="space-y-2">
                <Button
                  onClick={() =>
                    openVideoLesson(selectedLesson?.videoUrl || "")
                  }
                  className="w-full bg-red-600 hover:bg-red-700"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Watch on YouTube
                </Button>
                <Button
                  onClick={() => handleMarkComplete(selectedLesson?.id || "")}
                  variant="outline"
                  className="w-full"
                >
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Mark as Complete
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  // Render subject detail view
  const renderSubjectView = () => (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          onClick={handleBackToHome}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Button>
      </div>

      <Card className="overflow-hidden">
        <div
          className={`h-32 bg-gradient-to-r ${selectedSubjectData?.color} flex items-center justify-center`}
        >
          <div className="text-center text-white">
            <div className="text-6xl mb-2">{selectedSubjectData?.icon}</div>
            <h1 className="text-3xl font-bold">{selectedSubjectData?.name}</h1>
            <p className="opacity-90">
              {selectedSubjectData?.lessons?.length} Lessons Available
            </p>
          </div>
        </div>
        <CardContent className="p-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-2">About this Subject</h3>
            <p className="text-gray-600">{selectedSubjectData?.description}</p>
          </div>

          <div className="grid gap-4">
            <h3 className="text-lg font-semibold">Lessons</h3>
            {selectedSubjectData?.lessons?.map(
              (lesson: Lesson, index: number) => (
                <Card
                  key={lesson.id}
                  className="hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => handleLessonClick(lesson)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-sm font-medium text-blue-600">
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-medium">{lesson.title}</h4>
                          <p className="text-sm text-gray-600">
                            {lesson.chapter} • {lesson.duration} min
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge
                          className={`${
                            lesson.difficulty === "easy"
                              ? "bg-green-100 text-green-800"
                              : lesson.difficulty === "medium"
                                ? "bg-yellow-100 text-yellow-800"
                                : "bg-red-100 text-red-800"
                          }`}
                        >
                          {lesson.difficulty}
                        </Badge>
                        {lesson.isCompleted ? (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        ) : (
                          <Lock className="w-5 h-5 text-gray-400" />
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ),
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  // Render home view - Minimalist & Clean
  const renderHomeView = () => (
    <div className="space-y-8">
      {/* Hero Section - Simplified */}
      <div className="text-center space-y-6">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
            <GraduationCap className="w-8 h-8 text-white" />
          </div>
        </div>

        <div className="space-y-3">
          <h1 className="text-4xl font-bold text-gray-900">GameLearn</h1>
          <p className="text-gray-600 text-lg max-w-md mx-auto">
            Master CBSE Class 12 with interactive lessons
          </p>
        </div>

        {/* Quick Stats */}
        <div className="flex justify-center gap-8 py-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">12</div>
            <div className="text-sm text-gray-500">Tests</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {lessons.length}
            </div>
            <div className="text-sm text-gray-500">Lessons</div>
          </div>
        </div>
      </div>

      {/* Action Buttons - Simplified */}
      <div className="flex gap-3 justify-center">
        <Button
          onClick={handleContinueLearning}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl"
        >
          <Play className="mr-2 h-4 w-4" />
          Continue
        </Button>
        <Button
          onClick={handleTakePracticeTest}
          variant="outline"
          className="px-6 py-3 rounded-xl border-2"
        >
          <Trophy className="mr-2 h-4 w-4" />
          Test
        </Button>
      </div>

      {/* Subjects Grid - Clean & Minimal */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-900 text-center">
          Choose Your Subject
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {subjects.slice(0, 8).map((subject, index) => (
            <Card
              key={index}
              className="group hover:shadow-lg transition-all duration-200 cursor-pointer border-2 hover:border-blue-200"
              onClick={() => handleSubjectClick(subject.subject)}
            >
              <CardContent className="p-4 text-center">
                <div className="text-3xl mb-2">{subject.icon}</div>
                <h3 className="font-semibold text-sm text-gray-900 mb-1">
                  {subject.name}
                </h3>
                <p className="text-xs text-gray-500">
                  {subject.lessons} lessons
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );

  // Main render function that switches between views
  return (
    <div className="min-h-screen">
      {currentView === "home" && renderHomeView()}
      {currentView === "subject" && renderSubjectView()}
      {currentView === "lesson" && renderLessonView()}
    </div>
  );
};

export default GameLearnContent;
