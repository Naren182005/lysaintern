import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  SkipBack,
  SkipForward,
  CheckCircle,
  Clock,
  Eye,
  AlertTriangle,
  Trophy,
  Target,
  BookOpen,
} from "lucide-react";
import { toast } from "@/components/ui/accessible-toast";

interface AdvancedVideoPlayerProps {
  videoUrl: string;
  title: string;
  description: string;
  duration: string;
  subject: string;
  chapter: string;
  onComplete?: () => void;
  onProgress?: (progress: number) => void;
  requiredWatchPercentage?: number; // Default 90%
}

interface WatchData {
  totalWatchTime: number;
  videoDuration: number;
  watchPercentage: number;
  isCompleted: boolean;
  completedAt?: Date;
}

const AdvancedVideoPlayer: React.FC<AdvancedVideoPlayerProps> = ({
  videoUrl,
  title,
  description,
  duration,
  subject,
  chapter,
  onComplete,
  onProgress,
  requiredWatchPercentage = 90,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [videoDuration, setVideoDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Watch tracking states
  const [watchData, setWatchData] = useState<WatchData>({
    totalWatchTime: 0,
    videoDuration: 0,
    watchPercentage: 0,
    isCompleted: false,
  });

  const [watchedSegments, setWatchedSegments] = useState<Set<number>>(
    new Set(),
  );
  const [lastUpdateTime, setLastUpdateTime] = useState(0);
  const [canMarkComplete, setCanMarkComplete] = useState(false);
  const [showCompletionButton, setShowCompletionButton] = useState(false);

  // Generate unique key for this video
  const videoKey = `video_${subject}_${chapter}_${title.replace(/\s+/g, "_")}`;

  // Load saved watch data
  useEffect(() => {
    const savedData = localStorage.getItem(videoKey);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        setWatchData(parsed);
        if (parsed.isCompleted) {
          setCanMarkComplete(true);
          setShowCompletionButton(true);
        }
      } catch (error) {
        console.error("Error loading watch data:", error);
      }
    }
  }, [videoKey]);

  // Save watch data to localStorage
  const saveWatchData = (data: WatchData) => {
    localStorage.setItem(videoKey, JSON.stringify(data));
  };

  // Convert YouTube URL to embed URL
  const getEmbedUrl = (url: string) => {
    if (url.includes("youtube.com/watch?v=")) {
      const videoId = url.split("v=")[1]?.split("&")[0];
      return `https://www.youtube.com/embed/${videoId}?enablejsapi=1&origin=${window.location.origin}`;
    } else if (url.includes("youtu.be/")) {
      const videoId = url.split("youtu.be/")[1]?.split("?")[0];
      return `https://www.youtube.com/embed/${videoId}?enablejsapi=1&origin=${window.location.origin}`;
    }
    return url;
  };

  // Check if URL is YouTube
  const isYouTubeUrl = (url: string) => {
    return url.includes("youtube.com") || url.includes("youtu.be");
  };

  // Handle video metadata loaded
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const duration = videoRef.current.duration;
      setVideoDuration(duration);
      setWatchData((prev) => ({
        ...prev,
        videoDuration: duration,
      }));
    }
  };

  // For YouTube videos, simulate duration (since we can't get real duration easily)
  useEffect(() => {
    if (isYouTubeUrl(videoUrl)) {
      // Parse duration from format like "10:30" to seconds
      const durationParts = duration.split(":");
      let totalSeconds = 0;
      if (durationParts.length === 2) {
        totalSeconds =
          parseInt(durationParts[0]) * 60 + parseInt(durationParts[1]);
      } else if (durationParts.length === 3) {
        totalSeconds =
          parseInt(durationParts[0]) * 3600 +
          parseInt(durationParts[1]) * 60 +
          parseInt(durationParts[2]);
      }

      setVideoDuration(totalSeconds);
      setWatchData((prev) => ({
        ...prev,
        videoDuration: totalSeconds,
      }));
    }
  }, [videoUrl, duration]);

  // Track video progress and watch time
  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime;
      const duration = videoRef.current.duration;
      setCurrentTime(current);

      // Track watched segments (divide video into 10-second segments)
      const segmentIndex = Math.floor(current / 10);
      const newWatchedSegments = new Set(watchedSegments);
      newWatchedSegments.add(segmentIndex);
      setWatchedSegments(newWatchedSegments);

      // Calculate actual watch time (only count unique segments)
      const totalSegments = Math.ceil(duration / 10);
      const watchedCount = newWatchedSegments.size;
      const actualWatchTime = (watchedCount / totalSegments) * duration;
      const watchPercentage = (actualWatchTime / duration) * 100;

      const updatedWatchData = {
        ...watchData,
        totalWatchTime: actualWatchTime,
        videoDuration: duration,
        watchPercentage: Math.min(watchPercentage, 100),
      };

      setWatchData(updatedWatchData);
      saveWatchData(updatedWatchData);

      // Check if user can mark as complete
      if (watchPercentage >= requiredWatchPercentage && !canMarkComplete) {
        setCanMarkComplete(true);
        setShowCompletionButton(true);
        toast.success(
          `Great! You've watched ${requiredWatchPercentage}% of the video. You can now mark it as complete!`,
          {
            description:
              'Click the "Mark as Complete" button to track your progress.',
          },
        );
      }

      // Call progress callback
      if (onProgress) {
        onProgress(watchPercentage);
      }
    }
  };

  // Handle play/pause
  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  // Handle mute/unmute
  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  // Handle volume change
  const handleVolumeChange = (newVolume: number) => {
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      setVolume(newVolume);
      setIsMuted(newVolume === 0);
    }
  };

  // Handle seek
  const handleSeek = (time: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  // Handle skip forward/backward
  const skipTime = (seconds: number) => {
    if (videoRef.current) {
      const newTime = Math.max(
        0,
        Math.min(videoDuration, currentTime + seconds),
      );
      handleSeek(newTime);
    }
  };

  // Handle fullscreen
  const toggleFullscreen = () => {
    if (videoRef.current) {
      if (!isFullscreen) {
        videoRef.current.requestFullscreen();
      } else {
        document.exitFullscreen();
      }
      setIsFullscreen(!isFullscreen);
    }
  };

  // Mark video as complete
  const markAsComplete = () => {
    if (!canMarkComplete) {
      toast.error(
        `You need to watch at least ${requiredWatchPercentage}% of the video to mark it as complete.`,
        {
          description: `Current progress: ${Math.round(watchData.watchPercentage)}%`,
        },
      );
      return;
    }

    const completedData = {
      ...watchData,
      isCompleted: true,
      completedAt: new Date(),
    };

    setWatchData(completedData);
    saveWatchData(completedData);

    toast.success("Video marked as complete! 🎉", {
      description: "Great job on completing this lesson!",
    });

    if (onComplete) {
      onComplete();
    }
  };

  // Format time display
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  // Calculate progress percentage
  const progressPercentage =
    videoDuration > 0 ? (currentTime / videoDuration) * 100 : 0;

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-lg">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-purple-50">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-xl text-blue-900 mb-2">
              {title}
            </CardTitle>
            <CardDescription className="text-base">
              {description}
            </CardDescription>
            <div className="flex gap-2 mt-2">
              <Badge variant="outline">{subject}</Badge>
              <Badge variant="outline">{chapter}</Badge>
              <Badge variant="outline">{duration}</Badge>
            </div>
          </div>
          <div className="text-right">
            {watchData.isCompleted && (
              <Badge className="bg-green-100 text-green-800 mb-2">
                <CheckCircle className="h-3 w-3 mr-1" />
                Completed
              </Badge>
            )}
            <div className="text-sm text-muted-foreground">
              Watch Progress: {Math.round(watchData.watchPercentage)}%
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        {/* Video Player */}
        <div className="relative bg-black">
          {isYouTubeUrl(videoUrl) ? (
            <div className="relative w-full aspect-video">
              <iframe
                src={getEmbedUrl(videoUrl)}
                title={title}
                className="absolute top-0 left-0 w-full h-full"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                onLoad={() => {
                  // Start simulating watch time for YouTube videos
                  const interval = setInterval(() => {
                    if (isPlaying) {
                      setCurrentTime((prev) => {
                        const newTime = prev + 1;
                        // Simulate watch progress
                        const segmentIndex = Math.floor(newTime / 10);
                        const newWatchedSegments = new Set(watchedSegments);
                        newWatchedSegments.add(segmentIndex);
                        setWatchedSegments(newWatchedSegments);

                        // Calculate progress
                        const totalSegments = Math.ceil(videoDuration / 10);
                        const watchedCount = newWatchedSegments.size;
                        const actualWatchTime =
                          (watchedCount / totalSegments) * videoDuration;
                        const watchPercentage =
                          (actualWatchTime / videoDuration) * 100;

                        const updatedWatchData = {
                          ...watchData,
                          totalWatchTime: actualWatchTime,
                          videoDuration: videoDuration,
                          watchPercentage: Math.min(watchPercentage, 100),
                        };

                        setWatchData(updatedWatchData);
                        saveWatchData(updatedWatchData);

                        // Check completion
                        if (
                          watchPercentage >= requiredWatchPercentage &&
                          !canMarkComplete
                        ) {
                          setCanMarkComplete(true);
                          setShowCompletionButton(true);
                          toast.success(
                            `Great! You've watched ${requiredWatchPercentage}% of the video. You can now mark it as complete!`,
                          );
                        }

                        if (onProgress) {
                          onProgress(watchPercentage);
                        }

                        return Math.min(newTime, videoDuration);
                      });
                    }
                  }, 1000);

                  return () => clearInterval(interval);
                }}
              />

              {/* YouTube Video Controls Overlay */}
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                <div className="mb-4">
                  <Progress
                    value={progressPercentage}
                    className="h-2 bg-white/20"
                  />
                  <div className="flex justify-between text-white text-xs mt-1">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(videoDuration)}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={togglePlay}
                      className="text-white hover:bg-white/20"
                    >
                      {isPlaying ? (
                        <Pause className="h-4 w-4" />
                      ) : (
                        <Play className="h-4 w-4" />
                      )}
                    </Button>
                  </div>

                  <div className="text-white text-sm">
                    {Math.round(watchData.watchPercentage)}% watched
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <video
              ref={videoRef}
              className="w-full aspect-video"
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdate}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              controls
            >
              <source src={videoUrl} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          )}
        </div>

        {/* Watch Progress and Completion */}
        <div className="p-6 space-y-4">
          {/* Watch Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-blue-50 border-blue-200">
              <CardContent className="p-4 text-center">
                <Eye className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-blue-700">
                  {Math.round(watchData.watchPercentage)}%
                </div>
                <div className="text-sm text-blue-600">Watched</div>
              </CardContent>
            </Card>

            <Card className="bg-green-50 border-green-200">
              <CardContent className="p-4 text-center">
                <Clock className="h-6 w-6 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-green-700">
                  {formatTime(watchData.totalWatchTime)}
                </div>
                <div className="text-sm text-green-600">Watch Time</div>
              </CardContent>
            </Card>

            <Card className="bg-purple-50 border-purple-200">
              <CardContent className="p-4 text-center">
                <Target className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-purple-700">
                  {requiredWatchPercentage}%
                </div>
                <div className="text-sm text-purple-600">Required</div>
              </CardContent>
            </Card>
          </div>

          {/* Completion Status */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              {watchData.isCompleted ? (
                <>
                  <CheckCircle className="h-6 w-6 text-green-600" />
                  <div>
                    <div className="font-medium text-green-800">
                      Video Completed!
                    </div>
                    <div className="text-sm text-green-600">
                      Completed on{" "}
                      {watchData.completedAt
                        ? new Date(watchData.completedAt).toLocaleDateString()
                        : "Unknown"}
                    </div>
                  </div>
                </>
              ) : canMarkComplete ? (
                <>
                  <Trophy className="h-6 w-6 text-yellow-600" />
                  <div>
                    <div className="font-medium text-yellow-800">
                      Ready to Complete!
                    </div>
                    <div className="text-sm text-yellow-600">
                      You've watched {requiredWatchPercentage}% of the video
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <AlertTriangle className="h-6 w-6 text-orange-600" />
                  <div>
                    <div className="font-medium text-orange-800">
                      Keep Watching
                    </div>
                    <div className="text-sm text-orange-600">
                      Watch{" "}
                      {requiredWatchPercentage -
                        Math.round(watchData.watchPercentage)}
                      % more to complete
                    </div>
                  </div>
                </>
              )}
            </div>

            {showCompletionButton && !watchData.isCompleted && (
              <Button
                onClick={markAsComplete}
                disabled={!canMarkComplete}
                className={`${
                  canMarkComplete
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-gray-400 cursor-not-allowed"
                }`}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Mark as Complete
              </Button>
            )}
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Overall Progress</span>
              <span>
                {Math.round(watchData.watchPercentage)}% /{" "}
                {requiredWatchPercentage}%
              </span>
            </div>
            <Progress
              value={Math.min(watchData.watchPercentage, 100)}
              className="h-3"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default AdvancedVideoPlayer;
