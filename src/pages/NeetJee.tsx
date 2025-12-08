import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  Target,
  TrendingUp,
  Award,
  Calendar,
  Users,
  Star,
  CheckCircle,
  Play,
  Download,
  FileText,
  BarChart3,
  Brain,
  Zap,
  Trophy,
  Medal,
  Timer,
  AlertCircle,
  BookMarked,
  GraduationCap,
  Lightbulb,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import DomainSelection from "@/components/forms/DomainSelection";
import LessonSelection from "@/components/learning/LessonSelection";
import VideoPlayer from "@/components/learning/VideoPlayer";
import ExamCountdown from "@/components/exam/ExamCountdown";
import LessonChecklist from "@/components/learning/LessonChecklist";
import { useUser } from "@/contexts/UserContext";
import { useOnlineMode } from "@/contexts/OnlineModeContext";
import Layout from "@/components/layout/Layout";
import { toast } from "@/components/ui/accessible-toast";
import AITestScheduler from "@/components/planning/AITestScheduler";
import StrengthWeaknessAnalysis from "@/components/analytics/StrengthWeaknessAnalysis";
import { useStudyStreak } from "@/hooks/useStudyStreak";
import { gsap, useGSAP } from "@/utils/gsapAnimations";
import AnimatedCard from "@/components/animations/AnimatedCard";
import AnimatedButton from "@/components/animations/AnimatedButton";
import AnimatedPage from "@/components/animations/AnimatedPage";
import {
  ShinyText,
  ScrollReveal,
  ClickSpark,
  DecayCard,
  EnhancedHover,
  FloatingElements,
  ParticleBackground,
  MorphingBorder,
} from "@/components/effects";

// Define the steps of the NEET/JEE learner flow
type LearnerStep =
  | "domain"
  | "subject"
  | "lessons"
  | "video"
  | "test"
  | "offline"
  | "dashboard"
  | "checklist"
  | "analytics"
  | "study-plan"
  | "mock-tests"
  | "resources"
  | "ai-scheduler"
  | "strength-analysis";

interface SelectedLesson {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  duration: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
}

// Define NEET/JEE specific domains
export const NEET_JEE_DOMAINS = {
  NEET: "neet",
  JEE: "jee",
};

