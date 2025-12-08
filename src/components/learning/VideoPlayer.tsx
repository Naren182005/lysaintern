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
import { Separator } from "@/components/ui/separator";
import {
  ArrowLeft,
  Home,
  Clock,
  BookOpen,
  Star,
  Eye,
  ThumbsUp,
  Share2,
  NotebookPen,
  Save,
  Download,
  Trash2,
  Plus,
  Edit3,
  Trophy,
  CheckCircle,
  Play,
  Zap,
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/accessible-toast";
import LessonQuiz from "./LessonQuiz";
import WorkingVideoPlayer from "./WorkingVideoPlayer";
import { progressService } from "@/services/progressService";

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

interface Note {
  id: string;
  title: string;
  content: string;
  timestamp: string;
  lessonId: string;
  subject: string;
  topic: string;
}

interface VideoPlayerProps {
  lesson: Lesson;
  subject: string;
  grade?: "10th" | "12th" | null;
  onBack: () => void;
  onHome: () => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({
  lesson,
  subject,
  grade,
  onBack,
  onHome,
}) => {
  const [isVideoLoaded, setIsVideoLoaded] = useState(false);
  const [watchTime, setWatchTime] = useState(0);
  const [isLiked, setIsLiked] = useState(false);

  // Note-taking states
  const [notes, setNotes] = useState<Note[]>([]);
  const [currentNote, setCurrentNote] = useState("");
  const [noteTitle, setNoteTitle] = useState("");
  const [isNotesVisible, setIsNotesVisible] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  // Quiz and progress states
  const [showQuiz, setShowQuiz] = useState(false);
  const [lessonCompleted, setLessonCompleted] = useState(false);
  const [quizPassed, setQuizPassed] = useState(false);
  const [videoWatchTime, setVideoWatchTime] = useState(0);
  const [minimumWatchTime] = useState(30); // Minimum 30 seconds to unlock quiz
  const [earnedPoints, setEarnedPoints] = useState(0);

  // Extract YouTube video ID from URL
  const getYouTubeVideoId = (url: string): string | null => {
    const regExp =
      /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return match && match[2].length === 11 ? match[2] : null;
  };

  // Get YouTube embed URL
  const getEmbedUrl = (videoUrl: string): string => {
    const videoId = getYouTubeVideoId(videoUrl);
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`;
    }
    return videoUrl;
  };

  // Start watch timer and video watch time
  useEffect(() => {
    const timer = setInterval(() => {
      setWatchTime((prev) => prev + 1);
      setVideoWatchTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Format watch time
  const formatWatchTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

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

  const handleLike = () => {
    setIsLiked(!isLiked);
    toast.success(isLiked ? "Removed from favorites" : "Added to favorites", {
      description: isLiked
        ? "Lesson removed from your favorites"
        : "Lesson added to your favorites",
    });
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: lesson.title,
        text: lesson.description,
        url: lesson.videoUrl,
      });
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(lesson.videoUrl);
      toast.success("Link copied to clipboard", {
        description: "You can now share this lesson with others",
      });
    }
  };

  const handleVideoLoad = () => {
    setIsVideoLoaded(true);
    toast.success("Video loaded successfully", {
      description: "Enjoy your learning session!",
    });
  };

  // Load notes and quiz status from localStorage on component mount
  useEffect(() => {
    const savedNotes = localStorage.getItem(`notes_${lesson.id}`);
    if (savedNotes) {
      setNotes(JSON.parse(savedNotes));
    }

    // Check if lesson is already completed
    const completed =
      localStorage.getItem(`quiz_completed_${lesson.id}`) === "true";
    const passed = localStorage.getItem(`quiz_passed_${lesson.id}`) === "true";
    setLessonCompleted(completed);
    setQuizPassed(passed);

    // Load earned points
    const points = localStorage.getItem(`lesson_points_${lesson.id}`);
    if (points) {
      setEarnedPoints(parseInt(points));
    }
  }, [lesson.id]);

  // Save notes to localStorage whenever notes change
  useEffect(() => {
    localStorage.setItem(`notes_${lesson.id}`, JSON.stringify(notes));
  }, [notes, lesson.id]);

  // Note-taking functions
  const saveNote = () => {
    if (!currentNote.trim()) {
      toast.error("Please enter some content for your note");
      return;
    }

    const newNote: Note = {
      id: Date.now().toString(),
      title: noteTitle.trim() || `Note ${notes.length + 1}`,
      content: currentNote.trim(),
      timestamp: new Date().toLocaleString(),
      lessonId: lesson.id,
      subject: subject,
      topic: lesson.topic,
    };

    setNotes((prev) => [...prev, newNote]);
    setCurrentNote("");
    setNoteTitle("");
    toast.success("Note saved successfully!", {
      description: "Your note has been saved for this lesson",
    });
  };

  const updateNote = (noteId: string) => {
    if (!currentNote.trim()) {
      toast.error("Please enter some content for your note");
      return;
    }

    setNotes((prev) =>
      prev.map((note) =>
        note.id === noteId
          ? {
              ...note,
              title: noteTitle.trim() || note.title,
              content: currentNote.trim(),
              timestamp: new Date().toLocaleString(),
            }
          : note,
      ),
    );

    setCurrentNote("");
    setNoteTitle("");
    setEditingNoteId(null);
    toast.success("Note updated successfully!");
  };

  const deleteNote = (noteId: string) => {
    setNotes((prev) => prev.filter((note) => note.id !== noteId));
    toast.success("Note deleted successfully");
  };

  const editNote = (note: Note) => {
    setNoteTitle(note.title);
    setCurrentNote(note.content);
    setEditingNoteId(note.id);
    setIsNotesVisible(true);
  };

  const downloadNotes = () => {
    if (notes.length === 0) {
      toast.error("No notes to download");
      return;
    }

    const notesContent = notes
      .map(
        (note) =>
          `Title: ${note.title}\nTimestamp: ${note.timestamp}\nContent: ${note.content}\n\n---\n\n`,
      )
      .join("");

    const blob = new Blob(
      [
        `Notes for ${lesson.title}\nSubject: ${subject}\nTopic: ${lesson.topic}\n\n${notesContent}`,
      ],
      { type: "text/plain" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${lesson.title}_notes.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast.success("Notes downloaded successfully!");
  };

  // Quiz handlers
  const handleStartQuiz = () => {
    if (videoWatchTime < minimumWatchTime) {
      toast.error(
        `Watch at least ${minimumWatchTime} seconds of the video to unlock the quiz!`,
      );
      return;
    }
    setShowQuiz(true);
  };

  const handleQuizComplete = (
    passed: boolean,
    score: number,
    points: number,
  ) => {
    setQuizPassed(passed);
    setEarnedPoints(points);

    if (passed) {
      setLessonCompleted(true);
      localStorage.setItem(`quiz_completed_${lesson.id}`, "true");
      localStorage.setItem(`quiz_passed_${lesson.id}`, "true");
      localStorage.setItem(`lesson_points_${lesson.id}`, points.toString());

      // Save lesson progress to dashboard
      try {
        progressService.saveLessonProgress({
          id: lesson.id,
          subject: subject,
          lessonTitle: lesson.title,
          completedAt: new Date(),
          grade: grade || "12th",
          watchTime: Math.round(videoWatchTime / 60), // Convert seconds to minutes
        });
        console.log("Lesson progress saved to dashboard");
      } catch (error) {
        console.error("Error saving lesson progress:", error);
      }

      toast.success(`🎉 Lesson completed! You earned ${points} points!`, {
        description: "You can now proceed to the next lesson",
      });
    } else {
      toast.error("Quiz not passed. You need 2 out of 3 correct answers.", {
        description: "Don't worry, you have unlimited attempts!",
      });
    }
  };

  const handleQuizRetry = () => {
    setShowQuiz(true);
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Navigation */}
      <div className="mb-6 flex justify-between items-center">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="text-muted-foreground hover:text-app-blue-900"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Lessons
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={onHome}
          className="text-app-blue-700 border-app-blue-200 hover:bg-app-blue-50"
        >
          <Home className="mr-2 h-4 w-4" />
          Home
        </Button>
      </div>

      {/* Quiz Section */}
      {showQuiz && (
        <div className="mb-6">
          <LessonQuiz
            lessonId={lesson.id}
            lessonTitle={lesson.title}
            subject={subject}
            onQuizComplete={handleQuizComplete}
            onRetry={handleQuizRetry}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Working Video Player Section */}
        <div
          className={`${isNotesVisible ? "lg:col-span-7" : "lg:col-span-9"}`}
        >
          <WorkingVideoPlayer
            videoUrl={lesson.videoUrl}
            title={lesson.title}
            description={lesson.description}
            duration={lesson.duration}
            subject={subject}
            chapter={lesson.topic}
            onComplete={() => {
              setLessonCompleted(true);
              toast.success("🎉 Video completed! You can now take the quiz!", {
                description: "Great job on completing this lesson!",
              });
            }}
            onProgress={(progress) => {
              // Update video watch time based on progress
              const watchTime =
                (progress / 100) * parseInt(lesson.duration.split(":")[0]) * 60;
              setVideoWatchTime(watchTime);
            }}
            requiredWatchPercentage={90}
          />
        </div>

        {/* Lesson Info and Actions */}
        <div
          className={`${isNotesVisible ? "lg:col-span-5" : "lg:col-span-3"}`}
        >
          <Card className="shadow-lg">
            <CardHeader>
              <div className="flex justify-between items-start mb-2">
                <Badge className={getDifficultyColor(lesson.difficulty)}>
                  {lesson.difficulty}
                </Badge>
                <div className="flex items-center text-sm text-muted-foreground">
                  <Clock className="h-3 w-3 mr-1" />
                  {lesson.duration}
                </div>
              </div>

              <CardTitle className="text-xl">{lesson.title}</CardTitle>
              <CardDescription className="text-base">
                {lesson.description}
              </CardDescription>
            </CardHeader>

            <CardContent>
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  {lesson.rating && (
                    <div className="flex items-center">
                      <Star className="h-4 w-4 fill-yellow-400 text-yellow-400 mr-1" />
                      {lesson.rating} rating
                    </div>
                  )}
                  {lesson.views && (
                    <div className="flex items-center">
                      <Eye className="h-4 w-4 mr-1" />
                      {formatViews(lesson.views)} views
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Completion Status */}
                  {lessonCompleted && (
                    <Badge className="bg-green-100 text-green-800 border-green-200">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Completed (+{earnedPoints} pts)
                    </Badge>
                  )}

                  {/* Quiz Button */}
                  <Button
                    variant={lessonCompleted ? "default" : "outline"}
                    size="sm"
                    onClick={handleStartQuiz}
                    className={
                      lessonCompleted
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-yellow-500 hover:bg-yellow-600 text-white border-yellow-500"
                    }
                    disabled={showQuiz}
                  >
                    <Trophy className="h-4 w-4 mr-1" />
                    {lessonCompleted
                      ? "Retake Quiz"
                      : videoWatchTime >= minimumWatchTime
                        ? "Take Quiz"
                        : `Watch ${minimumWatchTime - videoWatchTime}s more`}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsNotesVisible(!isNotesVisible)}
                    className={
                      isNotesVisible
                        ? "bg-blue-50 text-blue-600 border-blue-200"
                        : ""
                    }
                  >
                    <NotebookPen className="h-4 w-4 mr-1" />
                    Notes {notes.length > 0 && `(${notes.length})`}
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleLike}
                    className={
                      isLiked ? "bg-red-50 text-red-600 border-red-200" : ""
                    }
                  >
                    <ThumbsUp
                      className={`h-4 w-4 mr-1 ${isLiked ? "fill-current" : ""}`}
                    />
                    {isLiked ? "Liked" : "Like"}
                  </Button>

                  <Button variant="outline" size="sm" onClick={handleShare}>
                    <Share2 className="h-4 w-4 mr-1" />
                    Share
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Notes Panel */}
        {isNotesVisible && (
          <div className="lg:col-span-3">
            <Card className="h-fit shadow-lg">
              <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center text-blue-900">
                    <NotebookPen className="h-5 w-5 mr-2" />
                    My Notes
                  </CardTitle>
                  <div className="flex gap-1">
                    {notes.length > 0 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={downloadNotes}
                        className="text-xs border-blue-200 text-blue-700 hover:bg-blue-50"
                      >
                        <Download className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Note Input */}
                <div className="space-y-2">
                  <Input
                    placeholder="Note title (optional)"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    className="text-sm"
                  />
                  <Textarea
                    placeholder="Take notes while watching the video..."
                    value={currentNote}
                    onChange={(e) => setCurrentNote(e.target.value)}
                    className="min-h-[100px] text-sm"
                  />
                  <Button
                    onClick={
                      editingNoteId ? () => updateNote(editingNoteId) : saveNote
                    }
                    className="w-full bg-app-blue-600 hover:bg-app-blue-700"
                    size="sm"
                  >
                    <Save className="h-3 w-3 mr-1" />
                    {editingNoteId ? "Update Note" : "Save Note"}
                  </Button>
                  {editingNoteId && (
                    <Button
                      onClick={() => {
                        setEditingNoteId(null);
                        setCurrentNote("");
                        setNoteTitle("");
                      }}
                      variant="outline"
                      className="w-full"
                      size="sm"
                    >
                      Cancel Edit
                    </Button>
                  )}
                </div>

                <Separator />

                {/* Saved Notes */}
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {notes.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No notes yet. Start taking notes while watching the video!
                    </p>
                  ) : (
                    notes.map((note) => (
                      <div
                        key={note.id}
                        className="p-3 bg-gray-50 rounded-lg border"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-medium text-sm text-gray-900">
                            {note.title}
                          </h4>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => editNote(note)}
                              className="h-6 w-6 p-0"
                            >
                              <Edit3 className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => deleteNote(note.id)}
                              className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        <p className="text-xs text-gray-600 mb-2">
                          {note.timestamp}
                        </p>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">
                          {note.content}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Lesson Info Sidebar */}
        <div
          className={`${isNotesVisible ? "lg:col-span-2" : "lg:col-span-3"}`}
        >
          <Card className="shadow-lg">
            <CardHeader className="bg-gradient-to-r from-teal-50 to-green-50">
              <CardTitle className="text-lg text-teal-900">
                Lesson Details
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-1">
                  Subject
                </h4>
                <p className="text-app-blue-700 font-medium">{subject}</p>
              </div>

              <Separator />

              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-1">
                  Topic
                </h4>
                <p className="font-medium">{lesson.topic}</p>
              </div>

              <Separator />

              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-1">
                  Duration
                </h4>
                <p className="font-medium">{lesson.duration}</p>
              </div>

              <Separator />

              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-1">
                  Difficulty Level
                </h4>
                <Badge className={getDifficultyColor(lesson.difficulty)}>
                  {lesson.difficulty}
                </Badge>
              </div>

              <Separator />

              <div>
                <h4 className="font-medium text-sm text-muted-foreground mb-1">
                  Watch Time
                </h4>
                <p className="font-medium text-app-teal-600">
                  {formatWatchTime(watchTime)}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Learning Tips */}
          <Card className="mt-4 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50">
              <CardTitle className="text-lg flex items-center text-purple-900">
                <BookOpen className="h-5 w-5 mr-2" />
                Learning Tips
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-4">
              <ul className="space-y-3 text-sm">
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 font-bold">•</span>
                  <span>Click "Notes" to open the note-taking panel</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 font-bold">•</span>
                  <span>Take notes while watching the video</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 font-bold">•</span>
                  <span>Pause and replay difficult concepts</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 font-bold">•</span>
                  <span>Download your notes for offline study</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 font-bold">•</span>
                  <span>Complete the quiz to earn points</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-purple-600 font-bold">•</span>
                  <span>Review the lesson if needed</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default VideoPlayer;
