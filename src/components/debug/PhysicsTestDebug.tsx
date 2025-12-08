import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  getPhysicsQuestions,
  loadPhysicsQuestions,
  testPhysicsQuestions,
} from "@/services/physicsQuestionService";

const PhysicsTestDebug: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const testLoadQuestions = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log("Testing physics question loading...");
      const loadedQuestions = await loadPhysicsQuestions();
      console.log("Loaded questions:", loadedQuestions);
      setQuestions(loadedQuestions);
    } catch (err) {
      console.error("Error loading questions:", err);
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const testGetQuestions = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log("Testing getPhysicsQuestions...");
      const mcqQuestions = await getPhysicsQuestions(5, {
        easy: 2,
        medium: 2,
        hard: 1,
      });
      console.log("Generated MCQ questions:", mcqQuestions);
      setQuestions(mcqQuestions);
    } catch (err) {
      console.error("Error generating questions:", err);
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const runFullTest = async () => {
    setLoading(true);
    setError(null);
    try {
      await testPhysicsQuestions();
    } catch (err) {
      console.error("Error in full test:", err);
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>Physics Questions Debug</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button onClick={testLoadQuestions} disabled={loading}>
              Test Load Questions
            </Button>
            <Button onClick={testGetQuestions} disabled={loading}>
              Test Get MCQ Questions
            </Button>
            <Button onClick={runFullTest} disabled={loading}>
              Run Full Test
            </Button>
          </div>

          {loading && <div>Loading...</div>}

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              Error: {error}
            </div>
          )}

          {questions.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">
                Loaded Questions ({questions.length}):
              </h3>
              {questions.slice(0, 3).map((q, index) => (
                <Card key={index} className="border-l-4 border-blue-500">
                  <CardContent className="pt-4">
                    <div className="space-y-2">
                      <p>
                        <strong>ID:</strong> {q.id || q.question_id}
                      </p>
                      <p>
                        <strong>Question:</strong>{" "}
                        {q.question || q.question_text}
                      </p>
                      <p>
                        <strong>Difficulty:</strong> {q.difficulty}
                      </p>
                      <p>
                        <strong>Topic:</strong> {q.topic}
                      </p>
                      <p>
                        <strong>Correct Answer:</strong>{" "}
                        {q.correctAnswer || q.correct_answer}
                      </p>
                      {q.options && (
                        <div>
                          <strong>Options:</strong>
                          <ul className="list-disc list-inside ml-4">
                            {q.options.map((opt: any, i: number) => (
                              <li key={i}>
                                {opt.id}: {opt.text}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
              {questions.length > 3 && (
                <p className="text-gray-600">
                  ... and {questions.length - 3} more questions
                </p>
              )}
            </div>
          )}

          <div className="mt-6 p-4 bg-gray-100 rounded">
            <h4 className="font-semibold mb-2">Debug Instructions:</h4>
            <ol className="list-decimal list-inside space-y-1 text-sm">
              <li>Open browser console (F12)</li>
              <li>Click "Test Load Questions" to test basic loading</li>
              <li>
                Click "Test Get MCQ Questions" to test question generation
              </li>
              <li>Click "Run Full Test" to run comprehensive tests</li>
              <li>Check console for detailed logs</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PhysicsTestDebug;