// Enhanced subjects with comprehensive content
export const NEET_JEE_SUBJECTS = {
  [NEET_JEE_DOMAINS.NEET]: [
    {
      id: "physics",
      name: "Physics",
      icon: "⚛️",
      weightage: "25%",
      totalChapters: 29,
      difficulty: "High",
      topics: [
        "Mechanics (Laws of Motion, Work Energy Power)",
        "Thermodynamics (Heat Transfer, Kinetic Theory)",
        "Optics (Ray Optics, Wave Optics)",
        "Electricity & Magnetism (Current, EMI)",
        "Modern Physics (Atoms, Nuclei)",
        "Oscillations & Waves",
        "Gravitation",
        "Properties of Matter",
        "Electronic Devices",
      ],
      chapters: [
        { name: "Physical World", weightage: "1%", difficulty: "Easy" },
        { name: "Units and Measurements", weightage: "2%", difficulty: "Easy" },
        {
          name: "Motion in Straight Line",
          weightage: "3%",
          difficulty: "Medium",
        },
        { name: "Motion in Plane", weightage: "3%", difficulty: "Medium" },
        { name: "Laws of Motion", weightage: "4%", difficulty: "Medium" },
        { name: "Work Energy Power", weightage: "4%", difficulty: "High" },
        { name: "Rotational Motion", weightage: "3%", difficulty: "High" },
        { name: "Gravitation", weightage: "3%", difficulty: "Medium" },
        {
          name: "Mechanical Properties",
          weightage: "2%",
          difficulty: "Medium",
        },
        { name: "Thermal Properties", weightage: "2%", difficulty: "Medium" },
        { name: "Thermodynamics", weightage: "3%", difficulty: "High" },
        { name: "Kinetic Theory", weightage: "2%", difficulty: "Medium" },
        { name: "Oscillations", weightage: "3%", difficulty: "Medium" },
        { name: "Waves", weightage: "3%", difficulty: "Medium" },
        { name: "Electric Charges", weightage: "4%", difficulty: "High" },
        { name: "Electric Potential", weightage: "3%", difficulty: "High" },
        { name: "Capacitance", weightage: "2%", difficulty: "Medium" },
        { name: "Current Electricity", weightage: "4%", difficulty: "High" },
        { name: "Magnetic Effects", weightage: "3%", difficulty: "High" },
        { name: "Magnetism", weightage: "2%", difficulty: "Medium" },
        {
          name: "Electromagnetic Induction",
          weightage: "4%",
          difficulty: "High",
        },
        { name: "AC Circuits", weightage: "3%", difficulty: "High" },
        { name: "EM Waves", weightage: "2%", difficulty: "Medium" },
        { name: "Ray Optics", weightage: "4%", difficulty: "Medium" },
        { name: "Wave Optics", weightage: "3%", difficulty: "High" },
        { name: "Dual Nature", weightage: "2%", difficulty: "High" },
        { name: "Atoms", weightage: "2%", difficulty: "Medium" },
        { name: "Nuclei", weightage: "3%", difficulty: "Medium" },
        { name: "Semiconductor", weightage: "2%", difficulty: "Medium" },
      ],
      channels: [
        "Physics Wallah",
        "Unacademy NEET",
        "VEDANTU NEET",
        "Khan Academy",
      ],
      books: ["HC Verma", "DC Pandey", "Resnick Halliday", "NCERT Physics"],
      mockTests: 45,
      practiceQuestions: 2500,
    },
    {
      id: "chemistry",
      name: "Chemistry",
      icon: "🧪",
      weightage: "25%",
      totalChapters: 30,
      difficulty: "Medium",
      topics: [
        "Physical Chemistry (Atomic Structure, Chemical Bonding)",
        "Organic Chemistry (Hydrocarbons, Biomolecules)",
        "Inorganic Chemistry (Periodic Table, Coordination)",
      ],
      chapters: [
        { name: "Some Basic Concepts", weightage: "2%", difficulty: "Easy" },
        { name: "Structure of Atom", weightage: "3%", difficulty: "Medium" },
        {
          name: "Classification of Elements",
          weightage: "2%",
          difficulty: "Medium",
        },
        { name: "Chemical Bonding", weightage: "4%", difficulty: "High" },
        { name: "States of Matter", weightage: "2%", difficulty: "Medium" },
        { name: "Thermodynamics", weightage: "3%", difficulty: "High" },
        { name: "Equilibrium", weightage: "3%", difficulty: "High" },
        { name: "Redox Reactions", weightage: "2%", difficulty: "Medium" },
        { name: "Hydrogen", weightage: "1%", difficulty: "Easy" },
        { name: "s-Block Elements", weightage: "2%", difficulty: "Medium" },
        { name: "p-Block Elements", weightage: "4%", difficulty: "High" },
        {
          name: "Organic Chemistry Basics",
          weightage: "3%",
          difficulty: "Medium",
        },
        { name: "Hydrocarbons", weightage: "4%", difficulty: "High" },
        {
          name: "Environmental Chemistry",
          weightage: "1%",
          difficulty: "Easy",
        },
        { name: "Solid State", weightage: "2%", difficulty: "Medium" },
        { name: "Solutions", weightage: "3%", difficulty: "High" },
        { name: "Electrochemistry", weightage: "3%", difficulty: "High" },
        { name: "Chemical Kinetics", weightage: "3%", difficulty: "High" },
        { name: "Surface Chemistry", weightage: "2%", difficulty: "Medium" },
        { name: "d-Block Elements", weightage: "3%", difficulty: "High" },
        { name: "f-Block Elements", weightage: "1%", difficulty: "Medium" },
        { name: "Coordination Compounds", weightage: "3%", difficulty: "High" },
        { name: "Haloalkanes", weightage: "3%", difficulty: "Medium" },
        { name: "Alcohols Phenols", weightage: "3%", difficulty: "Medium" },
        { name: "Aldehydes Ketones", weightage: "3%", difficulty: "High" },
        { name: "Carboxylic Acids", weightage: "2%", difficulty: "Medium" },
        { name: "Amines", weightage: "2%", difficulty: "Medium" },
        { name: "Biomolecules", weightage: "4%", difficulty: "High" },
        { name: "Polymers", weightage: "2%", difficulty: "Medium" },
        {
          name: "Chemistry in Everyday Life",
          weightage: "2%",
          difficulty: "Easy",
        },
      ],
      channels: ["Physics Wallah", "Unacademy NEET", "BYJU'S NEET", "Vedantu"],
      books: ["NCERT Chemistry", "OP Tandon", "MS Chauhan", "VK Jaiswal"],
      mockTests: 40,
      practiceQuestions: 2200,
    },
    {
      id: "biology",
      name: "Biology",
      icon: "🧬",
      weightage: "50%",
      totalChapters: 38,
      difficulty: "Medium",
      topics: [
        "Botany (Plant Kingdom, Photosynthesis, Plant Reproduction)",
        "Zoology (Animal Kingdom, Human Physiology, Reproduction)",
        "Genetics & Evolution",
        "Ecology & Environment",
        "Biotechnology",
      ],
      chapters: [
        // Class 11 Botany
        { name: "Living World", weightage: "2%", difficulty: "Easy" },
        {
          name: "Biological Classification",
          weightage: "3%",
          difficulty: "Medium",
        },
        { name: "Plant Kingdom", weightage: "4%", difficulty: "High" },
        {
          name: "Morphology of Flowering Plants",
          weightage: "3%",
          difficulty: "Medium",
        },
        {
          name: "Anatomy of Flowering Plants",
          weightage: "3%",
          difficulty: "Medium",
        },
        { name: "Cell: Unit of Life", weightage: "4%", difficulty: "High" },
        { name: "Biomolecules", weightage: "3%", difficulty: "High" },
        { name: "Cell Cycle", weightage: "2%", difficulty: "Medium" },
        { name: "Transport in Plants", weightage: "3%", difficulty: "High" },
        { name: "Mineral Nutrition", weightage: "2%", difficulty: "Medium" },
        { name: "Photosynthesis", weightage: "4%", difficulty: "High" },
        { name: "Respiration in Plants", weightage: "3%", difficulty: "High" },
        { name: "Plant Growth", weightage: "2%", difficulty: "Medium" },
        // Class 11 Zoology
        { name: "Animal Kingdom", weightage: "4%", difficulty: "High" },
        {
          name: "Structural Organisation",
          weightage: "2%",
          difficulty: "Medium",
        },
        { name: "Digestion", weightage: "3%", difficulty: "High" },
        { name: "Breathing", weightage: "3%", difficulty: "High" },
        { name: "Body Fluids", weightage: "3%", difficulty: "High" },
        { name: "Excretory Products", weightage: "3%", difficulty: "High" },
        { name: "Locomotion", weightage: "2%", difficulty: "Medium" },
        { name: "Neural Control", weightage: "4%", difficulty: "High" },
        { name: "Chemical Coordination", weightage: "3%", difficulty: "High" },
        // Class 12 Botany
        {
          name: "Reproduction in Organisms",
          weightage: "2%",
          difficulty: "Medium",
        },
        {
          name: "Sexual Reproduction in Plants",
          weightage: "3%",
          difficulty: "High",
        },
        { name: "Human Reproduction", weightage: "4%", difficulty: "High" },
        { name: "Reproductive Health", weightage: "2%", difficulty: "Medium" },
        { name: "Heredity", weightage: "4%", difficulty: "High" },
        { name: "Molecular Basis", weightage: "4%", difficulty: "High" },
        { name: "Evolution", weightage: "3%", difficulty: "High" },
        { name: "Human Health", weightage: "3%", difficulty: "High" },
        {
          name: "Microbes in Human Welfare",
          weightage: "2%",
          difficulty: "Medium",
        },
        {
          name: "Biotechnology Principles",
          weightage: "3%",
          difficulty: "High",
        },
        {
          name: "Biotechnology Applications",
          weightage: "2%",
          difficulty: "Medium",
        },
        {
          name: "Organisms and Populations",
          weightage: "2%",
          difficulty: "Medium",
        },
        { name: "Ecosystem", weightage: "3%", difficulty: "High" },
        { name: "Biodiversity", weightage: "3%", difficulty: "High" },
        { name: "Environmental Issues", weightage: "2%", difficulty: "Medium" },
      ],
      channels: ["Physics Wallah", "VEDANTU NEET", "Unacademy NEET", "Etoos"],
      books: [
        "NCERT Biology",
        "Trueman Biology",
        "MTG Biology",
        "Pradeep Biology",
      ],
      mockTests: 50,
      practiceQuestions: 3000,
    },
  ],
  [NEET_JEE_DOMAINS.JEE]: [
    {
      id: "physics",
      name: "Physics",
      icon: "⚛️",
      weightage: "33.33%",
      totalChapters: 25,
      difficulty: "High",
      topics: [
        "Mechanics (Kinematics, Dynamics, Rotational Motion)",
        "Waves & Oscillations (SHM, Sound Waves)",
        "Thermodynamics (Heat Engines, Entropy)",
        "Electromagnetism (Electric Field, Magnetic Field, EMI)",
        "Modern Physics (Photoelectric Effect, Atomic Structure)",
        "Optics (Geometrical & Physical)",
      ],
      chapters: [
        { name: "Units and Measurements", weightage: "2%", difficulty: "Easy" },
        { name: "Kinematics", weightage: "5%", difficulty: "Medium" },
        { name: "Laws of Motion", weightage: "5%", difficulty: "High" },
        { name: "Work Energy Power", weightage: "6%", difficulty: "High" },
        { name: "Rotational Motion", weightage: "5%", difficulty: "High" },
        { name: "Gravitation", weightage: "4%", difficulty: "Medium" },
        { name: "Properties of Matter", weightage: "3%", difficulty: "Medium" },
        {
          name: "Heat and Thermodynamics",
          weightage: "5%",
          difficulty: "High",
        },
        {
          name: "Kinetic Theory of Gases",
          weightage: "3%",
          difficulty: "Medium",
        },
        { name: "Oscillations", weightage: "4%", difficulty: "High" },
        { name: "Waves", weightage: "4%", difficulty: "High" },
        { name: "Electrostatics", weightage: "6%", difficulty: "High" },
        { name: "Current Electricity", weightage: "5%", difficulty: "High" },
        { name: "Magnetic Effects", weightage: "5%", difficulty: "High" },
        { name: "Magnetism", weightage: "3%", difficulty: "Medium" },
        {
          name: "Electromagnetic Induction",
          weightage: "6%",
          difficulty: "High",
        },
        { name: "AC Circuits", weightage: "4%", difficulty: "High" },
        { name: "EM Waves", weightage: "2%", difficulty: "Medium" },
        { name: "Geometrical Optics", weightage: "5%", difficulty: "Medium" },
        { name: "Wave Optics", weightage: "4%", difficulty: "High" },
        { name: "Modern Physics", weightage: "5%", difficulty: "High" },
        { name: "Atoms and Nuclei", weightage: "4%", difficulty: "Medium" },
        { name: "Semiconductor", weightage: "3%", difficulty: "Medium" },
        { name: "Communication Systems", weightage: "2%", difficulty: "Easy" },
        { name: "Experimental Physics", weightage: "3%", difficulty: "Medium" },
      ],
      channels: [
        "Physics Wallah JEE",
        "Unacademy JEE",
        "VEDANTU JEE",
        "Competishun",
      ],
      books: [
        "HC Verma",
        "DC Pandey",
        "Resnick Halliday",
        "Irodov",
        "Cengage Physics",
      ],
      mockTests: 60,
      practiceQuestions: 3500,
    },
    {
      id: "chemistry",
      name: "Chemistry",
      icon: "🧪",
      weightage: "33.33%",
      totalChapters: 28,
      difficulty: "High",
      topics: [
        "Physical Chemistry (Atomic Structure, Chemical Bonding, Thermodynamics)",
        "Organic Chemistry (Hydrocarbons, Functional Groups, Reactions)",
        "Inorganic Chemistry (Periodic Table, Coordination, Metallurgy)",
      ],
      chapters: [
        { name: "Atomic Structure", weightage: "4%", difficulty: "High" },
        { name: "Chemical Bonding", weightage: "5%", difficulty: "High" },
        { name: "Gaseous State", weightage: "3%", difficulty: "Medium" },
        { name: "Thermodynamics", weightage: "5%", difficulty: "High" },
        { name: "Chemical Equilibrium", weightage: "4%", difficulty: "High" },
        { name: "Ionic Equilibrium", weightage: "4%", difficulty: "High" },
        { name: "Redox Reactions", weightage: "3%", difficulty: "Medium" },
        { name: "Electrochemistry", weightage: "4%", difficulty: "High" },
        { name: "Chemical Kinetics", weightage: "4%", difficulty: "High" },
        { name: "Solid State", weightage: "3%", difficulty: "Medium" },
        { name: "Solutions", weightage: "4%", difficulty: "High" },
        { name: "Surface Chemistry", weightage: "2%", difficulty: "Medium" },
        {
          name: "General Organic Chemistry",
          weightage: "4%",
          difficulty: "High",
        },
        { name: "Hydrocarbons", weightage: "5%", difficulty: "High" },
        { name: "Alkyl Halides", weightage: "3%", difficulty: "Medium" },
        { name: "Alcohols and Ethers", weightage: "3%", difficulty: "Medium" },
        { name: "Aldehydes and Ketones", weightage: "4%", difficulty: "High" },
        { name: "Carboxylic Acids", weightage: "3%", difficulty: "Medium" },
        { name: "Nitrogen Compounds", weightage: "3%", difficulty: "Medium" },
        { name: "Biomolecules", weightage: "2%", difficulty: "Medium" },
        { name: "Polymers", weightage: "2%", difficulty: "Easy" },
        { name: "Periodic Table", weightage: "4%", difficulty: "High" },
        { name: "s-Block Elements", weightage: "3%", difficulty: "Medium" },
        { name: "p-Block Elements", weightage: "5%", difficulty: "High" },
        { name: "d-Block Elements", weightage: "4%", difficulty: "High" },
        { name: "f-Block Elements", weightage: "2%", difficulty: "Medium" },
        { name: "Coordination Compounds", weightage: "4%", difficulty: "High" },
        { name: "Metallurgy", weightage: "3%", difficulty: "Medium" },
      ],
      channels: [
        "Physics Wallah JEE",
        "Unacademy JEE",
        "Etoos Education",
        "Competishun",
      ],
      books: [
        "NCERT Chemistry",
        "OP Tandon",
        "MS Chauhan",
        "Cengage Chemistry",
        "Peter Sykes",
      ],
      mockTests: 55,
      practiceQuestions: 3200,
    },
    {
      id: "mathematics",
      name: "Mathematics",
      icon: "📐",
      weightage: "33.33%",
      totalChapters: 26,
      difficulty: "High",
      topics: [
        "Algebra (Complex Numbers, Quadratic Equations, Sequences)",
        "Calculus (Limits, Derivatives, Integrals, Differential Equations)",
        "Coordinate Geometry (Straight Lines, Circles, Conic Sections)",
        "Trigonometry (Identities, Equations, Inverse Functions)",
        "Statistics & Probability (Permutations, Combinations, Probability)",
        "Vector Algebra (3D Geometry)",
      ],
      chapters: [
        { name: "Sets and Functions", weightage: "3%", difficulty: "Medium" },
        { name: "Complex Numbers", weightage: "4%", difficulty: "High" },
        { name: "Quadratic Equations", weightage: "3%", difficulty: "Medium" },
        { name: "Sequences and Series", weightage: "4%", difficulty: "High" },
        {
          name: "Permutations and Combinations",
          weightage: "4%",
          difficulty: "High",
        },
        { name: "Binomial Theorem", weightage: "3%", difficulty: "Medium" },
        {
          name: "Matrices and Determinants",
          weightage: "5%",
          difficulty: "High",
        },
        { name: "Probability", weightage: "4%", difficulty: "High" },
        { name: "Trigonometry", weightage: "5%", difficulty: "High" },
        { name: "Inverse Trigonometry", weightage: "3%", difficulty: "Medium" },
        { name: "Straight Lines", weightage: "4%", difficulty: "Medium" },
        { name: "Circles", weightage: "4%", difficulty: "High" },
        { name: "Parabola", weightage: "4%", difficulty: "High" },
        { name: "Ellipse", weightage: "3%", difficulty: "High" },
        { name: "Hyperbola", weightage: "3%", difficulty: "High" },
        { name: "Limits", weightage: "4%", difficulty: "High" },
        {
          name: "Continuity and Differentiability",
          weightage: "5%",
          difficulty: "High",
        },
        {
          name: "Applications of Derivatives",
          weightage: "5%",
          difficulty: "High",
        },
        { name: "Indefinite Integration", weightage: "5%", difficulty: "High" },
        { name: "Definite Integration", weightage: "5%", difficulty: "High" },
        { name: "Area Under Curves", weightage: "4%", difficulty: "High" },
        { name: "Differential Equations", weightage: "4%", difficulty: "High" },
        { name: "Vector Algebra", weightage: "4%", difficulty: "High" },
        { name: "3D Geometry", weightage: "4%", difficulty: "High" },
        { name: "Statistics", weightage: "2%", difficulty: "Medium" },
        { name: "Mathematical Reasoning", weightage: "2%", difficulty: "Easy" },
      ],
      channels: [
        "Physics Wallah JEE",
        "Mohit Tyagi",
        "Unacademy JEE",
        "Competishun",
        "Vedantu JEE",
      ],
      books: [
        "NCERT Mathematics",
        "RD Sharma",
        "Cengage Mathematics",
        "Arihant Mathematics",
        "TMH Mathematics",
      ],
      mockTests: 65,
      practiceQuestions: 4000,
    },
  ],
};

