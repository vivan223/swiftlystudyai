import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Zap, BookMarked, CheckCircle2, XCircle, ChevronLeft, ChevronRight, RotateCw } from "lucide-react";

type Question = {
  question: string;
  options: string[];
  correctAnswer: number;
};

type Flashcard = {
  front: string;
  back: string;
};

export default function QuizAndFlashcards() {
  // Quiz state
  const [quizTopic, setQuizTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState("5");
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [isGeneratingQuiz, setIsGeneratingQuiz] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);

  // Flashcards state
  const [flashcardTopic, setFlashcardTopic] = useState("");
  const [deckCreated, setDeckCreated] = useState(false);
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCreatingFlashcards, setIsCreatingFlashcards] = useState(false);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);

  // Quiz handlers
  const handleGenerateQuiz = async () => {
    if (!quizTopic.trim()) return;
    
    setIsGeneratingQuiz(true);
    try {
      const response = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          topic: quizTopic, 
          numQuestions: parseInt(numQuestions) 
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
      }));

      setQuestions(generatedQuestions);
      setQuizStarted(true);
      setCurrentQuestion(0);
      setScore(0);
      setShowResult(false);
    } catch (error) {
      console.error("Error generating quiz:", error);
      alert("Failed to generate quiz. Please try again.");
    } finally {
      setIsGeneratingQuiz(false);
    }
  };

  const handleAnswer = (index: number) => {
    setSelectedAnswer(index);
    if (index === questions[currentQuestion].correctAnswer) {
      setScore(score + 1);
    }
    
    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
      } else {
        setShowResult(true);
      }
    }, 1000);
  };

  const handleRestartQuiz = () => {
    setQuizStarted(false);
    setQuizTopic("");
    setSelectedAnswer(null);
  };

  // Flashcard handlers
  const handleCreateFlashcards = async () => {
    if (!flashcardTopic.trim()) return;

    setIsCreatingFlashcards(true);
    try {
      const response = await fetch("/api/flashcards/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic: flashcardTopic, numCards: 10 }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate flashcards");
      }

      const data = await response.json();
      setFlashcards(data.flashcards);
      setDeckCreated(true);
    } catch (error) {
      console.error("Error generating flashcards:", error);
      alert("Failed to generate flashcards. Please try again.");
    } finally {
      setIsCreatingFlashcards(false);
    }
  };

  const handleNextCard = () => {
    if (currentCard < flashcards.length - 1) {
      setCurrentCard(currentCard + 1);
      setIsFlipped(false);
    }
  };

  const handlePreviousCard = () => {
    if (currentCard > 0) {
      setCurrentCard(currentCard - 1);
      setIsFlipped(false);
    }
  };

  const handleRestartFlashcards = () => {
    setDeckCreated(false);
    setFlashcardTopic("");
    setCurrentCard(0);
    setIsFlipped(false);
  };

  // Quiz Results view
  if (showResult) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-2xl mx-auto px-6 py-8">
          <Card className="p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
              {score >= questions.length * 0.7 ? (
                <CheckCircle2 className="h-10 w-10 text-green-500" />
              ) : (
                <XCircle className="h-10 w-10 text-orange-500" />
              )}
            </div>
            <h2 className="text-3xl font-bold mb-2">Quiz Complete!</h2>
            <p className="text-muted-foreground mb-6">Here's how you did:</p>
            <div className="text-5xl font-bold text-primary mb-8" data-testid="text-score">
              {score}/{questions.length}
            </div>
            <div className="space-y-2">
              <Button onClick={handleRestartQuiz} className="w-full" data-testid="button-restart">
                Create New Quiz
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Quiz taking view
  if (quizStarted && questions.length > 0) {
    const question = questions[currentQuestion];
    const progress = ((currentQuestion + 1) / questions.length) * 100;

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
            <h2 className="text-2xl font-semibold mb-8" data-testid="text-question">
              {question.question}
            </h2>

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
                    <span className="flex-1">{option}</span>
                  </span>
                </Button>
              ))}
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // Flashcard review view
  if (deckCreated && flashcards.length > 0) {
    const card = flashcards[currentCard];

    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-4xl mx-auto px-6 py-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">Flashcard Review</h1>
            <p className="text-muted-foreground">
              Card {currentCard + 1} of {flashcards.length}
            </p>
          </div>

          <div className="flex items-center justify-center mb-8">
            <div
              className="relative w-full max-w-2xl cursor-pointer"
              style={{ perspective: "1000px" }}
              onClick={() => setIsFlipped(!isFlipped)}
              data-testid="flashcard"
            >
              <div
                className={`relative w-full transition-transform duration-500 ${
                  isFlipped ? "[transform:rotateY(180deg)]" : ""
                }`}
                style={{ transformStyle: "preserve-3d", aspectRatio: "3/2" }}
              >
                <Card
                  className="absolute inset-0 flex items-center justify-center p-8 text-center"
                  style={{ backfaceVisibility: "hidden" }}
                >
                  <div>
                    <p className="text-sm text-muted-foreground mb-4">Question</p>
                    <p className="text-2xl font-semibold">{card.front}</p>
                    <p className="text-sm text-muted-foreground mt-8">Click to reveal answer</p>
                  </div>
                </Card>
                
                <Card
                  className="absolute inset-0 flex items-center justify-center p-8 text-center bg-primary/5"
                  style={{
                    backfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                >
                  <div>
                    <p className="text-sm text-muted-foreground mb-4">Answer</p>
                    <p className="text-2xl font-semibold">{card.back}</p>
                  </div>
                </Card>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={handlePreviousCard}
              disabled={currentCard === 0}
              data-testid="button-previous"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            
            <Button
              variant="outline"
              size="icon"
              onClick={() => setIsFlipped(!isFlipped)}
              data-testid="button-flip"
            >
              <RotateCw className="h-5 w-5" />
            </Button>
            
            <Button
              variant="outline"
              size="icon"
              onClick={handleNextCard}
              disabled={currentCard === flashcards.length - 1}
              data-testid="button-next"
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex justify-center gap-2 mt-6">
            {flashcards.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full ${
                  index === currentCard ? "bg-primary" : "bg-muted"
                }`}
              />
            ))}
          </div>

          <div className="flex justify-center mt-8">
            <Button onClick={handleRestartFlashcards} variant="outline" data-testid="button-create-new-deck">
              Create New Deck
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Main tabbed interface
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Study Tools</h1>
          <p className="text-muted-foreground">Generate quizzes and flashcards to study smarter</p>
        </div>

        <Tabs defaultValue="quiz" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="quiz" data-testid="tab-quiz">
              <Zap className="h-4 w-4 mr-2" />
              Quiz
            </TabsTrigger>
            <TabsTrigger value="flashcards" data-testid="tab-flashcards">
              <BookMarked className="h-4 w-4 mr-2" />
              Flashcards
            </TabsTrigger>
          </TabsList>

          <TabsContent value="quiz" className="mt-6">
            <Card className="p-6">
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="quiz-topic">Topic or Subject</Label>
                  <Input
                    id="quiz-topic"
                    placeholder="e.g., World History, Biology, Mathematics"
                    value={quizTopic}
                    onChange={(e) => setQuizTopic(e.target.value)}
                    data-testid="input-topic"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quiz-questions">Number of Questions</Label>
                  <Input
                    id="quiz-questions"
                    type="number"
                    min="1"
                    max="20"
                    value={numQuestions}
                    onChange={(e) => setNumQuestions(e.target.value)}
                    data-testid="input-num-questions"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quiz-context">Additional Context (Optional)</Label>
                  <Textarea
                    id="quiz-context"
                    placeholder="Add any specific areas you want to focus on..."
                    className="min-h-[100px]"
                    data-testid="input-context"
                  />
                </div>

                <Button
                  className="w-full"
                  onClick={handleGenerateQuiz}
                  disabled={!quizTopic.trim() || isGeneratingQuiz}
                  data-testid="button-generate"
                >
                  <Zap className="h-4 w-4 mr-2" />
                  {isGeneratingQuiz ? "Generating..." : "Generate Quiz"}
                </Button>
              </div>
            </Card>
          </TabsContent>

          <TabsContent value="flashcards" className="mt-6">
            <Card className="p-6">
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="flashcard-topic">Topic or Subject</Label>
                  <Input
                    id="flashcard-topic"
                    placeholder="e.g., Spanish Vocabulary, Chemistry Formulas"
                    value={flashcardTopic}
                    onChange={(e) => setFlashcardTopic(e.target.value)}
                    data-testid="input-topic"
                  />
                </div>

                <Button
                  className="w-full"
                  onClick={handleCreateFlashcards}
                  disabled={!flashcardTopic.trim() || isCreatingFlashcards}
                  data-testid="button-create"
                >
                  <BookMarked className="h-4 w-4 mr-2" />
                  {isCreatingFlashcards ? "Creating..." : "Create Flashcard Deck"}
                </Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
