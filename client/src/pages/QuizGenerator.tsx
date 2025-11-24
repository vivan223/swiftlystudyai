import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Zap, CheckCircle2, XCircle, X } from "lucide-react";

const QUESTION_TYPE_OPTIONS = [
  "Multiple Choice",
  "True/False",
  "Short Answer",
  "Fill in the Blank",
];

type Question = {
  question: string;
  options?: string[];
  correctAnswer?: number;
  type?: "multiple-choice" | "true-false" | "short-answer" | "fill-in-the-blank";
  acceptableAnswers?: string[];
  explanation?: string;
};

type AnswerResult = {
  questionIndex: number;
  question: string;
  userAnswer: string | number;
  correctAnswer: string | number;
  isCorrect: boolean;
  type: string;
  explanation?: string;
};

export default function QuizGenerator() {
  const [topic, setTopic] = useState("");
  const [quizText, setQuizText] = useState("");
  const [useText, setUseText] = useState(false);
  const [numQuestions, setNumQuestions] = useState("5");
  const [selectedQuestionTypes, setSelectedQuestionTypes] = useState<string[]>([]);
  const [customQuestionType, setCustomQuestionType] = useState("");
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [userAnswer, setUserAnswer] = useState("");
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answerResults, setAnswerResults] = useState<AnswerResult[]>([]);
  const [quizId, setQuizId] = useState<string>("");

  const handleAddQuestionType = (type: string) => {
    if (!selectedQuestionTypes.includes(type)) {
      setSelectedQuestionTypes([...selectedQuestionTypes, type]);
    }
  };

  const handleRemoveQuestionType = (index: number) => {
    setSelectedQuestionTypes(selectedQuestionTypes.filter((_, i) => i !== index));
  };

  const handleGenerate = async () => {
    if (!topic.trim() && !quizText.trim()) return;
    
    setIsGenerating(true);
    try {
      const questionTypes = [...selectedQuestionTypes, customQuestionType].filter(t => t.trim());
      const response = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          topic: useText ? undefined : topic,
          text: useText ? quizText : undefined,
          numQuestions: parseInt(numQuestions),
          questionTypes: questionTypes.length > 0 ? questionTypes : undefined,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate quiz");
      }

      const data = await response.json();
      const generatedQuestions: Question[] = data.questions.map((q: any) => ({
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        type: q.type,
        acceptableAnswers: q.acceptableAnswers,
        explanation: q.explanation,
      }));

      setQuizId(data.quiz.id);
      setQuestions(generatedQuestions);
      setQuizStarted(true);
      setCurrentQuestion(0);
      setScore(0);
      setShowResult(false);
      setAnswerResults([]);
    } catch (error) {
      console.error("Error generating quiz:", error);
      alert("Failed to generate quiz. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAnswer = (index: number) => {
    setSelectedAnswer(index);
    const question = questions[currentQuestion];
    const isCorrect = index === question.correctAnswer;
    
    if (isCorrect) {
      setScore(score + 1);
    }

    const answerLabel = question.options ? question.options[index] : (index === 0 ? "True" : "False");
    const correctLabel = question.options ? question.options[question.correctAnswer!] : (question.correctAnswer === 0 ? "True" : "False");
    
    setAnswerResults([
      ...answerResults,
      {
        questionIndex: currentQuestion,
        question: question.question,
        userAnswer: answerLabel,
        correctAnswer: correctLabel,
        isCorrect,
        type: question.type || "multiple-choice",
        explanation: question.explanation,
      },
    ]);
    
    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
        setUserAnswer("");
      } else {
        setShowResult(true);
      }
    }, 1000);
  };

  const handleShortAnswer = async () => {
    const question = questions[currentQuestion];
    if (!userAnswer.trim()) return;

    try {
      const response = await fetch("/api/quiz/validate-answer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.question,
          userAnswer: userAnswer,
          acceptableAnswers: question.acceptableAnswers,
        }),
      });

      let isCorrect = false;
      let correctAnswerText = (question.acceptableAnswers || [])[0] || "N/A";

      if (response.ok) {
        const data = await response.json();
        isCorrect = data.correct || false;
      }

      if (isCorrect) {
        setScore(score + 1);
      }

      setAnswerResults([
        ...answerResults,
        {
          questionIndex: currentQuestion,
          question: question.question,
          userAnswer: userAnswer,
          correctAnswer: correctAnswerText,
          isCorrect,
          type: "short-answer",
          explanation: question.explanation,
        },
      ]);

      setTimeout(() => {
        if (currentQuestion < questions.length - 1) {
          setCurrentQuestion(currentQuestion + 1);
          setUserAnswer("");
        } else {
          setShowResult(true);
        }
      }, 1000);
    } catch (error) {
      console.error("Error validating answer:", error);
      
      setAnswerResults([
        ...answerResults,
        {
          questionIndex: currentQuestion,
          question: question.question,
          userAnswer: userAnswer,
          correctAnswer: (question.acceptableAnswers || [])[0] || "N/A",
          isCorrect: false,
          type: "short-answer",
          explanation: question.explanation,
        },
      ]);

      setTimeout(() => {
        if (currentQuestion < questions.length - 1) {
          setCurrentQuestion(currentQuestion + 1);
          setUserAnswer("");
        } else {
          setShowResult(true);
        }
      }, 1000);
    }
  };

  const handleSubmitQuiz = async () => {
    if (!quizId) return;

    try {
      await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizId,
          score,
          totalQuestions: questions.length,
        }),
      });
    } catch (error) {
      console.error("Error submitting quiz:", error);
    }
  };

  useEffect(() => {
    if (showResult) {
      handleSubmitQuiz();
    }
  }, [showResult]);

  const handleRestart = () => {
    setQuizStarted(false);
    setShowResult(false);
    setTopic("");
    setSelectedAnswer(null);
    setQuestions([]);
    setQuizId("");
  };

  if (showResult) {
    const percentage = Math.round((score / questions.length) * 100);
    
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="mb-6 text-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              {percentage >= 70 ? (
                <CheckCircle2 className="h-10 w-10 text-green-500" />
              ) : (
                <XCircle className="h-10 w-10 text-orange-500" />
              )}
            </div>
            <h2 className="text-3xl font-bold mb-2">Quiz Complete!</h2>
            <p className="text-muted-foreground mb-4">Here's how you did:</p>
            <div className="text-5xl font-bold text-primary mb-2" data-testid="text-score">
              {score}/{questions.length}
            </div>
            <p className="text-lg text-muted-foreground mb-6">{percentage}%</p>
          </div>

          <Card className="p-6 mb-6">
            <h3 className="text-xl font-semibold mb-4">Answer Summary</h3>
            <div className="space-y-4">
              {answerResults.map((result, idx) => (
                <Card key={idx} className={`p-4 ${result.isCorrect ? "bg-green-500/5 border-green-500/20" : "bg-destructive/5 border-destructive/20"}`}>
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0 pt-1">
                      {result.isCorrect ? (
                        <CheckCircle2 className="h-5 w-5 text-green-500" />
                      ) : (
                        <XCircle className="h-5 w-5 text-destructive" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
                        <h4 className="font-semibold" data-testid={`text-question-${idx}`}>
                          {result.question}
                        </h4>
                        <Badge variant={result.isCorrect ? "outline" : "destructive"} className="flex-shrink-0">
                          {result.isCorrect ? "Correct" : "Incorrect"}
                        </Badge>
                      </div>
                      <div className="space-y-2 text-sm">
                        {result.type === "true-false" ? (
                          <>
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground">You answered:</span>
                              <Badge 
                                variant={result.userAnswer === "True" ? "default" : "secondary"}
                                className={`${result.isCorrect ? "bg-green-600 hover:bg-green-700" : "bg-orange-600 hover:bg-orange-700"}`}
                              >
                                {result.userAnswer}
                              </Badge>
                            </div>
                            {!result.isCorrect && (
                              <>
                                <div className="flex items-center gap-2">
                                  <span className="text-muted-foreground">Correct answer:</span>
                                  <Badge variant="default" className="bg-green-600">
                                    {result.correctAnswer}
                                  </Badge>
                                </div>
                                {result.explanation && (
                                  <div className="mt-2 p-3 bg-blue-500/10 border border-blue-500/20 rounded text-xs leading-relaxed">
                                    <span className="text-muted-foreground font-medium">Explanation: </span>
                                    <span>{result.explanation}</span>
                                  </div>
                                )}
                              </>
                            )}
                          </>
                        ) : result.type === "fill-in-the-blank" ? (
                          <>
                            <div>
                              <span className="text-muted-foreground">Your answer: </span>
                              <span className={result.isCorrect ? "text-green-700 dark:text-green-400 font-medium" : "text-destructive font-medium"}>
                                {result.userAnswer}
                              </span>
                            </div>
                            {!result.isCorrect && (
                              <>
                                <div>
                                  <span className="text-muted-foreground">Correct answer: </span>
                                  <span className="text-green-700 dark:text-green-400 font-medium">
                                    {result.correctAnswer}
                                  </span>
                                </div>
                                {result.explanation && (
                                  <div className="mt-2 p-3 bg-blue-500/10 border border-blue-500/20 rounded text-xs leading-relaxed">
                                    <span className="text-muted-foreground font-medium">Explanation: </span>
                                    <span>{result.explanation}</span>
                                  </div>
                                )}
                              </>
                            )}
                          </>
                        ) : (
                          <>
                            <div>
                              <span className="text-muted-foreground">Your answer: </span>
                              <span className={result.isCorrect ? "text-green-700 dark:text-green-400 font-medium" : "text-destructive font-medium"}>
                                {result.userAnswer}
                              </span>
                            </div>
                            {!result.isCorrect && (
                              <>
                                <div>
                                  <span className="text-muted-foreground">Correct answer: </span>
                                  <span className="text-green-700 dark:text-green-400 font-medium">
                                    {result.correctAnswer}
                                  </span>
                                </div>
                                {result.explanation && (
                                  <div className="mt-2 p-3 bg-blue-500/10 border border-blue-500/20 rounded text-xs leading-relaxed">
                                    <span className="text-muted-foreground font-medium">Explanation: </span>
                                    <span>{result.explanation}</span>
                                  </div>
                                )}
                              </>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </Card>

          <Button onClick={handleRestart} className="w-full" data-testid="button-restart">
            Create New Quiz
          </Button>
        </div>
      </div>
    );
  }

  if (!quizStarted) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-2xl mx-auto px-6 py-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">Quiz Generator</h1>
            <p className="text-muted-foreground">Create custom quizzes on any topic</p>
          </div>

          <Card className="p-6">
            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex gap-4">
                  <Button
                    variant={!useText ? "default" : "outline"}
                    className="flex-1"
                    onClick={() => setUseText(false)}
                    data-testid="button-mode-topic"
                  >
                    Topic-Based
                  </Button>
                  <Button
                    variant={useText ? "default" : "outline"}
                    className="flex-1"
                    onClick={() => setUseText(true)}
                    data-testid="button-mode-text"
                  >
                    Text-Based
                  </Button>
                </div>

                {useText ? (
                  <div className="space-y-2">
                    <Label htmlFor="quiz-text">Paste Your Text</Label>
                    <Textarea
                      id="quiz-text"
                      placeholder="Paste the text you want to create quiz questions from..."
                      value={quizText}
                      onChange={(e) => setQuizText(e.target.value)}
                      className="min-h-[120px]"
                      data-testid="input-quiz-text"
                    />
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="topic">Topic or Subject</Label>
                    <Input
                      id="topic"
                      placeholder="e.g., World History, Biology, Mathematics"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      data-testid="input-topic"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="questions">Number of Questions</Label>
                <Input
                  id="questions"
                  type="number"
                  min="1"
                  max="20"
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(e.target.value)}
                  data-testid="input-num-questions"
                />
              </div>

              <Card className="p-4 bg-muted/30">
                <div className="space-y-4">
                  <Label className="text-base font-semibold">Question Types (Optional)</Label>
                  <p className="text-sm text-muted-foreground">Select the types of questions you want</p>
                  
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium mb-2">Quick Options</p>
                      <div className="flex flex-wrap gap-2">
                        {QUESTION_TYPE_OPTIONS.map((type) => (
                          <Button
                            key={type}
                            variant="outline"
                            size="sm"
                            onClick={() => handleAddQuestionType(type)}
                            disabled={selectedQuestionTypes.includes(type)}
                            data-testid={`button-question-type-${type.toLowerCase().replace(/\s+/g, '-')}`}
                          >
                            + {type}
                          </Button>
                        ))}
                      </div>
                    </div>

                    {selectedQuestionTypes.length > 0 && (
                      <div>
                        <p className="text-sm font-medium mb-2">Selected Types</p>
                        <div className="flex flex-wrap gap-2">
                          {selectedQuestionTypes.map((type, index) => (
                            <Badge
                              key={index}
                              variant="secondary"
                              className="gap-1 pl-3 pr-1 py-1"
                              data-testid={`badge-question-type-${index}`}
                            >
                              {type}
                              <button
                                onClick={() => handleRemoveQuestionType(index)}
                                className="ml-1 hover:text-destructive"
                                data-testid={`button-remove-question-type-${index}`}
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </Card>

              <Button
                className="w-full"
                onClick={handleGenerate}
                disabled={(useText ? !quizText.trim() : !topic.trim()) || isGenerating}
                data-testid="button-generate"
              >
                <Zap className="h-4 w-4 mr-2" />
                {isGenerating ? "Generating..." : "Generate Quiz"}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  if (!questions.length) {
    return null;
  }

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const questionType = question.type || "multiple-choice";

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <span className="text-sm text-muted-foreground">Score: {score}</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="p-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold" data-testid="text-question">
              {question.question}
            </h2>
            <Badge variant="outline" className="text-xs">
              {questionType === "true-false" ? "True/False" : questionType === "short-answer" ? "Short Answer" : questionType === "fill-in-the-blank" ? "Fill in the Blank" : "Multiple Choice"}
            </Badge>
          </div>

          {/* Multiple Choice Questions */}
          {(questionType === "multiple-choice" || !question.options) && question.options && (
            <div className="space-y-3">
              {question.options.map((option, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className={`w-full justify-start text-left h-auto py-4 px-6 ${
                    selectedAnswer === index
                      ? index === question.correctAnswer
                        ? "bg-green-500/10 border-green-500 text-green-700 dark:text-green-400"
                        : "bg-destructive/10 border-destructive text-destructive"
                      : ""
                  }`}
                  onClick={() => handleAnswer(index)}
                  disabled={selectedAnswer !== null}
                  data-testid={`button-option-${index}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-medium">
                      {String.fromCharCode(65 + index)}
                    </span>
                    <span>{option}</span>
                  </span>
                </Button>
              ))}
            </div>
          )}

          {/* True/False Questions */}
          {questionType === "true-false" && (
            <div className="flex gap-3">
              <Button
                variant="outline"
                className={`flex-1 py-6 ${
                  selectedAnswer === 0
                    ? selectedAnswer === question.correctAnswer
                      ? "bg-green-500/10 border-green-500 text-green-700 dark:text-green-400"
                      : "bg-destructive/10 border-destructive text-destructive"
                    : ""
                }`}
                onClick={() => handleAnswer(0)}
                disabled={selectedAnswer !== null}
                data-testid="button-true"
              >
                True
              </Button>
              <Button
                variant="outline"
                className={`flex-1 py-6 ${
                  selectedAnswer === 1
                    ? selectedAnswer === question.correctAnswer
                      ? "bg-green-500/10 border-green-500 text-green-700 dark:text-green-400"
                      : "bg-destructive/10 border-destructive text-destructive"
                    : ""
                }`}
                onClick={() => handleAnswer(1)}
                disabled={selectedAnswer !== null}
                data-testid="button-false"
              >
                False
              </Button>
            </div>
          )}

          {/* Short Answer Questions */}
          {questionType === "short-answer" && (
            <div className="space-y-4">
              <Textarea
                placeholder="Type your answer here..."
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                disabled={selectedAnswer !== null}
                className="min-h-[120px]"
                data-testid="input-short-answer"
              />
              <Button
                className="w-full"
                onClick={handleShortAnswer}
                disabled={!userAnswer.trim() || selectedAnswer !== null}
                data-testid="button-submit-answer"
              >
                Submit Answer
              </Button>
            </div>
          )}

          {/* Fill in the Blank Questions */}
          {questionType === "fill-in-the-blank" && (
            <div className="space-y-4">
              <Input
                placeholder="Type the missing word or phrase..."
                value={userAnswer}
                onChange={(e) => setUserAnswer(e.target.value)}
                disabled={selectedAnswer !== null}
                className="text-base py-3"
                data-testid="input-fill-in-blank"
              />
              <Button
                className="w-full"
                onClick={handleShortAnswer}
                disabled={!userAnswer.trim() || selectedAnswer !== null}
                data-testid="button-submit-fill-blank"
              >
                Submit Answer
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