// Create a custom subject selection component for NEET/JEE
const NeetJeeSubjectSelection: React.FC<{
  domain: string;
  onSelectSubject: (subjectId: string) => void;
  onBack: () => void;
}> = ({ domain, onSelectSubject, onBack }) => {
  const [selectedSubject, setSelectedSubject] = React.useState<string>("");
  const availableSubjects = NEET_JEE_SUBJECTS[domain] || [];

  const handleContinue = () => {
    if (selectedSubject) {
      onSelectSubject(selectedSubject);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto shadow-lg border-app-blue-100">
      <CardHeader className="bg-app-blue-50">
        <CardTitle className="text-lg text-app-blue-900 flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          Select Subject
        </CardTitle>
        <CardDescription>Choose a subject to start learning</CardDescription>
      </CardHeader>

      <CardContent className="pt-6 pb-4">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="subject">Subject</Label>
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger id="subject" className="w-full">
                <SelectValue placeholder="Select a subject" />
              </SelectTrigger>
              <SelectContent>
                {availableSubjects.map((subject) => (
                  <SelectItem key={subject.id} value={subject.id}>
                    {subject.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex justify-between bg-slate-50 p-4">
        <Button
          variant="outline"
          onClick={onBack}
          className="border-app-blue-200 text-app-blue-700 hover:bg-app-blue-50"
        >
          Back
        </Button>
        <Button
          onClick={handleContinue}
          disabled={!selectedSubject}
          className="bg-app-blue-600 hover:bg-app-blue-700"
        >
          Continue
        </Button>
      </CardFooter>
    </Card>
  );
};

const NeetJeePage: React.FC = () => {
  // Initialize user context for future authentication features
  useUser();
  const { isOnlineMode } = useOnlineMode();
  const navigate = useNavigate();
  const { streakData, recordStudySession } = useStudyStreak();

  // Refs for animations
  const pageRef = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);

  // GSAP Animations
  useGSAP(
    () => {
      if (pageRef.current) {
        // Page entrance animation
        gsap.fromTo(
          pageRef.current,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 1,
            ease: "power2.out",
          },
        );
      }

      if (headerRef.current) {
        // Header animation with text reveal
        gsap.fromTo(
          headerRef.current.children,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.2,
            ease: "back.out(1.7)",
            delay: 0.3,
          },
        );
      }

      if (statsRef.current) {
        // Stats cards animation
        gsap.fromTo(
          statsRef.current.children,
          { opacity: 0, scale: 0.8, y: 30 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            duration: 0.6,
            stagger: 0.1,
            ease: "back.out(1.7)",
            delay: 0.6,
          },
        );
      }
    },
    { scope: pageRef },
  );

  // State management
  const [currentStep, setCurrentStep] = useState<LearnerStep>("dashboard");
  const [selectedDomain, setSelectedDomain] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<string>("");
  const [selectedLesson, setSelectedLesson] = useState<SelectedLesson | null>(
    null,
  );
  const [examType, setExamType] = useState<"NEET" | "JEE">("NEET");

  // Handle domain selection
  const handleSelectDomain = (domainId: string) => {
    setSelectedDomain(domainId);
    setExamType(domainId.toUpperCase() as "NEET" | "JEE");
    setCurrentStep("subject");
  };

  // Handle exam type selection from dashboard
  const handleExamTypeSelect = (type: "NEET" | "JEE") => {
    setExamType(type);
    setSelectedDomain(type.toLowerCase());
    setCurrentStep("subject");
  };

  // Handle lesson selection from checklist
  const handleLessonFromChecklist = (lesson: any) => {
    const selectedLessonData: SelectedLesson = {
      id: lesson.id,
      title: lesson.title,
      description: `${lesson.subject} - ${lesson.chapter}`,
      videoUrl: lesson.videoUrl || "https://youtube.com/watch?v=dQw4w9WgXcQ",
      duration: lesson.estimatedTime,
      difficulty: lesson.difficulty,
      topic: lesson.chapter,
    };
    setSelectedLesson(selectedLessonData);
    setCurrentStep("video");
  };

  // Handle subject selection
  const handleSelectSubject = (subjectId: string) => {
    setSelectedSubject(subjectId);
    setCurrentStep("lessons");
  };

  // Handle lesson selection
  const handleSelectLesson = (lesson: SelectedLesson) => {
    setSelectedLesson(lesson);
    setCurrentStep("video");
  };

  // Handle go back to lessons
  const handleBackToLessons = () => {
    setSelectedLesson(null);
    setCurrentStep("lessons");
  };

  // Handle go to home
  const handleGoHome = () => {
    navigate("/");
  };

  // Render the appropriate component based on the current step
  const renderContent = () => {
    if (!isOnlineMode) {
      return (
        <div className="flex flex-col items-center justify-center p-8">
          <div className="bg-white border border-app-blue-100 rounded-md p-6 shadow-sm max-w-md text-center">
            <h3 className="text-lg font-medium text-app-blue-900 mb-4">
              Online Mode Required
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              NEET/JEE preparation requires internet connection. Please switch
              to online mode to access study materials.
            </p>
            <Button
              onClick={() => navigate("/")}
              className="bg-app-teal-500 hover:bg-app-teal-600"
            >
              Go Back to Home
            </Button>
          </div>
        </div>
      );
    }

    switch (currentStep) {
      case "dashboard":
        return (
          <AnimatedPage
            animationType="fade"
            staggerChildren={true}
            enableScrollAnimations={true}
          >
            <div className="w-full max-w-7xl mx-auto space-y-4 sm:space-y-6 px-2 sm:px-4">
              {/* Header */}
              <ScrollReveal
                baseOpacity={0}
                enableBlur={true}
                baseRotation={3}
                blurStrength={8}
              >
                <div className="text-center mb-6 sm:mb-8">
                  <ClickSpark
                    sparkColor="#fff"
                    sparkSize={10}
                    sparkRadius={15}
                    sparkCount={8}
                    duration={400}
                  >
                    <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 sm:mb-4">
                      <ShinyText
                        text={`${examType} Preparation Hub`}
                        speed={4}
                        className="gradient"
                      />
                    </h1>
                  </ClickSpark>
                  <p className="text-sm sm:text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto px-4">
                    Your comprehensive preparation dashboard with AI-powered
                    analytics, personalized study plans, and expert resources
                  </p>
                </div>
              </ScrollReveal>

              {/* Exam Type Selection */}
              <ScrollReveal
                baseOpacity={0}
                enableBlur={true}
                baseRotation={2}
                blurStrength={5}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
                  <ClickSpark
                    sparkColor="#3b82f6"
                    sparkSize={12}
                    sparkRadius={20}
                    sparkCount={10}
                    duration={600}
                  >
                    <ClickSpark
                      sparkColor="#fff"
                      sparkSize={10}
                      sparkRadius={15}
                      sparkCount={8}
                      duration={400}
                    >
                      <AnimatedCard
                        className={`cursor-pointer transition-all border-2 ${
                          examType === "NEET"
                            ? "border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 shadow-lg"
                            : "border-gray-200"
                        }`}
                        onClick={() => setExamType("NEET")}
                        hoverEffect="lift"
                        delay={0.8}
                      >
                        <CardHeader className="text-center p-4 sm:p-6">
                          <div className="text-3xl sm:text-4xl mb-2">🏥</div>
                          <CardTitle className="text-xl sm:text-2xl">
                            NEET 2025
                          </CardTitle>
                          <CardDescription className="text-sm sm:text-base">
                            National Eligibility cum Entrance Test for Medical
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="text-center space-y-2 sm:space-y-3 p-4 sm:p-6 pt-0">
                          <div className="text-xs sm:text-sm text-muted-foreground">
                            Physics • Chemistry • Biology
                          </div>
                          <div className="grid grid-cols-3 gap-1 sm:gap-2 text-xs">
                            <Badge variant="outline" className="text-xs">
                              180 Questions
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              720 Marks
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              3 Hours
                            </Badge>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Medical Colleges: 90,000+ Seats
                          </div>
                        </CardContent>
                      </AnimatedCard>
                    </ClickSpark>
                  </ClickSpark>

                  <ClickSpark
                    sparkColor="#8b5cf6"
                    sparkSize={12}
                    sparkRadius={20}
                    sparkCount={10}
                    duration={600}
                  >
                    <ClickSpark
                      sparkColor="#fff"
                      sparkSize={10}
                      sparkRadius={15}
                      sparkCount={8}
                      duration={400}
                    >
                      <AnimatedCard
                        className={`cursor-pointer transition-all border-2 ${
                          examType === "JEE"
                            ? "border-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 shadow-lg"
                            : "border-gray-200"
                        }`}
                        onClick={() => setExamType("JEE")}
                        hoverEffect="lift"
                        delay={1.0}
                      >
                        <CardHeader className="text-center p-4 sm:p-6">
                          <div className="text-3xl sm:text-4xl mb-2">⚙️</div>
                          <CardTitle className="text-xl sm:text-2xl">
                            JEE Main 2025
                          </CardTitle>
                          <CardDescription className="text-sm sm:text-base">
                            Joint Entrance Examination for Engineering
                          </CardDescription>
                        </CardHeader>
                        <CardContent className="text-center space-y-2 sm:space-y-3 p-4 sm:p-6 pt-0">
                          <div className="text-xs sm:text-sm text-muted-foreground">
                            Physics • Chemistry • Mathematics
                          </div>
                          <div className="grid grid-cols-3 gap-1 sm:gap-2 text-xs">
                            <Badge variant="outline" className="text-xs">
                              90 Questions
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              300 Marks
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              3 Hours
                            </Badge>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Engineering Colleges: 1.5L+ Seats
                          </div>
                        </CardContent>
                      </AnimatedCard>
                    </ClickSpark>
                  </ClickSpark>
                </div>
              </ScrollReveal>

              {/* Real-time Study Stats */}
              <ScrollReveal
                baseOpacity={0}
                enableBlur={true}
                baseRotation={1}
                blurStrength={3}
              >
                <div
                  ref={statsRef}
                  className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8"
                >
                  <ClickSpark
                    sparkColor="#10b981"
                    sparkSize={8}
                    sparkRadius={15}
                    sparkCount={6}
                    duration={500}
                  >
                    <ClickSpark
                      sparkColor="#fff"
                      sparkSize={10}
                      sparkRadius={15}
                      sparkCount={8}
                      duration={400}
                    >
                      <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-lg transition-all">
                        <CardContent className="p-3 sm:p-4 text-center">
                          <Trophy className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 mx-auto mb-1 sm:mb-2" />
                          <div className="text-lg sm:text-2xl font-bold text-green-700">
                            <ShinyText
                              text={`${Math.round((streakData.totalStudyDays / Math.max(1, streakData.totalStudyDays + 10)) * 100)}%`}
                              speed={2}
                              className="blue"
                            />
                          </div>
                          <div className="text-xs sm:text-sm text-green-600">
                            Study Consistency
                          </div>
                        </CardContent>
                      </Card>
                    </ClickSpark>
                  </ClickSpark>

                  <ClickSpark
                    sparkColor="#3b82f6"
                    sparkSize={8}
                    sparkRadius={15}
                    sparkCount={6}
                    duration={500}
                  >
                    <ClickSpark
                      sparkColor="#fff"
                      sparkSize={10}
                      sparkRadius={15}
                      sparkCount={8}
                      duration={400}
                    >
                      <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-lg transition-all">
                        <CardContent className="p-3 sm:p-4 text-center">
                          <Target className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 mx-auto mb-1 sm:mb-2" />
                          <div className="text-lg sm:text-2xl font-bold text-blue-700">
                            <ShinyText
                              text={`${streakData.totalStudyDays}`}
                              speed={2.5}
                              className="purple"
                            />
                          </div>
                          <div className="text-xs sm:text-sm text-blue-600">
                            Total Study Days
                          </div>
                        </CardContent>
                      </Card>
                    </ClickSpark>
                  </ClickSpark>

                  <ClickSpark
                    sparkColor="#8b5cf6"
                    sparkSize={8}
                    sparkRadius={15}
                    sparkCount={6}
                    duration={500}
                  >
                    <ClickSpark
                      sparkColor="#fff"
                      sparkSize={10}
                      sparkRadius={15}
                      sparkCount={8}
                      duration={400}
                    >
                      <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-lg transition-all">
                        <CardContent className="p-3 sm:p-4 text-center">
                          <Brain className="h-6 w-6 sm:h-8 sm:w-8 text-purple-600 mx-auto mb-1 sm:mb-2" />
                          <div className="text-lg sm:text-2xl font-bold text-purple-700">
                            <ShinyText
                              text={`${streakData.longestStreak}`}
                              speed={3}
                              className="gradient"
                            />
                          </div>
                          <div className="text-xs sm:text-sm text-purple-600">
                            Longest Streak
                          </div>
                        </CardContent>
                      </Card>
                    </ClickSpark>
                  </ClickSpark>

                  <ClickSpark
                    sparkColor="#f97316"
                    sparkSize={8}
                    sparkRadius={15}
                    sparkCount={6}
                    duration={500}
                  >
                    <ClickSpark
                      sparkColor="#fff"
                      sparkSize={10}
                      sparkRadius={15}
                      sparkCount={8}
                      duration={400}
                    >
                      <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 hover:shadow-lg transition-all">
                        <CardContent className="p-3 sm:p-4 text-center">
                          <Zap className="h-6 w-6 sm:h-8 sm:w-8 text-orange-600 mx-auto mb-1 sm:mb-2" />
                          <div className="text-lg sm:text-2xl font-bold text-orange-700">
                            <ShinyText
                              text={`${streakData.currentStreak}`}
                              speed={2}
                              className="blue"
                            />
                          </div>
                          <div className="text-xs sm:text-sm text-orange-600">
                            Current Streak
                          </div>
                        </CardContent>
                      </Card>
                    </ClickSpark>
                  </ClickSpark>
                </div>
              </ScrollReveal>

              {/* Strength & Weakness Analysis */}
              <div className="mb-8">
                <StrengthWeaknessAnalysis
                  examType={examType}
                  onFocusSubject={(subject) => {
                    // Record study session when user focuses on a subject
                    recordStudySession();
                    toast.success(
                      `Starting focused study session for ${subject}!`,
                      {
                        description: "Your study streak has been updated.",
                      },
                    );
                    // You can add navigation to specific subject here
                  }}
                />
              </div>

              {/* Navigation Tabs */}
              <Tabs defaultValue="overview" className="w-full">
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="study-plan">Study Plan</TabsTrigger>
                  <TabsTrigger value="mock-tests">Mock Tests</TabsTrigger>
                  <TabsTrigger value="strength-analysis">
                    Strengths & Weaknesses
                  </TabsTrigger>
                  <TabsTrigger value="resources">Resources</TabsTrigger>
                </TabsList>

                <TabsContent value="overview" className="space-y-6">
                  <ScrollReveal
                    baseOpacity={0}
                    enableBlur={true}
                    baseRotation={2}
                    blurStrength={5}
                  >
                    <ParticleBackground
                      particleCount={10}
                      particleColor="#3b82f6"
                      particleSize={2}
                      animationSpeed={5}
                    >
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <ClickSpark
                          sparkColor="#3b82f6"
                          sparkSize={12}
                          sparkRadius={20}
                          sparkCount={10}
                          duration={500}
                        >
                          <EnhancedHover
                            effect="tilt"
                            intensity={1.5}
                            glowColor="#3b82f6"
                          >
                            <MorphingBorder
                              borderColor="#3b82f6"
                              borderWidth={3}
                              morphType="wave"
                              animationSpeed={4}
                            >
                              <FloatingElements
                                elementCount={6}
                                elementType="circles"
                                color="#3b82f6"
                                size={3}
                                speed={4}
                              >
                                <Card className="hover:shadow-2xl transition-all duration-500">
                                  <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                      <Calendar className="h-5 w-5" />
                                      <ShinyText
                                        text="Today's Schedule"
                                        speed={3}
                                        className="blue"
                                      />
                                    </CardTitle>
                                  </CardHeader>
                                  <CardContent className="space-y-3">
                                    <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                                      <Clock className="h-4 w-4 text-blue-600" />
                                      <div>
                                        <div className="font-medium">
                                          Physics - Mechanics
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                          9:00 AM - 11:00 AM
                                        </div>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                                      <Clock className="h-4 w-4 text-green-600" />
                                      <div>
                                        <div className="font-medium">
                                          Chemistry - Organic
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                          2:00 PM - 4:00 PM
                                        </div>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                                      <Clock className="h-4 w-4 text-purple-600" />
                                      <div>
                                        <div className="font-medium">
                                          Mock Test - Full Length
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                          7:00 PM - 10:00 PM
                                        </div>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              </FloatingElements>
                            </MorphingBorder>
                          </EnhancedHover>
                        </ClickSpark>

                        <ClickSpark
                          sparkColor="#10b981"
                          sparkSize={12}
                          sparkRadius={20}
                          sparkCount={10}
                          duration={500}
                        >
                          <EnhancedHover
                            effect="magnetic"
                            intensity={1.3}
                            glowColor="#10b981"
                          >
                            <MorphingBorder
                              borderColor="#10b981"
                              borderWidth={3}
                              morphType="pulse"
                              animationSpeed={3}
                            >
                              <FloatingElements
                                elementCount={6}
                                elementType="stars"
                                color="#10b981"
                                size={2}
                                speed={3}
                              >
                                <Card className="hover:shadow-2xl transition-all duration-500">
                                  <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                      <TrendingUp className="h-5 w-5" />
                                      <ShinyText
                                        text="Recent Achievements"
                                        speed={2.5}
                                        className="purple"
                                      />
                                    </CardTitle>
                                  </CardHeader>
                                  <CardContent className="space-y-3">
                                    <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
                                      <Medal className="h-4 w-4 text-yellow-600" />
                                      <div>
                                        <div className="font-medium">
                                          Physics Master
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                          Completed all mechanics chapters
                                        </div>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                                      <Trophy className="h-4 w-4 text-green-600" />
                                      <div>
                                        <div className="font-medium">
                                          100 Day Streak
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                          Consistent daily study
                                        </div>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                                      <Star className="h-4 w-4 text-blue-600" />
                                      <div>
                                        <div className="font-medium">
                                          Top 5% Performer
                                        </div>
                                        <div className="text-sm text-muted-foreground">
                                          In last mock test
                                        </div>
                                      </div>
                                    </div>
                                  </CardContent>
                                </Card>
                              </FloatingElements>
                            </MorphingBorder>
                          </EnhancedHover>
                        </ClickSpark>
                      </div>
                    </ParticleBackground>
                  </ScrollReveal>
                </TabsContent>

                <TabsContent value="study-plan" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <BookMarked className="h-5 w-5" />
                        Personalized Study Plan - {examType}
                      </CardTitle>
                      <CardDescription>
                        AI-generated study plan based on your performance and
                        exam date
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {NEET_JEE_SUBJECTS[examType.toLowerCase()].map(
                          (subject) => (
                            <Card
                              key={subject.id}
                              className="border-l-4 border-l-blue-500"
                            >
                              <CardContent className="p-4">
                                <div className="flex justify-between items-start mb-3">
                                  <div className="flex items-center gap-2">
                                    <span className="text-xl">
                                      {subject.icon}
                                    </span>
                                    <div>
                                      <h4 className="font-semibold">
                                        {subject.name}
                                      </h4>
                                      <p className="text-sm text-muted-foreground">
                                        {subject.totalChapters} chapters •{" "}
                                        {subject.difficulty} difficulty
                                      </p>
                                    </div>
                                  </div>
                                  <Badge
                                    variant={
                                      subject.difficulty === "High"
                                        ? "destructive"
                                        : subject.difficulty === "Medium"
                                          ? "default"
                                          : "secondary"
                                    }
                                  >
                                    {subject.difficulty}
                                  </Badge>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                                  <div>
                                    <div className="font-medium text-blue-600">
                                      Weightage
                                    </div>
                                    <div>{subject.weightage}</div>
                                  </div>
                                  <div>
                                    <div className="font-medium text-green-600">
                                      Mock Tests
                                    </div>
                                    <div>{subject.mockTests} available</div>
                                  </div>
                                  <div>
                                    <div className="font-medium text-purple-600">
                                      Practice Questions
                                    </div>
                                    <div>
                                      {subject.practiceQuestions.toLocaleString()}
                                    </div>
                                  </div>
                                </div>
                                <Separator className="my-3" />
                                <div className="space-y-2">
                                  <div className="font-medium text-sm">
                                    Recommended Books:
                                  </div>
                                  <div className="flex flex-wrap gap-1">
                                    {subject.books.map((book, bookIndex) => (
                                      <Badge
                                        key={bookIndex}
                                        variant="outline"
                                        className="text-xs"
                                      >
                                        {book}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ),
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="mock-tests" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <FileText className="h-5 w-5 text-blue-600" />
                          Full Length Tests
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-blue-700 mb-2">
                          25
                        </div>
                        <div className="text-sm text-blue-600 mb-4">
                          Complete {examType} pattern tests
                        </div>
                        <Button className="w-full bg-blue-600 hover:bg-blue-700">
                          <Play className="h-4 w-4 mr-2" />
                          Start Test
                        </Button>
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Target className="h-5 w-5 text-green-600" />
                          Subject Tests
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-green-700 mb-2">
                          150
                        </div>
                        <div className="text-sm text-green-600 mb-4">
                          Chapter-wise practice tests
                        </div>
                        <Button className="w-full bg-green-600 hover:bg-green-700">
                          <BookOpen className="h-4 w-4 mr-2" />
                          Browse Tests
                        </Button>
                      </CardContent>
                    </Card>

                    <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Timer className="h-5 w-5 text-purple-600" />
                          Speed Tests
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold text-purple-700 mb-2">
                          75
                        </div>
                        <div className="text-sm text-purple-600 mb-4">
                          Quick revision tests
                        </div>
                        <Button className="w-full bg-purple-600 hover:bg-purple-700">
                          <Zap className="h-4 w-4 mr-2" />
                          Quick Test
                        </Button>
                      </CardContent>
                    </Card>
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle>Recent Test Performance</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {[
                          {
                            name: "Full Length Test #23",
                            score: "285/300",
                            percentile: "98.5",
                            date: "2 days ago",
                          },
                          {
                            name: "Physics - Mechanics",
                            score: "95/100",
                            percentile: "96.2",
                            date: "5 days ago",
                          },
                          {
                            name: "Chemistry - Organic",
                            score: "88/100",
                            percentile: "94.8",
                            date: "1 week ago",
                          },
                        ].map((test, index) => (
                          <div
                            key={index}
                            className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                          >
                            <div>
                              <div className="font-medium">{test.name}</div>
                              <div className="text-sm text-muted-foreground">
                                {test.date}
                              </div>
                            </div>
                            <div className="text-right">
                              <div className="font-bold text-green-600">
                                {test.score}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {test.percentile}%ile
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="strength-analysis" className="space-y-6">
                  <StrengthWeaknessAnalysis
                    examType={examType}
                    onFocusSubject={(subject) => {
                      recordStudySession();
                      toast.success(
                        `Starting focused study session for ${subject}!`,
                        {
                          description: "Your study streak has been updated.",
                        },
                      );
                    }}
                  />
                </TabsContent>

                <TabsContent value="resources" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <BookOpen className="h-5 w-5" />
                          Study Materials
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                        >
                          <Download className="h-4 w-4 mr-2" />
                          NCERT Solutions
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Previous Year Papers
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Formula Sheets
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                        >
                          <Download className="h-4 w-4 mr-2" />
                          Quick Revision Notes
                        </Button>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Play className="h-5 w-5" />
                          Video Lectures
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                        >
                          <Play className="h-4 w-4 mr-2" />
                          Physics Wallah
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                        >
                          <Play className="h-4 w-4 mr-2" />
                          Unacademy {examType}
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                        >
                          <Play className="h-4 w-4 mr-2" />
                          Vedantu {examType}
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                        >
                          <Play className="h-4 w-4 mr-2" />
                          Khan Academy
                        </Button>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                          <Users className="h-5 w-5" />
                          Community
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                        >
                          <Users className="h-4 w-4 mr-2" />
                          Study Groups
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                        >
                          <Lightbulb className="h-4 w-4 mr-2" />
                          Doubt Forum
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                        >
                          <Trophy className="h-4 w-4 mr-2" />
                          Leaderboard
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full justify-start"
                        >
                          <GraduationCap className="h-4 w-4 mr-2" />
                          Mentorship
                        </Button>
                      </CardContent>
                    </Card>
                  </div>

                  <Card>
                    <CardHeader>
                      <CardTitle>Recommended Books & Resources</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {NEET_JEE_SUBJECTS[examType.toLowerCase()].map(
                          (subject) => (
                            <div key={subject.id} className="space-y-3">
                              <h4 className="font-semibold flex items-center gap-2">
                                <span>{subject.icon}</span>
                                {subject.name}
                              </h4>
                              <div className="space-y-2">
                                {subject.books.map((book, index) => (
                                  <div
                                    key={index}
                                    className="flex items-center gap-2 text-sm"
                                  >
                                    <CheckCircle className="h-3 w-3 text-green-500" />
                                    {book}
                                  </div>
                                ))}
                              </div>
                            </div>
                          ),
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>

              {/* Quick Action Buttons */}
              <div className="flex flex-wrap gap-2 sm:gap-4 justify-center pt-4 sm:pt-6 px-2 scroll-animate">
                <AnimatedButton
                  onClick={() => setCurrentStep("ai-scheduler")}
                  className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 flex-1 sm:flex-none btn-animate"
                  size="sm"
                  animation="glow"
                  delay={1.2}
                >
                  <Brain className="h-4 w-4 mr-1 sm:mr-2" />
                  <span className="text-xs sm:text-sm">AI Test Scheduler</span>
                </AnimatedButton>

                <AnimatedButton
                  onClick={() => setCurrentStep("checklist")}
                  className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 flex-1 sm:flex-none btn-animate"
                  size="sm"
                  animation="pulse"
                  delay={1.4}
                >
                  <BookOpen className="h-4 w-4 mr-1 sm:mr-2" />
                  <span className="text-xs sm:text-sm">Lesson Checklist</span>
                </AnimatedButton>

                <AnimatedButton
                  onClick={() => handleExamTypeSelect(examType)}
                  variant="outline"
                  size="sm"
                  className="border-blue-200 text-blue-700 hover:bg-blue-50 flex-1 sm:flex-none btn-animate"
                  animation="bounce"
                  delay={1.6}
                >
                  <Play className="h-4 w-4 mr-1 sm:mr-2" />
                  <span className="text-xs sm:text-sm">Start Learning</span>
                </AnimatedButton>

                <AnimatedButton
                  variant="outline"
                  onClick={handleGoHome}
                  size="sm"
                  className="border-gray-300 text-gray-600 hover:bg-gray-50 flex-1 sm:flex-none btn-animate"
                  animation="float"
                  delay={1.8}
                >
                  <ArrowLeft className="mr-1 sm:mr-2 h-4 w-4" />
                  <span className="text-xs sm:text-sm">Back to Home</span>
                </AnimatedButton>
              </div>
            </div>
          </AnimatedPage>
        );

      case "checklist":
        return (
          <div className="w-full max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <div>
                <h1 className="text-2xl font-bold text-app-blue-900">
                  {examType} Lesson Checklist
                </h1>
                <p className="text-muted-foreground">
                  Track your progress and mark completed lessons
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => setCurrentStep("dashboard")}
                >
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Dashboard
                </Button>
              </div>
            </div>

            {/* Lesson Checklist */}
            <LessonChecklist
              examType={examType}
              onLessonSelect={handleLessonFromChecklist}
            />
          </div>
        );

      case "domain":
        return (
          <div className="w-full max-w-4xl mx-auto">
            <h1 className="text-2xl font-bold text-center mb-6">
              NEET/JEE Preparation
            </h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Button
                onClick={() => handleSelectDomain(NEET_JEE_DOMAINS.NEET)}
                variant="outline"
                className="h-auto py-8 flex flex-col items-center justify-center gap-4 hover:bg-app-blue-50 hover:border-app-blue-300 border-2"
              >
                <div className="text-center">
                  <h3 className="font-bold text-xl text-app-blue-800 mb-2">
                    NEET
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    National Eligibility cum Entrance Test for Medical
                  </p>
                </div>
              </Button>

              <Button
                onClick={() => handleSelectDomain(NEET_JEE_DOMAINS.JEE)}
                variant="outline"
                className="h-auto py-8 flex flex-col items-center justify-center gap-4 hover:bg-app-blue-50 hover:border-app-blue-300 border-2"
              >
                <div className="text-center">
                  <h3 className="font-bold text-xl text-app-blue-800 mb-2">
                    JEE
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Joint Entrance Examination for Engineering
                  </p>
                </div>
              </Button>
            </div>

            <div className="mt-8 flex justify-center">
              <Button
                variant="outline"
                onClick={handleGoHome}
                className="border-app-blue-200 text-app-blue-700 hover:bg-app-blue-50"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Home
              </Button>
            </div>
          </div>
        );
      case "subject":
        return (
          <NeetJeeSubjectSelection
            domain={selectedDomain}
            onSelectSubject={handleSelectSubject}
            onBack={() => setCurrentStep("domain")}
          />
        );
      case "lessons":
        return (
          <LessonSelection
            subject={selectedSubject}
            onSelectLesson={handleSelectLesson}
            onBack={() => setCurrentStep("subject")}
          />
        );
      case "video":
        return (
          selectedLesson && (
            <VideoPlayer
              lesson={selectedLesson}
              subject={selectedSubject}
              onBack={handleBackToLessons}
              onHome={handleGoHome}
            />
          )
        );

      case "ai-scheduler":
        return (
          <div className="w-full max-w-7xl mx-auto">
            <div className="mb-6 flex justify-between items-center">
              <Button
                variant="ghost"
                onClick={() => setCurrentStep("dashboard")}
                className="text-muted-foreground hover:text-blue-900"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back to Dashboard
              </Button>
            </div>
            <AITestScheduler
              examType={examType}
              onScheduleTest={(test) => {
                toast.success(`Test "${test.title}" scheduled successfully!`, {
                  description: `Scheduled for ${test.scheduledTime.toLocaleDateString()}`,
                });
              }}
            />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Layout>
      <div className="container mx-auto py-6 px-4">{renderContent()}</div>
    </Layout>
  );
};

export default NeetJeePage;
