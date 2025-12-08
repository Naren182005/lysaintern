import React, { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle2,
  Circle,
  BookOpen,
  Target,
  TrendingUp,
  Award,
  Star,
  Play,
  RotateCcw,
  Filter,
  Search,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "@/components/ui/accessible-toast";

interface LessonChecklistProps {
  examType: "NEET" | "JEE";
  onLessonSelect?: (lesson: LessonItem) => void;
}

interface LessonItem {
  id: string;
  title: string;
  subject: string;
  chapter: string;
  difficulty: "easy" | "medium" | "hard";
  estimatedTime: string;
  topics: string[];
  completed: boolean;
  completedAt?: Date;
  videoUrl?: string;
}

interface SubjectProgress {
  subject: string;
  totalLessons: number;
  completedLessons: number;
  percentage: number;
}

// NEET Lesson Database
const NEET_LESSONS: LessonItem[] = [
  // Physics
  {
    id: "neet-phy-1",
    title: "Laws of Motion",
    subject: "Physics",
    chapter: "Mechanics",
    difficulty: "medium",
    estimatedTime: "45 min",
    topics: ["Newton's Laws", "Force", "Friction", "Circular Motion"],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=example1",
  },
  {
    id: "neet-phy-2",
    title: "Work, Energy and Power",
    subject: "Physics",
    chapter: "Mechanics",
    difficulty: "medium",
    estimatedTime: "50 min",
    topics: [
      "Work-Energy Theorem",
      "Kinetic Energy",
      "Potential Energy",
      "Power",
    ],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=example2",
  },
  {
    id: "neet-phy-3",
    title: "Thermodynamics",
    subject: "Physics",
    chapter: "Heat and Thermodynamics",
    difficulty: "hard",
    estimatedTime: "60 min",
    topics: ["First Law", "Second Law", "Heat Engines", "Entropy"],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=example3",
  },
  {
    id: "neet-phy-4",
    title: "Wave Optics",
    subject: "Physics",
    chapter: "Optics",
    difficulty: "hard",
    estimatedTime: "55 min",
    topics: [
      "Interference",
      "Diffraction",
      "Polarization",
      "Young's Double Slit",
    ],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=example4",
  },
  // Chemistry
  {
    id: "neet-chem-1",
    title: "Atomic Structure",
    subject: "Chemistry",
    chapter: "Structure of Atom",
    difficulty: "medium",
    estimatedTime: "40 min",
    topics: [
      "Bohr Model",
      "Quantum Numbers",
      "Electronic Configuration",
      "Orbitals",
    ],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=example5",
  },
  {
    id: "neet-chem-2",
    title: "Chemical Bonding",
    subject: "Chemistry",
    chapter: "Chemical Bonding",
    difficulty: "medium",
    estimatedTime: "45 min",
    topics: [
      "Ionic Bonding",
      "Covalent Bonding",
      "VSEPR Theory",
      "Hybridization",
    ],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=example6",
  },
  {
    id: "neet-chem-3",
    title: "Organic Chemistry Basics",
    subject: "Chemistry",
    chapter: "Organic Chemistry",
    difficulty: "hard",
    estimatedTime: "50 min",
    topics: [
      "IUPAC Nomenclature",
      "Isomerism",
      "Reaction Mechanisms",
      "Functional Groups",
    ],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=example7",
  },
  // Biology
  {
    id: "neet-bio-1",
    title: "Cell Structure and Function",
    subject: "Biology",
    chapter: "Cell Biology",
    difficulty: "easy",
    estimatedTime: "35 min",
    topics: ["Cell Organelles", "Cell Membrane", "Cell Division", "Cell Cycle"],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=example8",
  },
  {
    id: "neet-bio-2",
    title: "Genetics and Heredity",
    subject: "Biology",
    chapter: "Genetics",
    difficulty: "medium",
    estimatedTime: "45 min",
    topics: [
      "Mendel's Laws",
      "Chromosomes",
      "DNA Structure",
      "Gene Expression",
    ],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=example9",
  },
  {
    id: "neet-bio-3",
    title: "Human Physiology",
    subject: "Biology",
    chapter: "Human Physiology",
    difficulty: "medium",
    estimatedTime: "50 min",
    topics: [
      "Digestive System",
      "Respiratory System",
      "Circulatory System",
      "Nervous System",
    ],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=example10",
  },
];

// JEE Lesson Database
const JEE_LESSONS: LessonItem[] = [
  // Physics
  {
    id: "jee-phy-1",
    title: "Kinematics",
    subject: "Physics",
    chapter: "Mechanics",
    difficulty: "medium",
    estimatedTime: "45 min",
    topics: [
      "Motion in 1D",
      "Motion in 2D",
      "Projectile Motion",
      "Relative Motion",
    ],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=jee-example1",
  },
  {
    id: "jee-phy-2",
    title: "Rotational Motion",
    subject: "Physics",
    chapter: "Mechanics",
    difficulty: "hard",
    estimatedTime: "55 min",
    topics: [
      "Angular Velocity",
      "Moment of Inertia",
      "Torque",
      "Angular Momentum",
    ],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=jee-example2",
  },
  {
    id: "jee-phy-3",
    title: "Electromagnetic Induction",
    subject: "Physics",
    chapter: "Electromagnetism",
    difficulty: "hard",
    estimatedTime: "60 min",
    topics: [
      "Faraday's Law",
      "Lenz's Law",
      "Self Inductance",
      "Mutual Inductance",
    ],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=jee-example3",
  },
  // Chemistry
  {
    id: "jee-chem-1",
    title: "Chemical Equilibrium",
    subject: "Chemistry",
    chapter: "Physical Chemistry",
    difficulty: "medium",
    estimatedTime: "40 min",
    topics: [
      "Le Chatelier's Principle",
      "Equilibrium Constant",
      "Acid-Base Equilibrium",
      "Buffer Solutions",
    ],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=jee-example4",
  },
  {
    id: "jee-chem-2",
    title: "Coordination Compounds",
    subject: "Chemistry",
    chapter: "Inorganic Chemistry",
    difficulty: "hard",
    estimatedTime: "50 min",
    topics: [
      "Coordination Number",
      "Ligands",
      "Crystal Field Theory",
      "Isomerism",
    ],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=jee-example5",
  },
  // Mathematics
  {
    id: "jee-math-1",
    title: "Limits and Continuity",
    subject: "Mathematics",
    chapter: "Calculus",
    difficulty: "medium",
    estimatedTime: "45 min",
    topics: ["Limits", "Continuity", "Differentiability", "L'Hospital's Rule"],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=jee-example6",
  },
  {
    id: "jee-math-2",
    title: "Integration",
    subject: "Mathematics",
    chapter: "Calculus",
    difficulty: "hard",
    estimatedTime: "55 min",
    topics: [
      "Indefinite Integration",
      "Definite Integration",
      "Integration by Parts",
      "Substitution",
    ],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=jee-example7",
  },
  {
    id: "jee-math-3",
    title: "Complex Numbers",
    subject: "Mathematics",
    chapter: "Algebra",
    difficulty: "medium",
    estimatedTime: "40 min",
    topics: [
      "Complex Plane",
      "Modulus and Argument",
      "De Moivre's Theorem",
      "Roots of Unity",
    ],
    completed: false,
    videoUrl: "https://youtube.com/watch?v=jee-example8",
  },
];

const LessonChecklist: React.FC<LessonChecklistProps> = ({
  examType,
  onLessonSelect,
}) => {
  const [lessons, setLessons] = useState<LessonItem[]>([]);
  const [filteredLessons, setFilteredLessons] = useState<LessonItem[]>([]);
  const [subjectProgress, setSubjectProgress] = useState<SubjectProgress[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<string>("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showCompleted, setShowCompleted] = useState(true);

  // Initialize lessons based on exam type
  useEffect(() => {
    const examLessons = examType === "NEET" ? NEET_LESSONS : JEE_LESSONS;

    // Load completion status from localStorage
    const savedProgress = localStorage.getItem(
      `${examType.toLowerCase()}-lesson-progress`,
    );
    if (savedProgress) {
      const progressData = JSON.parse(savedProgress);
      const updatedLessons = examLessons.map((lesson) => ({
        ...lesson,
        completed: progressData[lesson.id]?.completed || false,
        completedAt: progressData[lesson.id]?.completedAt
          ? new Date(progressData[lesson.id].completedAt)
          : undefined,
      }));
      setLessons(updatedLessons);
    } else {
      setLessons(examLessons);
    }
  }, [examType]);

  // Calculate subject progress
  useEffect(() => {
    const subjects = [...new Set(lessons.map((lesson) => lesson.subject))];
    const progress = subjects.map((subject) => {
      const subjectLessons = lessons.filter(
        (lesson) => lesson.subject === subject,
      );
      const completedLessons = subjectLessons.filter(
        (lesson) => lesson.completed,
      );
      return {
        subject,
        totalLessons: subjectLessons.length,
        completedLessons: completedLessons.length,
        percentage:
          subjectLessons.length > 0
            ? (completedLessons.length / subjectLessons.length) * 100
            : 0,
      };
    });
    setSubjectProgress(progress);
  }, [lessons]);

  // Filter lessons
  useEffect(() => {
    let filtered = lessons;

    if (selectedSubject !== "all") {
      filtered = filtered.filter(
        (lesson) => lesson.subject === selectedSubject,
      );
    }

    if (selectedDifficulty !== "all") {
      filtered = filtered.filter(
        (lesson) => lesson.difficulty === selectedDifficulty,
      );
    }

    if (searchTerm) {
      filtered = filtered.filter(
        (lesson) =>
          lesson.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          lesson.topics.some((topic) =>
            topic.toLowerCase().includes(searchTerm.toLowerCase()),
          ),
      );
    }

    if (!showCompleted) {
      filtered = filtered.filter((lesson) => !lesson.completed);
    }

    setFilteredLessons(filtered);
  }, [lessons, selectedSubject, selectedDifficulty, searchTerm, showCompleted]);

  // Toggle lesson completion
  const toggleLessonCompletion = (lessonId: string) => {
    const updatedLessons = lessons.map((lesson) => {
      if (lesson.id === lessonId) {
        const newCompleted = !lesson.completed;
        return {
          ...lesson,
          completed: newCompleted,
          completedAt: newCompleted ? new Date() : undefined,
        };
      }
      return lesson;
    });

    setLessons(updatedLessons);

    // Save to localStorage
    const progressData: Record<string, any> = {};
    updatedLessons.forEach((lesson) => {
      progressData[lesson.id] = {
        completed: lesson.completed,
        completedAt: lesson.completedAt?.toISOString(),
      };
    });
    localStorage.setItem(
      `${examType.toLowerCase()}-lesson-progress`,
      JSON.stringify(progressData),
    );

    const lesson = updatedLessons.find((l) => l.id === lessonId);
    if (lesson) {
      toast.success(
        lesson.completed
          ? "Lesson marked as completed!"
          : "Lesson marked as incomplete",
        {
          description: lesson.completed
            ? `Great job completing "${lesson.title}"!`
            : `"${lesson.title}" marked as incomplete`,
        },
      );
    }
  };

  // Reset all progress
  const resetProgress = () => {
    const resetLessons = lessons.map((lesson) => ({
      ...lesson,
      completed: false,
      completedAt: undefined,
    }));
    setLessons(resetLessons);
    localStorage.removeItem(`${examType.toLowerCase()}-lesson-progress`);
    toast.info("All progress has been reset");
  };

  // Get difficulty color
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "easy":
        return "bg-green-100 text-green-800 border-green-200";
      case "medium":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "hard":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const totalLessons = lessons.length;
  const completedLessons = lessons.filter((lesson) => lesson.completed).length;
  const overallProgress =
    totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;

  const subjects = [...new Set(lessons.map((lesson) => lesson.subject))];

  return (
    <div className="space-y-6">
      {/* Overall Progress */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            {examType} Lesson Progress
          </CardTitle>
          <CardDescription>
            Track your preparation progress across all subjects
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {totalLessons}
              </div>
              <div className="text-xs text-muted-foreground">Total Lessons</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {completedLessons}
              </div>
              <div className="text-xs text-muted-foreground">Completed</div>
            </div>
            <div className="text-center p-3 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {totalLessons - completedLessons}
              </div>
              <div className="text-xs text-muted-foreground">Remaining</div>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {overallProgress.toFixed(0)}%
              </div>
              <div className="text-xs text-muted-foreground">Progress</div>
            </div>
          </div>

          <div className="mb-4">
            <div className="flex justify-between text-sm mb-2">
              <span>Overall Progress</span>
              <span>{overallProgress.toFixed(1)}%</span>
            </div>
            <Progress value={overallProgress} className="h-3" />
          </div>

          {/* Subject Progress */}
          <div className="space-y-3">
            <h4 className="font-medium">Subject-wise Progress</h4>
            {subjectProgress.map((subject) => (
              <div
                key={subject.subject}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  <BookOpen className="h-4 w-4 text-gray-600" />
                  <span className="font-medium">{subject.subject}</span>
                  <span className="text-sm text-muted-foreground">
                    ({subject.completedLessons}/{subject.totalLessons})
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Progress value={subject.percentage} className="w-20 h-2" />
                  <span className="text-sm font-medium w-12">
                    {subject.percentage.toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filters and Search */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Lesson Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Input
                placeholder="Search lessons..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <Select value={selectedSubject} onValueChange={setSelectedSubject}>
              <SelectTrigger>
                <SelectValue placeholder="All Subjects" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Subjects</SelectItem>
                {subjects.map((subject) => (
                  <SelectItem key={subject} value={subject}>
                    {subject}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={selectedDifficulty}
              onValueChange={setSelectedDifficulty}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Difficulties" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Difficulties</SelectItem>
                <SelectItem value="easy">Easy</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="hard">Hard</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Button
                variant={showCompleted ? "default" : "outline"}
                size="sm"
                onClick={() => setShowCompleted(!showCompleted)}
                className="flex-1"
              >
                {showCompleted ? "Hide" : "Show"} Completed
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={resetProgress}
                className="px-3"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lesson List */}
      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Lessons ({filteredLessons.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredLessons.map((lesson) => (
              <div
                key={lesson.id}
                className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                  lesson.completed
                    ? "bg-green-50 border-green-200"
                    : "bg-gray-50 border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={lesson.completed}
                    onCheckedChange={() => toggleLessonCompletion(lesson.id)}
                    className="data-[state=checked]:bg-green-500 data-[state=checked]:border-green-500"
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4
                        className={`font-medium ${lesson.completed ? "line-through text-gray-600" : ""}`}
                      >
                        {lesson.title}
                      </h4>
                      <Badge className={getDifficultyColor(lesson.difficulty)}>
                        {lesson.difficulty}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {lesson.subject} • {lesson.chapter} •{" "}
                      {lesson.estimatedTime}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      Topics: {lesson.topics.join(", ")}
                    </div>
                    {lesson.completed && lesson.completedAt && (
                      <div className="text-xs text-green-600 mt-1">
                        Completed on {lesson.completedAt.toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {lesson.completed && (
                    <Badge className="bg-green-100 text-green-800 border-green-200">
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Done
                    </Badge>
                  )}
                  {onLessonSelect && (
                    <Button
                      onClick={() => onLessonSelect(lesson)}
                      size="sm"
                      variant="outline"
                    >
                      <Play className="h-4 w-4 mr-1" />
                      Study
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {filteredLessons.length === 0 && (
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-muted-foreground mb-2">
                No lessons found
              </h3>
              <p className="text-sm text-muted-foreground">
                Try adjusting your filter criteria to find more lessons.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default LessonChecklist;
