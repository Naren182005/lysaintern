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
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { format } from "date-fns";
import { CalendarIcon, Clock, FileText, AlertTriangle } from "lucide-react";
import { toast } from "@/components/ui/accessible-toast";
import { useUser } from "@/contexts/UserContext";

interface ScheduledTest {
  id: string;
  testId: string;
  title: string;
  subject: string;
  scheduledDate: Date;
  scheduledTime: string;
  duration: string;
  totalMarks: number;
  difficulty: "easy" | "medium" | "hard";
  status: "upcoming" | "in-progress" | "completed" | "missed";
}

interface TestSchedulerProps {
  availableTests: {
    id: string;
    title: string;
    subject: string;
    duration: string;
    totalMarks: number;
    difficulty: "easy" | "medium" | "hard";
  }[];
  onScheduleTest: (scheduledTest: ScheduledTest) => void;
}

const TestScheduler: React.FC<TestSchedulerProps> = ({
  availableTests,
  onScheduleTest,
}) => {
  const { user } = useUser();
  const [selectedTest, setSelectedTest] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string>("09:00");
  const [scheduledTests, setScheduledTests] = useState<ScheduledTest[]>([]);

  // Load scheduled tests from localStorage on component mount
  useEffect(() => {
    const storedTests = localStorage.getItem("scheduledTests");
    if (storedTests) {
      try {
        const parsedTests = JSON.parse(storedTests);
        // Convert string dates back to Date objects
        const testsWithDates = parsedTests.map((test: any) => ({
          ...test,
          scheduledDate: new Date(test.scheduledDate),
        }));
        setScheduledTests(testsWithDates);
      } catch (error) {
        console.error("Error parsing scheduled tests:", error);
      }
    }
  }, []);

  // Save scheduled tests to localStorage whenever they change
  useEffect(() => {
    if (scheduledTests.length > 0) {
      localStorage.setItem("scheduledTests", JSON.stringify(scheduledTests));
    }
  }, [scheduledTests]);

  const handleScheduleTest = () => {
    if (!selectedTest || !selectedDate || !selectedTime) {
      toast.error("Please select all required fields", {
        description: "Test, date and time are required to schedule a test.",
      });
      return;
    }

    const test = availableTests.find((t) => t.id === selectedTest);
    if (!test) {
      toast.error("Invalid test selection", {
        description: "Please select a valid test from the dropdown.",
      });
      return;
    }

    const newScheduledTest: ScheduledTest = {
      id: `${selectedTest}-${Date.now()}`,
      testId: selectedTest,
      title: test.title,
      subject: test.subject,
      scheduledDate: selectedDate,
      scheduledTime: selectedTime,
      duration: test.duration,
      totalMarks: test.totalMarks,
      difficulty: test.difficulty,
      status: "upcoming",
    };

    setScheduledTests((prev) => [...prev, newScheduledTest]);
    onScheduleTest(newScheduledTest);

    // Reset form
    setSelectedTest("");
    setSelectedDate(undefined);
    setSelectedTime("09:00");

    toast.success("Test scheduled successfully", {
      description: `${test.title} scheduled for ${format(selectedDate, "PPP")} at ${selectedTime}`,
    });
  };

  const updateTestStatus = () => {
    const now = new Date();

    const updatedTests = scheduledTests.map((test) => {
      const testDateTime = new Date(test.scheduledDate);
      const [hours, minutes] = test.scheduledTime.split(":").map(Number);
      testDateTime.setHours(hours, minutes);

      // Calculate test end time
      const durationHours = parseInt(test.duration.split(" ")[0]);
      const testEndTime = new Date(testDateTime);
      testEndTime.setHours(testEndTime.getHours() + durationHours);

      // Update status based on current time
      if (test.status === "upcoming") {
        if (now > testDateTime && now < testEndTime) {
          // Test time has started but not ended
          return { ...test, status: "in-progress" };
        } else if (now > testEndTime) {
          // Test time has passed
          return { ...test, status: "missed" };
        }
      }

      return test;
    });

    if (JSON.stringify(updatedTests) !== JSON.stringify(scheduledTests)) {
      setScheduledTests(updatedTests);
    }
  };

  // Check and update test statuses every minute
  useEffect(() => {
    updateTestStatus();
    const interval = setInterval(updateTestStatus, 60000);
    return () => clearInterval(interval);
  }, [scheduledTests]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "upcoming":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "in-progress":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "completed":
        return "bg-green-100 text-green-800 border-green-200";
      case "missed":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Schedule a New Test</CardTitle>
          <CardDescription>
            Select a test, date, and time to schedule for CBSE preparation.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="test-select">Select Test</Label>
              <Select value={selectedTest} onValueChange={setSelectedTest}>
                <SelectTrigger id="test-select">
                  <SelectValue placeholder="Select a test" />
                </SelectTrigger>
                <SelectContent>
                  {availableTests.map((test) => (
                    <SelectItem key={test.id} value={test.id}>
                      {test.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Select Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? (
                      format(selectedDate, "PPP")
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    initialFocus
                    disabled={(date) => date < new Date()}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="time-select">Select Time</Label>
              <Input
                id="time-select"
                type="time"
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
              />
            </div>
          </div>

          <Button
            onClick={handleScheduleTest}
            className="w-full md:w-auto bg-app-teal-500 hover:bg-app-teal-600"
          >
            Schedule Test
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-xl font-bold">Your Scheduled Tests</h2>

        {scheduledTests.length === 0 ? (
          <div className="text-center py-8 border rounded-lg bg-gray-50">
            <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium text-muted-foreground mb-2">
              No tests scheduled
            </h3>
            <p className="text-sm text-muted-foreground">
              Schedule your first test to start preparing for CBSE exams.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {scheduledTests.map((test) => (
              <Card key={test.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start">
                    <Badge className={getStatusColor(test.status)}>
                      {test.status.charAt(0).toUpperCase() +
                        test.status.slice(1)}
                    </Badge>
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Clock className="h-3 w-3 mr-1" />
                      {test.duration}
                    </div>
                  </div>
                  <CardTitle className="text-base mt-2">{test.title}</CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="text-sm space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date:</span>
                      <span className="font-medium">
                        {format(test.scheduledDate, "PPP")}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Time:</span>
                      <span className="font-medium">{test.scheduledTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subject:</span>
                      <span className="font-medium">{test.subject}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Marks:</span>
                      <span className="font-medium">{test.totalMarks}</span>
                    </div>
                  </div>

                  <Separator className="my-3" />

                  {test.status === "upcoming" && (
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-muted-foreground">
                        <AlertTriangle className="h-3 w-3 inline mr-1" />
                        Don't miss your scheduled test
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs h-8"
                      >
                        Reminder
                      </Button>
                    </div>
                  )}

                  {test.status === "in-progress" && (
                    <div className="text-xs text-yellow-600 flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      Test is currently in progress
                    </div>
                  )}

                  {test.status === "missed" && (
                    <div className="text-xs text-red-600 flex items-center">
                      <AlertTriangle className="h-3 w-3 mr-1" />
                      You missed this scheduled test
                    </div>
                  )}

                  {test.status === "completed" && (
                    <div className="text-xs text-green-600 flex items-center">
                      <FileText className="h-3 w-3 mr-1" />
                      Test completed
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TestScheduler;
export type { ScheduledTest };
