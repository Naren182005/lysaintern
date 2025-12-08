import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import Layout from "@/components/layout/Layout";
import LessonCard from "@/components/learning/LessonCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Search,
  BookOpen,
  Filter,
  GraduationCap,
  Target,
  Clock,
  Star,
} from "lucide-react";

interface Lesson {
  id: string;
  title: string;
  description: string;
  subject: string;
  chapter: string;
  difficulty: "easy" | "medium" | "hard";
  duration: number;
  videoUrl?: string;
  isCompleted?: boolean;
  progress?: number;
}

const LessonsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [selectedDifficulty, setSelectedDifficulty] = useState("all");

  // CBSE Class 12 Lessons Data
  const lessons: Lesson[] = [
    // Physics Lessons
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

    // Chemistry Lessons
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

    // Mathematics Lessons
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
  };

  const getSubjectIcon = (subject: string) => {
    switch (subject) {
      case "physics":
        return "⚛️";
      case "chemistry":
        return "🧪";
      case "mathematics":
        return "🧮";
      default:
        return "📚";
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
      default:
        return "from-gray-500 to-gray-600";
    }
  };

  return (
    <Layout>
      <div className="container mx-auto py-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate("/")}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <GraduationCap className="w-8 h-8 text-blue-600" />
                CBSE Class 12 Lessons
              </h1>
              <p className="text-gray-600 mt-1">
                Master your subjects with comprehensive video lessons
              </p>
            </div>
          </div>
        </div>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
            <CardContent className="p-4 text-center">
              <BookOpen className="w-6 h-6 mx-auto mb-2" />
              <div className="text-2xl font-bold">{lessons.length}</div>
              <div className="text-sm opacity-90">Total Lessons</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
            <CardContent className="p-4 text-center">
              <Target className="w-6 h-6 mx-auto mb-2" />
              <div className="text-2xl font-bold">3</div>
              <div className="text-sm opacity-90">Subjects</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-500 to-purple-600 text-white">
            <CardContent className="p-4 text-center">
              <Clock className="w-6 h-6 mx-auto mb-2" />
              <div className="text-2xl font-bold">
                {Math.round(
                  lessons.reduce((acc, l) => acc + l.duration, 0) / 60,
                )}
              </div>
              <div className="text-sm opacity-90">Hours Content</div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-orange-500 to-orange-600 text-white">
            <CardContent className="p-4 text-center">
              <Star className="w-6 h-6 mx-auto mb-2" />
              <div className="text-2xl font-bold">HD</div>
              <div className="text-sm opacity-90">Quality Videos</div>
            </CardContent>
          </Card>
        </div>

        {/* Search and Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              Find Your Perfect Lesson
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search lessons..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="px-3 py-2 border rounded-md bg-white"
                >
                  <option value="all">All Subjects</option>
                  <option value="physics">Physics</option>
                  <option value="chemistry">Chemistry</option>
                  <option value="mathematics">Mathematics</option>
                </select>

                <select
                  value={selectedDifficulty}
                  onChange={(e) => setSelectedDifficulty(e.target.value)}
                  className="px-3 py-2 border rounded-md bg-white"
                >
                  <option value="all">All Levels</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Lessons Content */}
        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">
              All Lessons ({filteredLessons.length})
            </TabsTrigger>
            <TabsTrigger value="physics">
              ⚛️ Physics ({lessonsBySubject.physics.length})
            </TabsTrigger>
            <TabsTrigger value="chemistry">
              🧪 Chemistry ({lessonsBySubject.chemistry.length})
            </TabsTrigger>
            <TabsTrigger value="mathematics">
              🧮 Mathematics ({lessonsBySubject.mathematics.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-6">
            {Object.entries(lessonsBySubject).map(
              ([subject, subjectLessons]) =>
                subjectLessons.length > 0 && (
                  <div key={subject}>
                    <div
                      className={`bg-gradient-to-r ${getSubjectColor(subject)} text-white p-4 rounded-lg mb-4`}
                    >
                      <h2 className="text-xl font-bold flex items-center gap-2">
                        <span className="text-2xl">
                          {getSubjectIcon(subject)}
                        </span>
                        {subject.charAt(0).toUpperCase() + subject.slice(1)}{" "}
                        Lessons
                      </h2>
                      <p className="text-sm opacity-90 mt-1">
                        {subjectLessons.length} lessons •{" "}
                        {subjectLessons.reduce((acc, l) => acc + l.duration, 0)}{" "}
                        minutes
                      </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {subjectLessons.map((lesson) => (
                        <LessonCard key={lesson.id} {...lesson} />
                      ))}
                    </div>
                  </div>
                ),
            )}
          </TabsContent>

          {(["physics", "chemistry", "mathematics"] as const).map((subject) => (
            <TabsContent key={subject} value={subject} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {lessonsBySubject[subject].map((lesson) => (
                  <LessonCard key={lesson.id} {...lesson} />
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>

        {filteredLessons.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-600 mb-2">
                No lessons found
              </h3>
              <p className="text-gray-500">
                Try adjusting your search or filters
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </Layout>
  );
};

export default LessonsPage;
