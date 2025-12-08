import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  ArrowLeft,
  Play,
  Clock,
  Search,
  BookOpen,
  Star,
  CheckCircle,
  Trophy,
  Lock,
  Filter,
  X,
} from "lucide-react";
import { toast } from "@/components/ui/accessible-toast";
import VideoPlayer from "./VideoPlayer";
import StudentProgress from "./StudentProgress";

interface Lesson {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  duration: string;
  difficulty: "easy" | "medium" | "hard";
  topic: string;
  thumbnailUrl?: string;
  rating?: number;
  views?: number;
}

interface LessonSelectionProps {
  subject: string;
  onSelectLesson: (lesson: Lesson) => void;
  onBack: () => void;
}

interface LessonProgress {
  completed: boolean;
  locked: boolean;
  score?: number;
  points?: number;
}

const LessonSelection: React.FC<LessonSelectionProps> = ({
  subject,
  onSelectLesson,
  onBack,
}) => {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [filteredLessons, setFilteredLessons] = useState<Lesson[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("all");
  const [selectedChapter, setSelectedChapter] = useState<string>("all");
  const [isLoading, setIsLoading] = useState(true);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
  const [lessonProgress, setLessonProgress] = useState<
    Record<string, LessonProgress>
  >({});

  // CBSE lesson data organized by subject and chapter
  const generateLessons = (subject: string): Lesson[] => {
    // Map subject IDs to display names
    const subjectMapping: Record<string, string> = {
      physics: "Physics",
      chemistry: "Chemistry",
      mathematics: "Mathematics",
      biology: "Biology",
      english: "English",
      computer_science: "Computer Science",
      accountancy: "Accountancy",
      economics: "Economics",
      business_studies: "Business Studies",
      history: "History",
      political_science: "Political Science",
    };

    const subjectName = subjectMapping[subject] || subject;

    const subjectLessons: Record<string, Lesson[]> = {
      Physics: [
        // Chapter 1: Electric Charges and Fields
        {
          id: "phy-1",
          title: "Electric Charges and Fields",
          description:
            "CBSE Class 12 Physics - Electric charge, Coulomb's law, and electric field.",
          videoUrl: "https://www.youtube.com/watch?v=ZM8ECpBuQYE",
          duration: "28:30",
          difficulty: "medium",
          topic: "Chapter 1: Electric Charges and Fields",
          rating: 4.8,
          views: 145000,
        },
        {
          id: "phy-2",
          title: "Electric Field and Electric Dipole",
          description:
            "CBSE Class 12 Physics - Electric field due to point charges and electric dipole.",
          videoUrl: "https://www.youtube.com/watch?v=kKKM8Y-u7ds",
          duration: "32:45",
          difficulty: "medium",
          topic: "Chapter 1: Electric Charges and Fields",
          rating: 4.9,
          views: 128000,
        },
        {
          id: "phy-3",
          title: "Gauss's Law",
          description:
            "CBSE Class 12 Physics - Gauss's law and its applications.",
          videoUrl: "https://www.youtube.com/watch?v=w4QFJb9a8vo",
          duration: "25:20",
          difficulty: "hard",
          topic: "Chapter 1: Electric Charges and Fields",
          rating: 4.7,
          views: 98000,
        },
        // Chapter 2: Electrostatic Potential and Capacitance
        {
          id: "phy-4",
          title: "Electrostatic Potential",
          description:
            "CBSE Class 12 Physics - Electric potential, potential difference, and equipotential surfaces.",
          videoUrl: "https://www.youtube.com/watch?v=mc979OhitAg",
          duration: "30:10",
          difficulty: "medium",
          topic: "Chapter 2: Electrostatic Potential",
          rating: 4.6,
          views: 112000,
        },
        {
          id: "phy-5",
          title: "Capacitors and Capacitance",
          description:
            "CBSE Class 12 Physics - Capacitors, capacitance, and energy stored in capacitors.",
          videoUrl: "https://www.youtube.com/watch?v=N7tIi71-AjA",
          duration: "27:15",
          difficulty: "medium",
          topic: "Chapter 2: Electrostatic Potential",
          rating: 4.8,
          views: 95000,
        },
        {
          id: "phy-6",
          title: "Combination of Capacitors",
          description:
            "CBSE Class 12 Physics - Series and parallel combination of capacitors.",
          videoUrl: "https://www.youtube.com/watch?v=Oh4m8Ees-3Q",
          duration: "24:30",
          difficulty: "medium",
          topic: "Chapter 2: Electrostatic Potential",
          rating: 4.5,
          views: 87000,
        },
        // Chapter 3: Current Electricity
        {
          id: "phy-7",
          title: "Electric Current and Resistance",
          description:
            "CBSE Class 12 Physics - Electric current, drift velocity, and resistance.",
          videoUrl: "https://www.youtube.com/watch?v=kKKM8Y-u7ds",
          duration: "26:45",
          difficulty: "easy",
          topic: "Chapter 3: Current Electricity",
          rating: 4.9,
          views: 135000,
        },
        {
          id: "phy-8",
          title: "Ohm's Law and Resistivity",
          description:
            "CBSE Class 12 Physics - Ohm's law, resistivity, and temperature dependence.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "29:20",
          difficulty: "easy",
          topic: "Chapter 3: Current Electricity",
          rating: 4.8,
          views: 118000,
        },
        {
          id: "phy-9",
          title: "Kirchhoff's Laws",
          description:
            "CBSE Class 12 Physics - Kirchhoff's current and voltage laws with circuit analysis.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "33:15",
          difficulty: "medium",
          topic: "Chapter 3: Current Electricity",
          rating: 4.6,
          views: 102000,
        },
        // Chapter 4: Moving Charges and Magnetism
        {
          id: "phy-10",
          title: "Magnetic Force on Moving Charges",
          description:
            "CBSE Class 12 Physics - Lorentz force and motion of charged particles in magnetic field.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "31:30",
          difficulty: "medium",
          topic: "Chapter 4: Moving Charges and Magnetism",
          rating: 4.9,
          views: 125000,
        },
        {
          id: "phy-11",
          title: "Magnetic Field due to Current",
          description:
            "CBSE Class 12 Physics - Biot-Savart law and Ampere's circuital law.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "35:45",
          difficulty: "hard",
          topic: "Chapter 4: Moving Charges and Magnetism",
          rating: 4.7,
          views: 89000,
        },
        {
          id: "phy-12",
          title: "Force between Current-carrying Conductors",
          description:
            "CBSE Class 12 Physics - Force between parallel current-carrying conductors.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "22:20",
          difficulty: "medium",
          topic: "Chapter 4: Moving Charges and Magnetism",
          rating: 4.8,
          views: 76000,
        },
        // Chapter 5: Magnetism and Matter
        {
          id: "phy-13",
          title: "Magnetism and Matter",
          description:
            "CBSE Class 12 Physics - Magnetic dipole, Earth's magnetism, and magnetic materials.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "28:15",
          difficulty: "medium",
          topic: "Chapter 5: Magnetism and Matter",
          rating: 4.7,
          views: 92000,
        },
        {
          id: "phy-14",
          title: "Magnetic Properties of Materials",
          description:
            "CBSE Class 12 Physics - Diamagnetic, paramagnetic, and ferromagnetic materials.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "25:40",
          difficulty: "medium",
          topic: "Chapter 5: Magnetism and Matter",
          rating: 4.6,
          views: 78000,
        },
        // Chapter 6: Electromagnetic Induction
        {
          id: "phy-15",
          title: "Electromagnetic Induction",
          description:
            "CBSE Class 12 Physics - Faraday's law, Lenz's law, and induced EMF.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "32:50",
          difficulty: "hard",
          topic: "Chapter 6: Electromagnetic Induction",
          rating: 4.8,
          views: 105000,
        },
        {
          id: "phy-16",
          title: "Self and Mutual Inductance",
          description:
            "CBSE Class 12 Physics - Self-inductance, mutual inductance, and energy in inductor.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "29:30",
          difficulty: "hard",
          topic: "Chapter 6: Electromagnetic Induction",
          rating: 4.7,
          views: 84000,
        },
        // Chapter 7: Alternating Current
        {
          id: "phy-17",
          title: "Alternating Current",
          description:
            "CBSE Class 12 Physics - AC voltage, current, and power in AC circuits.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "34:25",
          difficulty: "hard",
          topic: "Chapter 7: Alternating Current",
          rating: 4.6,
          views: 97000,
        },
        {
          id: "phy-18",
          title: "LCR Circuits and Resonance",
          description:
            "CBSE Class 12 Physics - LCR circuits, impedance, and resonance in AC circuits.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "38:15",
          difficulty: "hard",
          topic: "Chapter 7: Alternating Current",
          rating: 4.8,
          views: 72000,
        },
        // Chapter 8: Electromagnetic Waves
        {
          id: "phy-19",
          title: "Electromagnetic Waves",
          description:
            "CBSE Class 12 Physics - Maxwell's equations, electromagnetic spectrum, and wave propagation.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "35:20",
          difficulty: "hard",
          topic: "Chapter 8: Electromagnetic Waves",
          rating: 4.7,
          views: 89000,
        },
        {
          id: "phy-20",
          title: "Properties of EM Waves",
          description:
            "CBSE Class 12 Physics - Speed, wavelength, frequency of electromagnetic waves.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "28:45",
          difficulty: "medium",
          topic: "Chapter 8: Electromagnetic Waves",
          rating: 4.6,
          views: 76000,
        },
        // Chapter 9: Ray Optics and Optical Instruments
        {
          id: "phy-21",
          title: "Reflection and Refraction",
          description:
            "CBSE Class 12 Physics - Laws of reflection, Snell's law, and total internal reflection.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "32:30",
          difficulty: "medium",
          topic: "Chapter 9: Ray Optics",
          rating: 4.8,
          views: 125000,
        },
        {
          id: "phy-22",
          title: "Lenses and Mirrors",
          description:
            "CBSE Class 12 Physics - Lens formula, mirror equation, and magnification.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "36:15",
          difficulty: "medium",
          topic: "Chapter 9: Ray Optics",
          rating: 4.7,
          views: 118000,
        },
        {
          id: "phy-23",
          title: "Optical Instruments",
          description:
            "CBSE Class 12 Physics - Microscope, telescope, and human eye.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "29:40",
          difficulty: "medium",
          topic: "Chapter 9: Ray Optics",
          rating: 4.5,
          views: 95000,
        },
        // Chapter 10: Wave Optics
        {
          id: "phy-24",
          title: "Wave Nature of Light",
          description:
            "CBSE Class 12 Physics - Huygens principle, interference, and Young's double slit.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "34:25",
          difficulty: "hard",
          topic: "Chapter 10: Wave Optics",
          rating: 4.9,
          views: 102000,
        },
        {
          id: "phy-25",
          title: "Diffraction and Polarization",
          description:
            "CBSE Class 12 Physics - Single slit diffraction, polarization of light waves.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "31:50",
          difficulty: "hard",
          topic: "Chapter 10: Wave Optics",
          rating: 4.6,
          views: 87000,
        },
        // Chapter 11: Dual Nature of Radiation and Matter
        {
          id: "phy-26",
          title: "Photoelectric Effect",
          description:
            "CBSE Class 12 Physics - Einstein's photoelectric equation, work function.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "33:15",
          difficulty: "hard",
          topic: "Chapter 11: Dual Nature",
          rating: 4.8,
          views: 115000,
        },
        {
          id: "phy-27",
          title: "de Broglie Wavelength",
          description:
            "CBSE Class 12 Physics - Matter waves, de Broglie hypothesis, and wave-particle duality.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "27:30",
          difficulty: "hard",
          topic: "Chapter 11: Dual Nature",
          rating: 4.7,
          views: 92000,
        },
        // Chapter 12: Atoms
        {
          id: "phy-28",
          title: "Atomic Models",
          description:
            "CBSE Class 12 Physics - Rutherford and Bohr atomic models, energy levels.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "30:45",
          difficulty: "medium",
          topic: "Chapter 12: Atoms",
          rating: 4.6,
          views: 108000,
        },
        {
          id: "phy-29",
          title: "Hydrogen Spectrum",
          description:
            "CBSE Class 12 Physics - Emission and absorption spectra, Rydberg formula.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "28:20",
          difficulty: "hard",
          topic: "Chapter 12: Atoms",
          rating: 4.5,
          views: 85000,
        },
        // Chapter 13: Nuclei
        {
          id: "phy-30",
          title: "Nuclear Physics",
          description:
            "CBSE Class 12 Physics - Nuclear structure, binding energy, and mass defect.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "35:10",
          difficulty: "hard",
          topic: "Chapter 13: Nuclei",
          rating: 4.7,
          views: 96000,
        },
        {
          id: "phy-31",
          title: "Radioactivity",
          description:
            "CBSE Class 12 Physics - Alpha, beta, gamma decay, half-life, and decay law.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "32:35",
          difficulty: "hard",
          topic: "Chapter 13: Nuclei",
          rating: 4.8,
          views: 89000,
        },
        // Chapter 14: Semiconductor Electronics
        {
          id: "phy-32",
          title: "Semiconductor Devices",
          description:
            "CBSE Class 12 Physics - p-n junction, diode characteristics, and applications.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "37:25",
          difficulty: "medium",
          topic: "Chapter 14: Semiconductor Electronics",
          rating: 4.6,
          views: 112000,
        },
        {
          id: "phy-33",
          title: "Transistors and Logic Gates",
          description:
            "CBSE Class 12 Physics - Transistor action, amplifiers, and digital electronics.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "34:50",
          difficulty: "hard",
          topic: "Chapter 14: Semiconductor Electronics",
          rating: 4.7,
          views: 98000,
        },
      ],
      Chemistry: [
        // Chapter 1: The Solid State
        {
          id: "chem-1",
          title: "The Solid State",
          description:
            "CBSE Class 12 Chemistry - Crystal lattices, unit cells, and packing efficiency.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "32:45",
          difficulty: "medium",
          topic: "Chapter 1: The Solid State",
          rating: 4.7,
          views: 125000,
        },
        {
          id: "chem-2",
          title: "Defects in Solids",
          description:
            "CBSE Class 12 Chemistry - Point defects, Schottky and Frenkel defects.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "28:20",
          difficulty: "medium",
          topic: "Chapter 1: The Solid State",
          rating: 4.8,
          views: 98000,
        },
        // Chapter 2: Solutions
        {
          id: "chem-3",
          title: "Types of Solutions",
          description:
            "CBSE Class 12 Chemistry - Solutions, concentration terms, and solubility.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "26:15",
          difficulty: "easy",
          topic: "Chapter 2: Solutions",
          rating: 4.6,
          views: 115000,
        },
        {
          id: "chem-4",
          title: "Colligative Properties",
          description:
            "CBSE Class 12 Chemistry - Osmotic pressure, boiling point elevation, freezing point depression.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "35:30",
          difficulty: "medium",
          topic: "Chapter 2: Solutions",
          rating: 4.9,
          views: 142000,
        },
        // Chapter 3: Electrochemistry
        {
          id: "chem-5",
          title: "Electrochemical Cells",
          description:
            "CBSE Class 12 Chemistry - Galvanic cells, electrode potential, and EMF.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "31:45",
          difficulty: "medium",
          topic: "Chapter 3: Electrochemistry",
          rating: 4.7,
          views: 108000,
        },
        {
          id: "chem-6",
          title: "Electrolysis and Faraday's Laws",
          description:
            "CBSE Class 12 Chemistry - Electrolysis, Faraday's laws, and electroplating.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "29:20",
          difficulty: "medium",
          topic: "Chapter 3: Electrochemistry",
          rating: 4.8,
          views: 95000,
        },
        // Chapter 4: Chemical Kinetics
        {
          id: "chem-7",
          title: "Rate of Chemical Reactions",
          description:
            "CBSE Class 12 Chemistry - Rate law, order of reaction, and rate constant.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "33:15",
          difficulty: "medium",
          topic: "Chapter 4: Chemical Kinetics",
          rating: 4.7,
          views: 118000,
        },
        {
          id: "chem-8",
          title: "Factors Affecting Rate of Reaction",
          description:
            "CBSE Class 12 Chemistry - Temperature, concentration, catalyst effects on reaction rate.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "27:40",
          difficulty: "medium",
          topic: "Chapter 4: Chemical Kinetics",
          rating: 4.6,
          views: 89000,
        },
        // Chapter 5: Surface Chemistry
        {
          id: "chem-9",
          title: "Adsorption and Catalysis",
          description:
            "CBSE Class 12 Chemistry - Adsorption isotherms, catalysis, and colloids.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "30:50",
          difficulty: "medium",
          topic: "Chapter 5: Surface Chemistry",
          rating: 4.8,
          views: 102000,
        },
        // Chapter 6: General Principles of Metallurgy
        {
          id: "chem-10",
          title: "Metallurgy Principles",
          description:
            "CBSE Class 12 Chemistry - Extraction of metals, reduction, and refining processes.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "34:30",
          difficulty: "medium",
          topic: "Chapter 6: Metallurgy",
          rating: 4.7,
          views: 87000,
        },
        // Chapter 7: The p-Block Elements
        {
          id: "chem-11",
          title: "Group 15 Elements",
          description:
            "CBSE Class 12 Chemistry - Nitrogen family, properties, and compounds.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "28:15",
          difficulty: "medium",
          topic: "Chapter 7: p-Block Elements",
          rating: 4.9,
          views: 96000,
        },
        {
          id: "chem-12",
          title: "Group 16 and 17 Elements",
          description:
            "CBSE Class 12 Chemistry - Oxygen and halogen families, properties and uses.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "32:45",
          difficulty: "medium",
          topic: "Chapter 7: p-Block Elements",
          rating: 4.6,
          views: 78000,
        },
        // Chapter 8: The d and f Block Elements
        {
          id: "chem-13",
          title: "Transition Elements",
          description:
            "CBSE Class 12 Chemistry - d-block elements, properties, and complex formation.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "36:20",
          difficulty: "hard",
          topic: "Chapter 8: d and f Block Elements",
          rating: 4.5,
          views: 85000,
        },
        {
          id: "chem-14",
          title: "Lanthanoids and Actinoids",
          description:
            "CBSE Class 12 Chemistry - f-block elements, lanthanoid contraction, and properties.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "25:30",
          difficulty: "hard",
          topic: "Chapter 8: d and f Block Elements",
          rating: 4.7,
          views: 72000,
        },
        // Chapter 9: Coordination Compounds
        {
          id: "chem-15",
          title: "Coordination Compounds",
          description:
            "CBSE Class 12 Chemistry - Werner's theory, nomenclature, and isomerism.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "35:45",
          difficulty: "hard",
          topic: "Chapter 9: Coordination Compounds",
          rating: 4.8,
          views: 95000,
        },
        {
          id: "chem-16",
          title: "Bonding in Coordination Compounds",
          description:
            "CBSE Class 12 Chemistry - VBT, CFT, and magnetic properties of complexes.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "38:20",
          difficulty: "hard",
          topic: "Chapter 9: Coordination Compounds",
          rating: 4.6,
          views: 82000,
        },
        // Chapter 10: Haloalkanes and Haloarenes
        {
          id: "chem-17",
          title: "Haloalkanes and Haloarenes",
          description:
            "CBSE Class 12 Chemistry - Nomenclature, preparation, and properties.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "32:15",
          difficulty: "medium",
          topic: "Chapter 10: Haloalkanes and Haloarenes",
          rating: 4.7,
          views: 108000,
        },
        {
          id: "chem-18",
          title: "Reactions of Haloalkanes",
          description:
            "CBSE Class 12 Chemistry - SN1, SN2, elimination reactions, and mechanisms.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "34:50",
          difficulty: "hard",
          topic: "Chapter 10: Haloalkanes and Haloarenes",
          rating: 4.8,
          views: 89000,
        },
        // Chapter 11: Alcohols, Phenols and Ethers
        {
          id: "chem-19",
          title: "Alcohols, Phenols and Ethers",
          description:
            "CBSE Class 12 Chemistry - Classification, nomenclature, and preparation methods.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "36:30",
          difficulty: "medium",
          topic: "Chapter 11: Alcohols, Phenols and Ethers",
          rating: 4.6,
          views: 115000,
        },
        {
          id: "chem-20",
          title: "Reactions of Alcohols and Phenols",
          description:
            "CBSE Class 12 Chemistry - Oxidation, dehydration, and substitution reactions.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "33:25",
          difficulty: "medium",
          topic: "Chapter 11: Alcohols, Phenols and Ethers",
          rating: 4.7,
          views: 96000,
        },
        // Chapter 12: Aldehydes, Ketones and Carboxylic Acids
        {
          id: "chem-21",
          title: "Aldehydes and Ketones",
          description:
            "CBSE Class 12 Chemistry - Structure, nomenclature, and preparation of carbonyl compounds.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "35:15",
          difficulty: "medium",
          topic: "Chapter 12: Aldehydes and Ketones",
          rating: 4.8,
          views: 125000,
        },
        {
          id: "chem-22",
          title: "Carboxylic Acids",
          description:
            "CBSE Class 12 Chemistry - Preparation, properties, and reactions of carboxylic acids.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "31:40",
          difficulty: "medium",
          topic: "Chapter 12: Aldehydes and Ketones",
          rating: 4.5,
          views: 102000,
        },
        // Chapter 13: Amines
        {
          id: "chem-23",
          title: "Amines",
          description:
            "CBSE Class 12 Chemistry - Classification, nomenclature, and preparation of amines.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "29:50",
          difficulty: "medium",
          topic: "Chapter 13: Amines",
          rating: 4.6,
          views: 87000,
        },
        {
          id: "chem-24",
          title: "Diazonium Salts",
          description:
            "CBSE Class 12 Chemistry - Preparation and reactions of diazonium salts.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "27:35",
          difficulty: "hard",
          topic: "Chapter 13: Amines",
          rating: 4.7,
          views: 75000,
        },
        // Chapter 14: Biomolecules
        {
          id: "chem-25",
          title: "Carbohydrates",
          description:
            "CBSE Class 12 Chemistry - Monosaccharides, disaccharides, and polysaccharides.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "33:20",
          difficulty: "medium",
          topic: "Chapter 14: Biomolecules",
          rating: 4.8,
          views: 118000,
        },
        {
          id: "chem-26",
          title: "Proteins and Nucleic Acids",
          description:
            "CBSE Class 12 Chemistry - Amino acids, proteins, DNA, and RNA structure.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "37:45",
          difficulty: "hard",
          topic: "Chapter 14: Biomolecules",
          rating: 4.7,
          views: 95000,
        },
        // Chapter 15: Polymers
        {
          id: "chem-27",
          title: "Polymers",
          description:
            "CBSE Class 12 Chemistry - Classification, polymerization, and important polymers.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "30:25",
          difficulty: "medium",
          topic: "Chapter 15: Polymers",
          rating: 4.6,
          views: 89000,
        },
        // Chapter 16: Chemistry in Everyday Life
        {
          id: "chem-28",
          title: "Chemistry in Everyday Life",
          description:
            "CBSE Class 12 Chemistry - Drugs, medicines, food chemistry, and cleansing agents.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "28:15",
          difficulty: "easy",
          topic: "Chapter 16: Chemistry in Everyday Life",
          rating: 4.5,
          views: 112000,
        },
      ],
      Mathematics: [
        // Chapter 1: Relations and Functions
        {
          id: "math-1",
          title: "Relations and Functions",
          description:
            "CBSE Class 12 Mathematics - Types of relations, functions, and their properties.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "31:30",
          difficulty: "medium",
          topic: "Chapter 1: Relations and Functions",
          rating: 4.9,
          views: 165000,
        },
        {
          id: "math-2",
          title: "Inverse Trigonometric Functions",
          description:
            "CBSE Class 12 Mathematics - Inverse trigonometric functions and their properties.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "28:45",
          difficulty: "medium",
          topic: "Chapter 1: Relations and Functions",
          rating: 4.7,
          views: 128000,
        },
        // Chapter 2: Matrices
        {
          id: "math-3",
          title: "Introduction to Matrices",
          description:
            "CBSE Class 12 Mathematics - Types of matrices, operations on matrices.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "32:20",
          difficulty: "easy",
          topic: "Chapter 2: Matrices",
          rating: 4.8,
          views: 145000,
        },
        {
          id: "math-4",
          title: "Determinants",
          description:
            "CBSE Class 12 Mathematics - Determinants, properties, and applications.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "35:15",
          difficulty: "medium",
          topic: "Chapter 2: Matrices",
          rating: 4.6,
          views: 118000,
        },
        // Chapter 3: Continuity and Differentiability
        {
          id: "math-5",
          title: "Continuity and Differentiability",
          description:
            "CBSE Class 12 Mathematics - Limits, continuity, and differentiability of functions.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "38:40",
          difficulty: "hard",
          topic: "Chapter 3: Continuity and Differentiability",
          rating: 4.8,
          views: 135000,
        },
        {
          id: "math-6",
          title: "Derivatives and Applications",
          description:
            "CBSE Class 12 Mathematics - Chain rule, derivatives of composite functions.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "33:50",
          difficulty: "hard",
          topic: "Chapter 3: Continuity and Differentiability",
          rating: 4.7,
          views: 112000,
        },
        // Chapter 4: Applications of Derivatives
        {
          id: "math-7",
          title: "Applications of Derivatives",
          description:
            "CBSE Class 12 Mathematics - Rate of change, tangents, normals, and optimization.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "36:30",
          difficulty: "hard",
          topic: "Chapter 4: Applications of Derivatives",
          rating: 4.5,
          views: 98000,
        },
        {
          id: "math-8",
          title: "Maxima and Minima",
          description:
            "CBSE Class 12 Mathematics - Finding maximum and minimum values using derivatives.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "29:15",
          difficulty: "hard",
          topic: "Chapter 4: Applications of Derivatives",
          rating: 4.6,
          views: 85000,
        },
        // Chapter 5: Integrals
        {
          id: "math-9",
          title: "Indefinite Integrals",
          description:
            "CBSE Class 12 Mathematics - Integration as inverse of differentiation, basic integrals.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "34:45",
          difficulty: "medium",
          topic: "Chapter 5: Integrals",
          rating: 4.7,
          views: 142000,
        },
        {
          id: "math-10",
          title: "Definite Integrals",
          description:
            "CBSE Class 12 Mathematics - Fundamental theorem of calculus, definite integrals.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "31:20",
          difficulty: "hard",
          topic: "Chapter 5: Integrals",
          rating: 4.4,
          views: 95000,
        },
        // Chapter 6: Applications of Integrals
        {
          id: "math-11",
          title: "Area under Curves",
          description:
            "CBSE Class 12 Mathematics - Finding area using integration, area between curves.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "28:10",
          difficulty: "medium",
          topic: "Chapter 6: Applications of Integrals",
          rating: 4.8,
          views: 108000,
        },
        // Chapter 7: Differential Equations
        {
          id: "math-12",
          title: "Differential Equations",
          description:
            "CBSE Class 12 Mathematics - Formation and solution of differential equations.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "35:35",
          difficulty: "hard",
          topic: "Chapter 7: Differential Equations",
          rating: 4.6,
          views: 89000,
        },
        // Chapter 8: Vector Algebra
        {
          id: "math-13",
          title: "Vector Algebra",
          description:
            "CBSE Class 12 Mathematics - Vectors, scalar and vector products, applications.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "32:25",
          difficulty: "medium",
          topic: "Chapter 8: Vector Algebra",
          rating: 4.7,
          views: 115000,
        },
        // Chapter 9: Three Dimensional Geometry
        {
          id: "math-14",
          title: "Three Dimensional Geometry",
          description:
            "CBSE Class 12 Mathematics - Direction cosines, equation of line and plane in 3D.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "37:15",
          difficulty: "hard",
          topic: "Chapter 9: Three Dimensional Geometry",
          rating: 4.5,
          views: 78000,
        },
        // Chapter 10: Linear Programming
        {
          id: "math-15",
          title: "Linear Programming",
          description:
            "CBSE Class 12 Mathematics - Linear programming problems, graphical method.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "26:40",
          difficulty: "medium",
          topic: "Chapter 10: Linear Programming",
          rating: 4.6,
          views: 92000,
        },
        // Chapter 11: Probability
        {
          id: "math-16",
          title: "Conditional Probability",
          description:
            "CBSE Class 12 Mathematics - Conditional probability, Bayes' theorem, random variables.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "33:50",
          difficulty: "medium",
          topic: "Chapter 11: Probability",
          rating: 4.8,
          views: 125000,
        },
      ],
      Biology: [
        // Chapter 1: Reproduction in Organisms
        {
          id: "bio-1",
          title: "Reproduction in Organisms",
          description:
            "CBSE Class 12 Biology - Types of reproduction, asexual and sexual reproduction.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "28:45",
          difficulty: "easy",
          topic: "Chapter 1: Reproduction in Organisms",
          rating: 4.7,
          views: 135000,
        },
        {
          id: "bio-2",
          title: "Modes of Reproduction",
          description:
            "CBSE Class 12 Biology - Vegetative propagation, fragmentation, and budding.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "25:30",
          difficulty: "easy",
          topic: "Chapter 1: Reproduction in Organisms",
          rating: 4.6,
          views: 118000,
        },
        // Chapter 2: Sexual Reproduction in Flowering Plants
        {
          id: "bio-3",
          title: "Sexual Reproduction in Plants",
          description:
            "CBSE Class 12 Biology - Flower structure, pollination, and fertilization.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "32:20",
          difficulty: "medium",
          topic: "Chapter 2: Sexual Reproduction in Plants",
          rating: 4.8,
          views: 125000,
        },
        {
          id: "bio-4",
          title: "Double Fertilization",
          description:
            "CBSE Class 12 Biology - Double fertilization process and seed development.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "26:15",
          difficulty: "medium",
          topic: "Chapter 2: Sexual Reproduction in Plants",
          rating: 4.5,
          views: 95000,
        },
        // Chapter 3: Human Reproduction
        {
          id: "bio-5",
          title: "Human Reproductive System",
          description:
            "CBSE Class 12 Biology - Male and female reproductive systems, gametogenesis.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "35:40",
          difficulty: "medium",
          topic: "Chapter 3: Human Reproduction",
          rating: 4.7,
          views: 142000,
        },
        {
          id: "bio-6",
          title: "Menstrual Cycle and Pregnancy",
          description:
            "CBSE Class 12 Biology - Menstrual cycle, fertilization, and embryonic development.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "31:50",
          difficulty: "medium",
          topic: "Chapter 3: Human Reproduction",
          rating: 4.6,
          views: 108000,
        },
        // Chapter 4: Reproductive Health
        {
          id: "bio-7",
          title: "Reproductive Health",
          description:
            "CBSE Class 12 Biology - Population control, contraceptive methods, and STDs.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "27:25",
          difficulty: "easy",
          topic: "Chapter 4: Reproductive Health",
          rating: 4.8,
          views: 98000,
        },
        // Chapter 5: Principles of Inheritance and Variation
        {
          id: "bio-8",
          title: "Mendel's Laws of Inheritance",
          description:
            "CBSE Class 12 Biology - Mendel's experiments, monohybrid and dihybrid crosses.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "38:15",
          difficulty: "medium",
          topic: "Chapter 5: Inheritance and Variation",
          rating: 4.9,
          views: 165000,
        },
        {
          id: "bio-9",
          title: "Chromosomal Disorders",
          description:
            "CBSE Class 12 Biology - Sex determination, genetic disorders, and mutations.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "29:30",
          difficulty: "medium",
          topic: "Chapter 5: Inheritance and Variation",
          rating: 4.6,
          views: 89000,
        },
        // Chapter 6: Molecular Basis of Inheritance
        {
          id: "bio-10",
          title: "DNA Structure and Replication",
          description:
            "CBSE Class 12 Biology - DNA structure, replication, and transcription.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "34:45",
          difficulty: "hard",
          topic: "Chapter 6: Molecular Basis of Inheritance",
          rating: 4.7,
          views: 125000,
        },
        {
          id: "bio-11",
          title: "Protein Synthesis",
          description:
            "CBSE Class 12 Biology - Transcription, translation, and genetic code.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "32:20",
          difficulty: "hard",
          topic: "Chapter 6: Molecular Basis of Inheritance",
          rating: 4.8,
          views: 112000,
        },
        // Chapter 7: Evolution
        {
          id: "bio-12",
          title: "Origin and Evolution of Life",
          description:
            "CBSE Class 12 Biology - Theories of evolution, natural selection, and speciation.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "36:50",
          difficulty: "medium",
          topic: "Chapter 7: Evolution",
          rating: 4.5,
          views: 95000,
        },
        {
          id: "bio-13",
          title: "Human Evolution",
          description:
            "CBSE Class 12 Biology - Human evolution, fossil evidence, and molecular evolution.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "28:35",
          difficulty: "medium",
          topic: "Chapter 7: Evolution",
          rating: 4.6,
          views: 78000,
        },
        // Chapter 8: Human Health and Disease
        {
          id: "bio-14",
          title: "Human Health and Disease",
          description:
            "CBSE Class 12 Biology - Common diseases, immunity, and immune system.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "32:45",
          difficulty: "medium",
          topic: "Chapter 8: Human Health and Disease",
          rating: 4.7,
          views: 125000,
        },
        {
          id: "bio-15",
          title: "Immunity and Vaccines",
          description:
            "CBSE Class 12 Biology - Types of immunity, vaccines, and immunization.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "29:20",
          difficulty: "medium",
          topic: "Chapter 8: Human Health and Disease",
          rating: 4.8,
          views: 108000,
        },
        // Chapter 9: Strategies for Enhancement in Food Production
        {
          id: "bio-16",
          title: "Plant Breeding",
          description:
            "CBSE Class 12 Biology - Plant breeding, hybridization, and crop improvement.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "31:15",
          difficulty: "medium",
          topic: "Chapter 9: Food Production Enhancement",
          rating: 4.6,
          views: 89000,
        },
        {
          id: "bio-17",
          title: "Animal Husbandry",
          description:
            "CBSE Class 12 Biology - Animal breeding, dairy farming, and poultry.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "27:40",
          difficulty: "easy",
          topic: "Chapter 9: Food Production Enhancement",
          rating: 4.5,
          views: 95000,
        },
        // Chapter 10: Microbes in Human Welfare
        {
          id: "bio-18",
          title: "Microbes in Human Welfare",
          description:
            "CBSE Class 12 Biology - Beneficial microbes, fermentation, and antibiotics.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "33:50",
          difficulty: "medium",
          topic: "Chapter 10: Microbes in Human Welfare",
          rating: 4.7,
          views: 112000,
        },
        {
          id: "bio-19",
          title: "Sewage Treatment and Biogas",
          description:
            "CBSE Class 12 Biology - Sewage treatment, biogas production, and biofertilizers.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "26:30",
          difficulty: "easy",
          topic: "Chapter 10: Microbes in Human Welfare",
          rating: 4.4,
          views: 87000,
        },
        // Chapter 11: Biotechnology Principles and Processes
        {
          id: "bio-20",
          title: "Biotechnology Principles",
          description:
            "CBSE Class 12 Biology - Genetic engineering, recombinant DNA technology.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "35:25",
          difficulty: "hard",
          topic: "Chapter 11: Biotechnology Principles",
          rating: 4.8,
          views: 98000,
        },
        {
          id: "bio-21",
          title: "Tools of Biotechnology",
          description:
            "CBSE Class 12 Biology - Restriction enzymes, vectors, and cloning.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "32:15",
          difficulty: "hard",
          topic: "Chapter 11: Biotechnology Principles",
          rating: 4.6,
          views: 85000,
        },
        // Chapter 12: Biotechnology and its Applications
        {
          id: "bio-22",
          title: "Biotechnology Applications",
          description:
            "CBSE Class 12 Biology - Gene therapy, GMOs, and medical biotechnology.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "34:40",
          difficulty: "hard",
          topic: "Chapter 12: Biotechnology Applications",
          rating: 4.7,
          views: 92000,
        },
        {
          id: "bio-23",
          title: "Transgenic Animals and Plants",
          description:
            "CBSE Class 12 Biology - Transgenic organisms, applications, and ethical issues.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "28:55",
          difficulty: "medium",
          topic: "Chapter 12: Biotechnology Applications",
          rating: 4.5,
          views: 76000,
        },
        // Chapter 13: Organisms and Populations
        {
          id: "bio-24",
          title: "Organisms and Populations",
          description:
            "CBSE Class 12 Biology - Population ecology, growth patterns, and interactions.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "30:20",
          difficulty: "medium",
          topic: "Chapter 13: Organisms and Populations",
          rating: 4.6,
          views: 105000,
        },
        // Chapter 14: Ecosystem
        {
          id: "bio-25",
          title: "Ecosystem Structure and Function",
          description:
            "CBSE Class 12 Biology - Energy flow, food chains, and nutrient cycling.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "33:10",
          difficulty: "medium",
          topic: "Chapter 14: Ecosystem",
          rating: 4.8,
          views: 118000,
        },
        {
          id: "bio-26",
          title: "Ecological Pyramids",
          description:
            "CBSE Class 12 Biology - Pyramids of number, biomass, and energy.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "25:45",
          difficulty: "medium",
          topic: "Chapter 14: Ecosystem",
          rating: 4.5,
          views: 89000,
        },
        // Chapter 15: Biodiversity and Conservation
        {
          id: "bio-27",
          title: "Biodiversity and Conservation",
          description:
            "CBSE Class 12 Biology - Biodiversity patterns, threats, and conservation strategies.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "31:35",
          difficulty: "medium",
          topic: "Chapter 15: Biodiversity and Conservation",
          rating: 4.7,
          views: 96000,
        },
        // Chapter 16: Environmental Issues
        {
          id: "bio-28",
          title: "Environmental Issues",
          description:
            "CBSE Class 12 Biology - Air and water pollution, greenhouse effect, ozone depletion.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "29:25",
          difficulty: "easy",
          topic: "Chapter 16: Environmental Issues",
          rating: 4.6,
          views: 112000,
        },
      ],
      English: [
        // Prose: Flamingo
        {
          id: "eng-1",
          title: "The Last Lesson",
          description:
            "CBSE Class 12 English - Alphonse Daudet's story about linguistic chauvinism.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "26:30",
          difficulty: "easy",
          topic: "Prose: Flamingo",
          rating: 4.8,
          views: 165000,
        },
        {
          id: "eng-2",
          title: "Lost Spring",
          description:
            "CBSE Class 12 English - Anees Jung's essay on child labor and poverty.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "28:15",
          difficulty: "medium",
          topic: "Prose: Flamingo",
          rating: 4.6,
          views: 142000,
        },
        {
          id: "eng-3",
          title: "Deep Water",
          description:
            "CBSE Class 12 English - William Douglas's autobiographical account of overcoming fear.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "24:45",
          difficulty: "medium",
          topic: "Prose: Flamingo",
          rating: 4.7,
          views: 128000,
        },
        {
          id: "eng-4",
          title: "The Rattrap",
          description:
            "CBSE Class 12 English - Selma Lagerlöf's story about human dignity and kindness.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "25:20",
          difficulty: "easy",
          topic: "Prose: Flamingo",
          rating: 4.9,
          views: 135000,
        },
        // Poetry: Flamingo
        {
          id: "eng-5",
          title: "My Mother at Sixty-six",
          description:
            "CBSE Class 12 English - Kamala Das's poem about aging and separation anxiety.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "18:30",
          difficulty: "medium",
          topic: "Poetry: Flamingo",
          rating: 4.5,
          views: 118000,
        },
        {
          id: "eng-6",
          title: "An Elementary School Classroom",
          description:
            "CBSE Class 12 English - Stephen Spender's poem about social inequality in education.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "22:40",
          difficulty: "medium",
          topic: "Poetry: Flamingo",
          rating: 4.7,
          views: 105000,
        },
        {
          id: "eng-7",
          title: "Keeping Quiet",
          description:
            "CBSE Class 12 English - Pablo Neruda's poem about introspection and peace.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "19:15",
          difficulty: "medium",
          topic: "Poetry: Flamingo",
          rating: 4.8,
          views: 98000,
        },
        // Prose: Vistas
        {
          id: "eng-8",
          title: "The Third Level",
          description:
            "CBSE Class 12 English - Jack Finney's story about escapism and fantasy.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "23:50",
          difficulty: "medium",
          topic: "Prose: Vistas",
          rating: 4.6,
          views: 89000,
        },
        {
          id: "eng-9",
          title: "The Tiger King",
          description:
            "CBSE Class 12 English - Kalki's satirical story about power and superstition.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "27:25",
          difficulty: "easy",
          topic: "Prose: Vistas",
          rating: 4.7,
          views: 112000,
        },
        // Writing Skills
        {
          id: "eng-10",
          title: "Notice and Advertisement Writing",
          description:
            "CBSE Class 12 English - Format and techniques for notice and advertisement writing.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "28:40",
          difficulty: "easy",
          topic: "Writing Skills",
          rating: 4.8,
          views: 175000,
        },
        {
          id: "eng-11",
          title: "Letter Writing",
          description:
            "CBSE Class 12 English - Formal and informal letter writing with proper format.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "25:30",
          difficulty: "easy",
          topic: "Writing Skills",
          rating: 4.6,
          views: 158000,
        },
      ],
      "Computer Science": [
        // Chapter 1: Programming and Computational Thinking
        {
          id: "cs-1",
          title: "Programming and Computational Thinking",
          description:
            "CBSE Class 12 Computer Science - Problem solving, algorithms, and programming concepts.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "28:15",
          difficulty: "easy",
          topic: "Chapter 1: Programming and Computational Thinking",
          rating: 4.8,
          views: 145000,
        },
        {
          id: "cs-2",
          title: "Python Revision",
          description:
            "CBSE Class 12 Computer Science - Python fundamentals, data types, and operators.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "32:30",
          difficulty: "easy",
          topic: "Chapter 1: Programming and Computational Thinking",
          rating: 4.6,
          views: 128000,
        },
        {
          id: "cs-3",
          title: "Functions in Python",
          description:
            "CBSE Class 12 Computer Science - Function definition, parameters, and scope.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "35:45",
          difficulty: "medium",
          topic: "Chapter 1: Programming and Computational Thinking",
          rating: 4.7,
          views: 118000,
        },
        {
          id: "cs-4",
          title: "File Handling in Python",
          description:
            "CBSE Class 12 Computer Science - Reading, writing, and manipulating files.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "31:20",
          difficulty: "medium",
          topic: "Chapter 1: Programming and Computational Thinking",
          rating: 4.5,
          views: 95000,
        },
        {
          id: "cs-5",
          title: "Exception Handling",
          description:
            "CBSE Class 12 Computer Science - Try-except blocks, error handling in Python.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "26:10",
          difficulty: "medium",
          topic: "Chapter 1: Programming and Computational Thinking",
          rating: 4.9,
          views: 89000,
        },
        // Chapter 2: Computer Networks
        {
          id: "cs-6",
          title: "Introduction to Computer Networks",
          description:
            "CBSE Class 12 Computer Science - Network types, topologies, and protocols.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "33:25",
          difficulty: "medium",
          topic: "Chapter 2: Computer Networks",
          rating: 4.8,
          views: 112000,
        },
        {
          id: "cs-7",
          title: "Network Devices and Media",
          description:
            "CBSE Class 12 Computer Science - Routers, switches, hubs, and transmission media.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "29:40",
          difficulty: "medium",
          topic: "Chapter 2: Computer Networks",
          rating: 4.6,
          views: 98000,
        },
        {
          id: "cs-8",
          title: "Internet and Web Services",
          description:
            "CBSE Class 12 Computer Science - Internet, WWW, HTTP, and web technologies.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "27:15",
          difficulty: "easy",
          topic: "Chapter 2: Computer Networks",
          rating: 4.7,
          views: 125000,
        },
        // Chapter 3: Data Management
        {
          id: "cs-9",
          title: "Database Concepts",
          description:
            "CBSE Class 12 Computer Science - Database, DBMS, and relational model.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "34:50",
          difficulty: "medium",
          topic: "Chapter 3: Data Management",
          rating: 4.8,
          views: 135000,
        },
        {
          id: "cs-10",
          title: "SQL Basics",
          description:
            "CBSE Class 12 Computer Science - SQL commands, DDL, DML, and queries.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "38:30",
          difficulty: "medium",
          topic: "Chapter 3: Data Management",
          rating: 4.9,
          views: 142000,
        },
        {
          id: "cs-11",
          title: "Advanced SQL",
          description:
            "CBSE Class 12 Computer Science - Joins, functions, and complex queries.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "35:20",
          difficulty: "hard",
          topic: "Chapter 3: Data Management",
          rating: 4.7,
          views: 108000,
        },
        {
          id: "cs-12",
          title: "Database Connectivity with Python",
          description:
            "CBSE Class 12 Computer Science - MySQL-Python connectivity, CRUD operations.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "32:45",
          difficulty: "hard",
          topic: "Chapter 3: Data Management",
          rating: 4.6,
          views: 89000,
        },
        // Chapter 4: Society, Law and Ethics
        {
          id: "cs-13",
          title: "Digital Society and Netiquettes",
          description:
            "CBSE Class 12 Computer Science - Digital footprint, netiquettes, and communication.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "25:30",
          difficulty: "easy",
          topic: "Chapter 4: Society, Law and Ethics",
          rating: 4.5,
          views: 95000,
        },
        {
          id: "cs-14",
          title: "Data Protection and Privacy",
          description:
            "CBSE Class 12 Computer Science - Cyber security, data protection laws, and privacy.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "28:15",
          difficulty: "easy",
          topic: "Chapter 4: Society, Law and Ethics",
          rating: 4.7,
          views: 112000,
        },
        {
          id: "cs-15",
          title: "Intellectual Property Rights",
          description:
            "CBSE Class 12 Computer Science - IPR, copyright, patents, and licensing.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "24:40",
          difficulty: "easy",
          topic: "Chapter 4: Society, Law and Ethics",
          rating: 4.4,
          views: 78000,
        },
        // Additional Programming Topics
        {
          id: "cs-16",
          title: "Data Structures in Python",
          description:
            "CBSE Class 12 Computer Science - Lists, tuples, dictionaries, and sets.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "36:25",
          difficulty: "medium",
          topic: "Advanced Programming",
          rating: 4.8,
          views: 125000,
        },
        {
          id: "cs-17",
          title: "Object-Oriented Programming",
          description:
            "CBSE Class 12 Computer Science - Classes, objects, inheritance, and polymorphism.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "39:15",
          difficulty: "hard",
          topic: "Advanced Programming",
          rating: 4.6,
          views: 98000,
        },
        {
          id: "cs-18",
          title: "Stack and Queue Implementation",
          description:
            "CBSE Class 12 Computer Science - Stack and queue data structures using Python.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "33:50",
          difficulty: "hard",
          topic: "Advanced Programming",
          rating: 4.7,
          views: 85000,
        },
      ],
      Accountancy: [
        // Part A: Financial Accounting
        // Chapter 1: Accounting for Partnership Firms
        {
          id: "acc-1",
          title: "Partnership Fundamentals",
          description:
            "CBSE Class 12 Accountancy - Partnership deed, profit sharing, and capital accounts.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "32:30",
          difficulty: "medium",
          topic: "Chapter 1: Partnership Fundamentals",
          rating: 4.7,
          views: 135000,
        },
        {
          id: "acc-2",
          title: "Goodwill Valuation",
          description:
            "CBSE Class 12 Accountancy - Methods of goodwill valuation and treatment.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "35:45",
          difficulty: "medium",
          topic: "Chapter 1: Partnership Fundamentals",
          rating: 4.6,
          views: 118000,
        },
        {
          id: "acc-3",
          title: "Change in Profit Sharing Ratio",
          description:
            "CBSE Class 12 Accountancy - Adjustment entries for change in profit sharing ratio.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "29:20",
          difficulty: "medium",
          topic: "Chapter 1: Partnership Fundamentals",
          rating: 4.8,
          views: 125000,
        },
        // Chapter 2: Admission of a Partner
        {
          id: "acc-4",
          title: "Admission of a Partner",
          description:
            "CBSE Class 12 Accountancy - New partner admission, capital adjustment, and goodwill.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "38:15",
          difficulty: "medium",
          topic: "Chapter 2: Admission of a Partner",
          rating: 4.9,
          views: 142000,
        },
        {
          id: "acc-5",
          title: "Revaluation of Assets and Liabilities",
          description:
            "CBSE Class 12 Accountancy - Revaluation account and adjustment entries.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "31:40",
          difficulty: "medium",
          topic: "Chapter 2: Admission of a Partner",
          rating: 4.5,
          views: 108000,
        },
        // Chapter 3: Retirement/Death of a Partner
        {
          id: "acc-6",
          title: "Retirement of a Partner",
          description:
            "CBSE Class 12 Accountancy - Settlement of retiring partner's account.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "34:25",
          difficulty: "hard",
          topic: "Chapter 3: Retirement/Death of Partner",
          rating: 4.7,
          views: 95000,
        },
        {
          id: "acc-7",
          title: "Death of a Partner",
          description:
            "CBSE Class 12 Accountancy - Settlement of deceased partner's account and executor.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "30:50",
          difficulty: "hard",
          topic: "Chapter 3: Retirement/Death of Partner",
          rating: 4.6,
          views: 89000,
        },
        // Chapter 4: Dissolution of Partnership
        {
          id: "acc-8",
          title: "Dissolution of Partnership",
          description:
            "CBSE Class 12 Accountancy - Dissolution process, realization account, and settlement.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "36:30",
          difficulty: "hard",
          topic: "Chapter 4: Dissolution of Partnership",
          rating: 4.8,
          views: 112000,
        },
        // Part B: Company Accounts
        // Chapter 5: Company Formation
        {
          id: "acc-9",
          title: "Share Capital and Share Issue",
          description:
            "CBSE Class 12 Accountancy - Types of shares, share issue, and accounting treatment.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "33:15",
          difficulty: "medium",
          topic: "Chapter 5: Company Formation",
          rating: 4.7,
          views: 128000,
        },
        {
          id: "acc-10",
          title: "Issue of Debentures",
          description:
            "CBSE Class 12 Accountancy - Debenture issue, discount, and premium treatment.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "29:45",
          difficulty: "medium",
          topic: "Chapter 5: Company Formation",
          rating: 4.5,
          views: 98000,
        },
        // Chapter 6: Company Accounts
        {
          id: "acc-11",
          title: "Redemption of Preference Shares",
          description:
            "CBSE Class 12 Accountancy - Redemption process and accounting entries.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "32:20",
          difficulty: "hard",
          topic: "Chapter 6: Company Accounts",
          rating: 4.6,
          views: 85000,
        },
        {
          id: "acc-12",
          title: "Buyback of Shares",
          description:
            "CBSE Class 12 Accountancy - Share buyback provisions and accounting treatment.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "27:35",
          difficulty: "medium",
          topic: "Chapter 6: Company Accounts",
          rating: 4.4,
          views: 92000,
        },
        // Chapter 7: Financial Statements
        {
          id: "acc-13",
          title: "Financial Statements of Companies",
          description:
            "CBSE Class 12 Accountancy - Profit & Loss account and Balance Sheet of companies.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "35:50",
          difficulty: "medium",
          topic: "Chapter 7: Financial Statements",
          rating: 4.8,
          views: 145000,
        },
        // Chapter 8: Analysis of Financial Statements
        {
          id: "acc-14",
          title: "Financial Statement Analysis",
          description:
            "CBSE Class 12 Accountancy - Ratio analysis, comparative statements, and interpretation.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "38:25",
          difficulty: "hard",
          topic: "Chapter 8: Financial Statement Analysis",
          rating: 4.9,
          views: 125000,
        },
        {
          id: "acc-15",
          title: "Cash Flow Statement",
          description:
            "CBSE Class 12 Accountancy - Preparation of cash flow statement using indirect method.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "34:15",
          difficulty: "hard",
          topic: "Chapter 8: Financial Statement Analysis",
          rating: 4.7,
          views: 108000,
        },
      ],
      Economics: [
        // Part A: Introductory Microeconomics
        // Chapter 1: Introduction to Microeconomics
        {
          id: "eco-1",
          title: "Introduction to Microeconomics",
          description:
            "CBSE Class 12 Economics - Microeconomics scope, methodology, and basic concepts.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "28:15",
          difficulty: "easy",
          topic: "Chapter 1: Introduction to Microeconomics",
          rating: 4.7,
          views: 145000,
        },
        // Chapter 2: Theory of Consumer Behaviour
        {
          id: "eco-2",
          title: "Consumer Behaviour and Utility",
          description:
            "CBSE Class 12 Economics - Utility analysis, law of diminishing marginal utility.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "32:40",
          difficulty: "medium",
          topic: "Chapter 2: Consumer Behaviour",
          rating: 4.6,
          views: 125000,
        },
        {
          id: "eco-3",
          title: "Indifference Curve Analysis",
          description:
            "CBSE Class 12 Economics - Indifference curves, budget line, and consumer equilibrium.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "35:50",
          difficulty: "hard",
          topic: "Chapter 2: Consumer Behaviour",
          rating: 4.8,
          views: 98000,
        },
        // Chapter 3: Production and Costs
        {
          id: "eco-4",
          title: "Theory of Production",
          description:
            "CBSE Class 12 Economics - Production function, law of variable proportions.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "31:25",
          difficulty: "medium",
          topic: "Chapter 3: Production and Costs",
          rating: 4.7,
          views: 118000,
        },
        {
          id: "eco-5",
          title: "Cost Analysis",
          description:
            "CBSE Class 12 Economics - Types of costs, cost curves, and economies of scale.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "29:30",
          difficulty: "medium",
          topic: "Chapter 3: Production and Costs",
          rating: 4.5,
          views: 105000,
        },
        // Chapter 4: Theory of Firm under Perfect Competition
        {
          id: "eco-6",
          title: "Perfect Competition",
          description:
            "CBSE Class 12 Economics - Features of perfect competition, price determination.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "33:15",
          difficulty: "medium",
          topic: "Chapter 4: Perfect Competition",
          rating: 4.8,
          views: 112000,
        },
        {
          id: "eco-7",
          title: "Revenue Analysis",
          description:
            "CBSE Class 12 Economics - Total, average, and marginal revenue concepts.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "26:45",
          difficulty: "medium",
          topic: "Chapter 4: Perfect Competition",
          rating: 4.6,
          views: 89000,
        },
        // Chapter 5: Market Equilibrium
        {
          id: "eco-8",
          title: "Market Equilibrium",
          description:
            "CBSE Class 12 Economics - Demand and supply interaction, equilibrium price.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "30:20",
          difficulty: "medium",
          topic: "Chapter 5: Market Equilibrium",
          rating: 4.7,
          views: 125000,
        },
        {
          id: "eco-9",
          title: "Price Elasticity of Demand",
          description:
            "CBSE Class 12 Economics - Elasticity concepts, measurement, and applications.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "34:35",
          difficulty: "hard",
          topic: "Chapter 5: Market Equilibrium",
          rating: 4.8,
          views: 95000,
        },
        // Chapter 6: Non-Competitive Markets
        {
          id: "eco-10",
          title: "Monopoly",
          description:
            "CBSE Class 12 Economics - Monopoly features, price discrimination, and welfare effects.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "32:50",
          difficulty: "hard",
          topic: "Chapter 6: Non-Competitive Markets",
          rating: 4.6,
          views: 108000,
        },
        {
          id: "eco-11",
          title: "Monopolistic Competition",
          description:
            "CBSE Class 12 Economics - Features and equilibrium under monopolistic competition.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "28:15",
          difficulty: "medium",
          topic: "Chapter 6: Non-Competitive Markets",
          rating: 4.5,
          views: 85000,
        },
        // Part B: Introductory Macroeconomics
        // Chapter 7: Introduction to Macroeconomics
        {
          id: "eco-12",
          title: "Introduction to Macroeconomics",
          description:
            "CBSE Class 12 Economics - Macroeconomic concepts, circular flow of income.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "29:40",
          difficulty: "easy",
          topic: "Chapter 7: Introduction to Macroeconomics",
          rating: 4.7,
          views: 135000,
        },
        // Chapter 8: National Income Accounting
        {
          id: "eco-13",
          title: "National Income Accounting",
          description:
            "CBSE Class 12 Economics - GDP, GNP, NNP, and methods of calculation.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "36:25",
          difficulty: "medium",
          topic: "Chapter 8: National Income",
          rating: 4.8,
          views: 142000,
        },
        {
          id: "eco-14",
          title: "Real vs Nominal GDP",
          description:
            "CBSE Class 12 Economics - Price indices, inflation, and GDP deflator.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "25:30",
          difficulty: "medium",
          topic: "Chapter 8: National Income",
          rating: 4.6,
          views: 98000,
        },
        // Chapter 9: Money and Banking
        {
          id: "eco-15",
          title: "Money and Banking",
          description:
            "CBSE Class 12 Economics - Functions of money, commercial banks, and central bank.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "33:15",
          difficulty: "medium",
          topic: "Chapter 9: Money and Banking",
          rating: 4.7,
          views: 125000,
        },
        {
          id: "eco-16",
          title: "Credit Creation by Banks",
          description:
            "CBSE Class 12 Economics - Money multiplier, credit creation process.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "31:45",
          difficulty: "hard",
          topic: "Chapter 9: Money and Banking",
          rating: 4.8,
          views: 89000,
        },
        // Chapter 10: Income Determination
        {
          id: "eco-17",
          title: "Aggregate Demand and Supply",
          description:
            "CBSE Class 12 Economics - AD-AS model, equilibrium income determination.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "34:20",
          difficulty: "hard",
          topic: "Chapter 10: Income Determination",
          rating: 4.6,
          views: 112000,
        },
        {
          id: "eco-18",
          title: "Investment Multiplier",
          description:
            "CBSE Class 12 Economics - Multiplier effect, marginal propensity to consume.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "27:50",
          difficulty: "hard",
          topic: "Chapter 10: Income Determination",
          rating: 4.7,
          views: 95000,
        },
        // Chapter 11: Government Budget and Economy
        {
          id: "eco-19",
          title: "Government Budget",
          description:
            "CBSE Class 12 Economics - Budget components, fiscal deficit, and public debt.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "30:35",
          difficulty: "medium",
          topic: "Chapter 11: Government Budget",
          rating: 4.5,
          views: 108000,
        },
        // Chapter 12: Balance of Payments
        {
          id: "eco-20",
          title: "Balance of Payments",
          description:
            "CBSE Class 12 Economics - Current account, capital account, and exchange rates.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "32:15",
          difficulty: "medium",
          topic: "Chapter 12: Balance of Payments",
          rating: 4.8,
          views: 118000,
        },
      ],
      "Business Studies": [
        // Part A: Principles and Functions of Management
        // Chapter 1: Nature and Significance of Management
        {
          id: "bs-1",
          title: "Nature and Significance of Management",
          description:
            "CBSE Class 12 Business Studies - Management concepts, characteristics, and importance.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "28:30",
          difficulty: "easy",
          topic: "Chapter 1: Nature of Management",
          rating: 4.6,
          views: 135000,
        },
        {
          id: "bs-2",
          title: "Principles of Management",
          description:
            "CBSE Class 12 Business Studies - Fayol's principles and Taylor's scientific management.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "32:15",
          difficulty: "medium",
          topic: "Chapter 2: Principles of Management",
          rating: 4.7,
          views: 118000,
        },
        {
          id: "bs-3",
          title: "Business Environment",
          description:
            "CBSE Class 12 Business Studies - Internal and external business environment factors.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "29:45",
          difficulty: "medium",
          topic: "Chapter 3: Business Environment",
          rating: 4.5,
          views: 105000,
        },
        // Chapter 4: Planning
        {
          id: "bs-4",
          title: "Planning Function",
          description:
            "CBSE Class 12 Business Studies - Planning process, types, and importance.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "26:20",
          difficulty: "easy",
          topic: "Chapter 4: Planning",
          rating: 4.8,
          views: 125000,
        },
        // Chapter 5: Organising
        {
          id: "bs-5",
          title: "Organising Function",
          description:
            "CBSE Class 12 Business Studies - Organisational structure, delegation, and decentralization.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "31:40",
          difficulty: "medium",
          topic: "Chapter 5: Organising",
          rating: 4.6,
          views: 98000,
        },
        // Chapter 6: Staffing
        {
          id: "bs-6",
          title: "Staffing Function",
          description:
            "CBSE Class 12 Business Studies - Recruitment, selection, and training processes.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "33:25",
          difficulty: "medium",
          topic: "Chapter 6: Staffing",
          rating: 4.7,
          views: 112000,
        },
        // Chapter 7: Directing
        {
          id: "bs-7",
          title: "Directing Function",
          description:
            "CBSE Class 12 Business Studies - Leadership, motivation, and communication.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "35:50",
          difficulty: "medium",
          topic: "Chapter 7: Directing",
          rating: 4.8,
          views: 128000,
        },
        // Chapter 8: Controlling
        {
          id: "bs-8",
          title: "Controlling Function",
          description:
            "CBSE Class 12 Business Studies - Control process, techniques, and importance.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "27:15",
          difficulty: "medium",
          topic: "Chapter 8: Controlling",
          rating: 4.5,
          views: 89000,
        },
        // Part B: Business Finance and Marketing
        // Chapter 9: Financial Management
        {
          id: "bs-9",
          title: "Financial Management",
          description:
            "CBSE Class 12 Business Studies - Financial planning, capital structure, and working capital.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "34:30",
          difficulty: "medium",
          topic: "Chapter 9: Financial Management",
          rating: 4.7,
          views: 115000,
        },
        {
          id: "bs-10",
          title: "Sources of Business Finance",
          description:
            "CBSE Class 12 Business Studies - Equity, debt, and retained earnings.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "30:45",
          difficulty: "medium",
          topic: "Chapter 9: Financial Management",
          rating: 4.6,
          views: 95000,
        },
        // Chapter 10: Financial Markets
        {
          id: "bs-11",
          title: "Financial Markets",
          description:
            "CBSE Class 12 Business Studies - Money market, capital market, and stock exchange.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "32:20",
          difficulty: "medium",
          topic: "Chapter 10: Financial Markets",
          rating: 4.8,
          views: 125000,
        },
        {
          id: "bs-12",
          title: "SEBI and Investor Protection",
          description:
            "CBSE Class 12 Business Studies - SEBI functions and investor protection measures.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "25:35",
          difficulty: "easy",
          topic: "Chapter 10: Financial Markets",
          rating: 4.4,
          views: 85000,
        },
        // Chapter 11: Marketing Management
        {
          id: "bs-13",
          title: "Marketing Management",
          description:
            "CBSE Class 12 Business Studies - Marketing concept, functions, and philosophies.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "31:15",
          difficulty: "easy",
          topic: "Chapter 11: Marketing Management",
          rating: 4.7,
          views: 135000,
        },
        {
          id: "bs-14",
          title: "Marketing Mix",
          description:
            "CBSE Class 12 Business Studies - Product, price, place, and promotion strategies.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "36:40",
          difficulty: "medium",
          topic: "Chapter 11: Marketing Management",
          rating: 4.8,
          views: 142000,
        },
        // Chapter 12: Consumer Protection
        {
          id: "bs-15",
          title: "Consumer Protection",
          description:
            "CBSE Class 12 Business Studies - Consumer rights, redressal mechanisms, and legal framework.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "28:50",
          difficulty: "easy",
          topic: "Chapter 12: Consumer Protection",
          rating: 4.6,
          views: 108000,
        },
      ],
      History: [
        // Part I: Themes in World History
        // Chapter 1: From the Beginning of Time
        {
          id: "hist-1",
          title: "From the Beginning of Time",
          description:
            "CBSE Class 12 History - Early societies, hunter-gatherers, and agricultural revolution.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "32:20",
          difficulty: "easy",
          topic: "Chapter 1: Early Societies",
          rating: 4.6,
          views: 125000,
        },
        // Chapter 2: Kings, Farmers and Towns
        {
          id: "hist-2",
          title: "Kings, Farmers and Towns",
          description:
            "CBSE Class 12 History - Early states and economies in ancient India.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "29:40",
          difficulty: "medium",
          topic: "Chapter 2: Kings, Farmers and Towns",
          rating: 4.7,
          views: 108000,
        },
        // Chapter 3: Kinship, Caste and Class
        {
          id: "hist-3",
          title: "Kinship, Caste and Class",
          description:
            "CBSE Class 12 History - Social history through the Mahabharata.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "31:15",
          difficulty: "medium",
          topic: "Chapter 3: Kinship, Caste and Class",
          rating: 4.8,
          views: 95000,
        },
        // Chapter 4: Thinkers, Beliefs and Buildings
        {
          id: "hist-4",
          title: "Thinkers, Beliefs and Buildings",
          description:
            "CBSE Class 12 History - Cultural developments from 600 BCE to 600 CE.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "34:50",
          difficulty: "medium",
          topic: "Chapter 4: Thinkers, Beliefs and Buildings",
          rating: 4.5,
          views: 89000,
        },
        // Chapter 5: Through the Eyes of Travellers
        {
          id: "hist-5",
          title: "Through the Eyes of Travellers",
          description:
            "CBSE Class 12 History - Perceptions of society through travellers' accounts.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "28:35",
          difficulty: "medium",
          topic: "Chapter 5: Through the Eyes of Travellers",
          rating: 4.7,
          views: 112000,
        },
        // Chapter 6: Bhakti-Sufi Traditions
        {
          id: "hist-6",
          title: "Bhakti-Sufi Traditions",
          description:
            "CBSE Class 12 History - Religious histories of devotional traditions.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "30:25",
          difficulty: "medium",
          topic: "Chapter 6: Bhakti-Sufi Traditions",
          rating: 4.6,
          views: 98000,
        },
        // Chapter 7: An Imperial Capital: Vijayanagara
        {
          id: "hist-7",
          title: "An Imperial Capital: Vijayanagara",
          description:
            "CBSE Class 12 History - Architecture and urban planning of Vijayanagara.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "33:15",
          difficulty: "medium",
          topic: "Chapter 7: Vijayanagara",
          rating: 4.8,
          views: 85000,
        },
        // Chapter 8: Peasants, Zamindars and the State
        {
          id: "hist-8",
          title: "Peasants, Zamindars and the State",
          description:
            "CBSE Class 12 History - Agrarian history of the Mughal Empire.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "35:40",
          difficulty: "hard",
          topic: "Chapter 8: Peasants, Zamindars and State",
          rating: 4.5,
          views: 92000,
        },
        // Chapter 9: Kings and Chronicles
        {
          id: "hist-9",
          title: "Kings and Chronicles",
          description:
            "CBSE Class 12 History - The Mughal courts and their chronicles.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "29:50",
          difficulty: "medium",
          topic: "Chapter 9: Kings and Chronicles",
          rating: 4.7,
          views: 105000,
        },
        // Part II: Themes in Indian History
        // Chapter 10: Colonialism and the Countryside
        {
          id: "hist-10",
          title: "Colonialism and the Countryside",
          description:
            "CBSE Class 12 History - Rural society and colonial rule.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "32:30",
          difficulty: "medium",
          topic: "Chapter 10: Colonialism and Countryside",
          rating: 4.6,
          views: 118000,
        },
        // Chapter 11: Rebels and the Raj
        {
          id: "hist-11",
          title: "Rebels and the Raj",
          description:
            "CBSE Class 12 History - The Revolt of 1857 and its aftermath.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "36:25",
          difficulty: "hard",
          topic: "Chapter 11: Rebels and the Raj",
          rating: 4.8,
          views: 125000,
        },
        // Chapter 12: Colonial Cities
        {
          id: "hist-12",
          title: "Colonial Cities",
          description:
            "CBSE Class 12 History - Urbanisation, planning, and architecture under colonialism.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "27:45",
          difficulty: "medium",
          topic: "Chapter 12: Colonial Cities",
          rating: 4.4,
          views: 89000,
        },
        // Chapter 13: Mahatma Gandhi and the Nationalist Movement
        {
          id: "hist-13",
          title: "Mahatma Gandhi and Nationalist Movement",
          description:
            "CBSE Class 12 History - Civil disobedience and the freedom struggle.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "38:15",
          difficulty: "medium",
          topic: "Chapter 13: Mahatma Gandhi",
          rating: 4.9,
          views: 165000,
        },
        // Chapter 14: Understanding Partition
        {
          id: "hist-14",
          title: "Understanding Partition",
          description:
            "CBSE Class 12 History - Politics, memories, and experiences of partition.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "34:50",
          difficulty: "hard",
          topic: "Chapter 14: Understanding Partition",
          rating: 4.7,
          views: 135000,
        },
        // Chapter 15: Framing the Constitution
        {
          id: "hist-15",
          title: "Framing the Constitution",
          description:
            "CBSE Class 12 History - The beginning of a new era in Indian politics.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "31:20",
          difficulty: "medium",
          topic: "Chapter 15: Framing the Constitution",
          rating: 4.6,
          views: 112000,
        },
      ],
      "Political Science": [
        // Part A: Contemporary World Politics
        // Chapter 1: The Cold War Era
        {
          id: "pol-1",
          title: "The Cold War Era",
          description:
            "CBSE Class 12 Political Science - Origins, phases, and end of the Cold War.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "35:45",
          difficulty: "medium",
          topic: "Chapter 1: The Cold War Era",
          rating: 4.5,
          views: 125000,
        },
        // Chapter 2: The End of Bipolarity
        {
          id: "pol-2",
          title: "The End of Bipolarity",
          description:
            "CBSE Class 12 Political Science - Disintegration of Soviet Union and consequences.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "32:30",
          difficulty: "medium",
          topic: "Chapter 2: End of Bipolarity",
          rating: 4.7,
          views: 108000,
        },
        // Chapter 3: US Hegemony in World Politics
        {
          id: "pol-3",
          title: "US Hegemony in World Politics",
          description:
            "CBSE Class 12 Political Science - American dominance and global responses.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "34:20",
          difficulty: "medium",
          topic: "Chapter 3: US Hegemony",
          rating: 4.6,
          views: 95000,
        },
        // Chapter 4: Alternative Centres of Power
        {
          id: "pol-4",
          title: "Alternative Centres of Power",
          description:
            "CBSE Class 12 Political Science - European Union, ASEAN, and emerging powers.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "31:15",
          difficulty: "medium",
          topic: "Chapter 4: Alternative Centres of Power",
          rating: 4.8,
          views: 118000,
        },
        // Chapter 5: Contemporary South Asia
        {
          id: "pol-5",
          title: "Contemporary South Asia",
          description:
            "CBSE Class 12 Political Science - Politics and conflicts in South Asian region.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "29:40",
          difficulty: "medium",
          topic: "Chapter 5: Contemporary South Asia",
          rating: 4.5,
          views: 89000,
        },
        // Chapter 6: International Organisations
        {
          id: "pol-6",
          title: "International Organisations",
          description:
            "CBSE Class 12 Political Science - UN, its agencies, and global governance.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "33:25",
          difficulty: "medium",
          topic: "Chapter 6: International Organisations",
          rating: 4.7,
          views: 112000,
        },
        // Chapter 7: Security in the Contemporary World
        {
          id: "pol-7",
          title: "Security in Contemporary World",
          description:
            "CBSE Class 12 Political Science - Traditional and non-traditional security threats.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "30:50",
          difficulty: "medium",
          topic: "Chapter 7: Security in Contemporary World",
          rating: 4.6,
          views: 98000,
        },
        // Chapter 8: Environment and Natural Resources
        {
          id: "pol-8",
          title: "Environment and Natural Resources",
          description:
            "CBSE Class 12 Political Science - Global environmental politics and sustainable development.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "28:35",
          difficulty: "easy",
          topic: "Chapter 8: Environment and Natural Resources",
          rating: 4.4,
          views: 85000,
        },
        // Chapter 9: Globalisation
        {
          id: "pol-9",
          title: "Globalisation",
          description:
            "CBSE Class 12 Political Science - Economic, political, and cultural dimensions of globalisation.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "36:15",
          difficulty: "medium",
          topic: "Chapter 9: Globalisation",
          rating: 4.8,
          views: 135000,
        },
        // Part B: Politics in India since Independence
        // Chapter 10: Challenges of Nation Building
        {
          id: "pol-10",
          title: "Challenges of Nation Building",
          description:
            "CBSE Class 12 Political Science - Partition, integration, and reorganisation of states.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "32:45",
          difficulty: "medium",
          topic: "Chapter 10: Challenges of Nation Building",
          rating: 4.7,
          views: 125000,
        },
        // Chapter 11: Era of One-Party Dominance
        {
          id: "pol-11",
          title: "Era of One-Party Dominance",
          description:
            "CBSE Class 12 Political Science - Congress dominance in early decades after independence.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "29:20",
          difficulty: "medium",
          topic: "Chapter 11: Era of One-Party Dominance",
          rating: 4.5,
          views: 98000,
        },
        // Chapter 12: Politics of Planned Development
        {
          id: "pol-12",
          title: "Politics of Planned Development",
          description:
            "CBSE Class 12 Political Science - Five-year plans and development strategies.",
          videoUrl: "https://www.youtube.com/watch?v=0p0E_wDLzQU",
          duration: "31:50",
          difficulty: "medium",
          topic: "Chapter 12: Politics of Planned Development",
          rating: 4.6,
          views: 89000,
        },
        // Chapter 13: India\'s External Relations
        {
          id: "pol-13",
          title: "India's External Relations",
          description:
            "CBSE Class 12 Political Science - Non-alignment, relations with superpowers, and neighbours.",
          videoUrl: "https://www.youtube.com/watch?v=NybHckSEQBI",
          duration: "34:30",
          difficulty: "medium",
          topic: "Chapter 13: India's External Relations",
          rating: 4.8,
          views: 118000,
        },
        // Chapter 14: The Crisis of Democratic Order
        {
          id: "pol-14",
          title: "The Crisis of Democratic Order",
          description:
            "CBSE Class 12 Political Science - Emergency period (1975-77) and its impact.",
          videoUrl: "https://www.youtube.com/watch?v=i7idZfS8t8w",
          duration: "37:25",
          difficulty: "hard",
          topic: "Chapter 14: Crisis of Democratic Order",
          rating: 4.7,
          views: 105000,
        },
        // Chapter 15: Rise of Popular Movements
        {
          id: "pol-15",
          title: "Rise of Popular Movements",
          description:
            "CBSE Class 12 Political Science - Chipko, anti-arrack, and other social movements.",
          videoUrl: "https://www.youtube.com/watch?v=yBw67Fb31Cs",
          duration: "30:15",
          difficulty: "medium",
          topic: "Chapter 15: Rise of Popular Movements",
          rating: 4.5,
          views: 92000,
        },
        // Chapter 16: Regional Aspirations
        {
          id: "pol-16",
          title: "Regional Aspirations",
          description:
            "CBSE Class 12 Political Science - Regional parties, autonomy demands, and federal politics.",
          videoUrl: "https://www.youtube.com/watch?v=W2Xb2GFK2yc",
          duration: "33:40",
          difficulty: "medium",
          topic: "Chapter 16: Regional Aspirations",
          rating: 4.6,
          views: 85000,
        },
        // Chapter 17: Recent Developments in Indian Politics
        {
          id: "pol-17",
          title: "Recent Developments in Indian Politics",
          description:
            "CBSE Class 12 Political Science - Coalition politics, economic reforms, and new challenges.",
          videoUrl: "https://www.youtube.com/watch?v=QqjcCvzWwww",
          duration: "35:55",
          difficulty: "medium",
          topic: "Chapter 17: Recent Developments",
          rating: 4.7,
          views: 112000,
        },
      ],
    };

    return subjectLessons[subjectName] || [];
  };

  // Extract unique chapters from lessons
  const getUniqueChapters = (lessons: Lesson[]): string[] => {
    const chapters = lessons.map((lesson) => lesson.topic);
    return Array.from(new Set(chapters)).sort();
  };

  // Load lessons when component mounts or subject changes
  useEffect(() => {
    setIsLoading(true);
    // Reset filters when subject changes
    setSelectedChapter("all");
    setSelectedDifficulty("all");
    setSearchTerm("");

    // Simulate API call delay
    setTimeout(() => {
      const subjectLessons = generateLessons(subject);
      setLessons(subjectLessons);
      setFilteredLessons(subjectLessons);
      setIsLoading(false);

      if (subjectLessons.length === 0) {
        toast.info(`No lessons available for ${subject}`, {
          description: "More lessons will be added soon!",
        });
      }
    }, 1000);
  }, [subject]);

  // Filter lessons based on search term, difficulty, and chapter
  useEffect(() => {
    let filtered = lessons;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (lesson) =>
          lesson.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          lesson.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
          lesson.topic.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    // Filter by difficulty
    if (selectedDifficulty !== "all") {
      filtered = filtered.filter(
        (lesson) => lesson.difficulty === selectedDifficulty,
      );
    }

    // Filter by chapter
    if (selectedChapter !== "all") {
      filtered = filtered.filter((lesson) => lesson.topic === selectedChapter);
    }

    setFilteredLessons(filtered);
  }, [lessons, searchTerm, selectedDifficulty, selectedChapter]);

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

  const formatViews = (views: number = 0) => {
    if (views >= 1000000) {
      return `${(views / 1000000).toFixed(1)}M`;
    } else if (views >= 1000) {
      return `${(views / 1000).toFixed(1)}K`;
    }
    return views.toString();
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-app-blue-600 mb-4"></div>
        <p className="text-app-blue-800">Loading lessons for {subject}...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="mb-4 text-muted-foreground hover:text-app-blue-900"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Subjects
        </Button>

        <h2 className="text-2xl font-bold text-app-blue-900 mb-2">
          {subject} Lessons
        </h2>
        <p className="text-muted-foreground">
          Choose a lesson to start learning with curated video content from our
          Online Learner platform
        </p>
      </div>

      {/* Search and Filter Controls */}
      <div className="mb-6 space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            placeholder="Search lessons..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Filter Controls */}
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Chapter Selection */}
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Select Chapter
            </label>
            <select
              value={selectedChapter}
              onChange={(e) => setSelectedChapter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md bg-white text-sm focus:outline-none focus:ring-2 focus:ring-app-blue-500 focus:border-app-blue-500"
            >
              <option value="all">All Chapters</option>
              {getUniqueChapters(lessons).map((chapter) => (
                <option key={chapter} value={chapter}>
                  {chapter}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty Filter */}
          <div className="flex flex-col">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Difficulty Level
            </label>
            <div className="flex gap-2">
              {["all", "easy", "medium", "hard"].map((difficulty) => (
                <Button
                  key={difficulty}
                  variant={
                    selectedDifficulty === difficulty ? "default" : "outline"
                  }
                  size="sm"
                  onClick={() => setSelectedDifficulty(difficulty)}
                  className={
                    selectedDifficulty === difficulty ? "bg-app-blue-600" : ""
                  }
                >
                  {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)}
                </Button>
              ))}
            </div>
          </div>

          {/* Clear Filters Button */}
          {(searchTerm ||
            selectedDifficulty !== "all" ||
            selectedChapter !== "all") && (
            <div className="flex flex-col justify-end">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedDifficulty("all");
                  setSelectedChapter("all");
                }}
                className="text-gray-600 hover:text-gray-800"
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>

        {/* Filter Status */}
        {(searchTerm ||
          selectedDifficulty !== "all" ||
          selectedChapter !== "all") && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center justify-between">
              <div className="text-sm text-blue-800">
                <span className="font-medium">Active filters:</span>
                {searchTerm && (
                  <span className="ml-2 px-2 py-1 bg-blue-100 rounded text-xs">
                    Search: "{searchTerm}"
                  </span>
                )}
                {selectedDifficulty !== "all" && (
                  <span className="ml-2 px-2 py-1 bg-blue-100 rounded text-xs">
                    Difficulty: {selectedDifficulty}
                  </span>
                )}
                {selectedChapter !== "all" && (
                  <span className="ml-2 px-2 py-1 bg-blue-100 rounded text-xs">
                    Chapter: {selectedChapter}
                  </span>
                )}
              </div>
              <span className="text-sm text-blue-600 font-medium">
                {filteredLessons.length} lesson
                {filteredLessons.length !== 1 ? "s" : ""} found
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Lessons Grid */}
      {filteredLessons.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium text-muted-foreground mb-2">
            No lessons found
          </h3>
          <p className="text-sm text-muted-foreground">
            {searchTerm ||
            selectedDifficulty !== "all" ||
            selectedChapter !== "all"
              ? "Try adjusting your search or filter criteria"
              : `No lessons available for ${subject} yet`}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredLessons.map((lesson) => (
            <Card
              key={lesson.id}
              className="hover:shadow-lg transition-shadow cursor-pointer"
            >
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start mb-2">
                  <Badge className={getDifficultyColor(lesson.difficulty)}>
                    {lesson.difficulty}
                  </Badge>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <Clock className="h-3 w-3 mr-1" />
                    {lesson.duration}
                  </div>
                </div>
                <CardTitle className="text-lg leading-tight">
                  {lesson.title}
                </CardTitle>
                <CardDescription className="text-sm">
                  {lesson.description}
                </CardDescription>
              </CardHeader>

              <CardContent className="pt-0">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-sm font-medium text-app-blue-700">
                    {lesson.topic}
                  </span>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    {lesson.rating && (
                      <div className="flex items-center">
                        <Star className="h-3 w-3 fill-yellow-400 text-yellow-400 mr-1" />
                        {lesson.rating}
                      </div>
                    )}
                    {lesson.views && (
                      <span>{formatViews(lesson.views)} views</span>
                    )}
                  </div>
                </div>

                <Button
                  onClick={() => onSelectLesson(lesson)}
                  className="w-full bg-app-teal-500 hover:bg-app-teal-600"
                >
                  <Play className="h-4 w-4 mr-2" />
                  Watch Lesson
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default LessonSelection;
