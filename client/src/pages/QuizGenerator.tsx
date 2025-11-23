import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Zap, CheckCircle2, XCircle, Upload, FileText, Video } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Question = {
  question: string;
  options: string[];
  correctAnswer: number;
};

export default function QuizGenerator() {
  const { toast } = useToast();
  
  const [topic, setTopic] = useState("");
  const [numQuestions, setNumQuestions] = useState("5");
  const [quizStarted, setQuizStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  

  const [isGenerating, setIsGenerating] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfFileName, setPdfFileName] = useState("");
  const [isGeneratingFromPdf, setIsGeneratingFromPdf] = useState(false);

  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isGeneratingFromYoutube, setIsGeneratingFromYoutube] = useState(false);

  const handleGenerate = async () => {
    if (!topic.trim()) return;
    
    setIsGenerating(true);
    try {
      const response = await fetch("/api/quiz/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          topic, 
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
      setIsGenerating(false);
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

  const handleRestart = () => {
    setQuizStarted(false);
    setShowResult(false);
    setTopic("");
    setSelectedAnswer(null);
    setPdfFile(null);
    setPdfFileName("");
    setYoutubeUrl("");
    setQuestions([]);
  };

  const handlePdfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== "application/pdf") {
        toast({
          title: "Invalid file type",
          description: "Please select a PDF file",
          variant: "destructive",
        });
        return;
      }
      setPdfFile(selectedFile);
      setPdfFileName(selectedFile.name);
    }
  };

  const handleGenerateFromPdf = async () => {
    if (!pdfFile) return;

    setIsGeneratingFromPdf(true);
    try {
      const formData = new FormData();
      formData.append("file", pdfFile);
      formData.append("numQuestions", numQuestions);

      const response = await fetch("/api/quiz/generate-from-pdf", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to generate quiz from PDF");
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
      console.error("Error generating quiz from PDF:", error);
      toast({
        title: "Error",
        description: "Failed to generate quiz from PDF. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingFromPdf(false);
    }
  };

  const handleGenerateFromYoutube = async () => {
    if (!youtubeUrl.trim()) return;

    setIsGeneratingFromYoutube(true);
    try {
      const response = await fetch("/api/quiz/generate-from-youtube", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoUrl: youtubeUrl,
          numQuestions: parseInt(numQuestions),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate quiz from YouTube video");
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
      console.error("Error generating quiz from YouTube:", error);
      toast({
        title: "Error",
        description: "Failed to generate quiz from YouTube video. Make sure the link is valid and has captions.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingFromYoutube(false);
    }
  };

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
              <Button onClick={handleRestart} className="w-full" data-testid="button-restart">
                Create New Quiz
              </Button>
            </div>
          </Card>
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

          <Tabs defaultValue="topic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="topic" data-testid="tab-topic">
                <Zap className="h-4 w-4 mr-2" />
                Topic
              </TabsTrigger>
              <TabsTrigger value="pdf" data-testid="tab-pdf">
                <FileText className="h-4 w-4 mr-2" />
                PDF
              </TabsTrigger>
              <TabsTrigger value="youtube" data-testid="tab-youtube">
                <Video className="h-4 w-4 mr-2" />
                YouTube
              </TabsTrigger>
            </TabsList>

            <TabsContent value="topic" className="mt-6">
              <Card className="p-6">
                <div className="space-y-6">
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

                  <div className="space-y-2">
                    <Label htmlFor="context">Additional Context (Optional)</Label>
                    <Textarea
                      id="context"
                      placeholder="Add any specific areas you want to focus on..."
                      className="min-h-[100px]"
                      data-testid="input-context"
                    />
                  </div>

                  <Button
                    className="w-full"
                    onClick={handleGenerate}
                    disabled={!topic.trim() || isGenerating}
                    data-testid="button-generate"
                  >
                    <Zap className="h-4 w-4 mr-2" />
                    {isGenerating ? "Generating..." : "Generate Quiz"}
                  </Button>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="pdf" className="mt-6">
              <Card className="p-6">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="pdf-file">Upload PDF</Label>
                    <input
                      id="pdf-file"
                      type="file"
                      accept=".pdf"
                      onChange={handlePdfChange}
                      data-testid="input-pdf"
                      className="block w-full text-sm text-muted-foreground
                        file:mr-4 file:py-2 file:px-4
                        file:rounded-md file:border-0
                        file:text-sm file:font-semibold
                        file:bg-primary file:text-primary-foreground
                        hover:file:bg-primary/90
                        cursor-pointer"
                    />
                    {pdfFileName && (
                      <p className="text-sm text-muted-foreground mt-2">Selected: {pdfFileName}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="pdf-questions">Number of Questions</Label>
                    <Input
                      id="pdf-questions"
                      type="number"
                      min="1"
                      max="20"
                      value={numQuestions}
                      onChange={(e) => setNumQuestions(e.target.value)}
                      data-testid="input-pdf-num-questions"
                    />
                  </div>

                  <Button
                    className="w-full"
                    onClick={handleGenerateFromPdf}
                    disabled={!pdfFile || isGeneratingFromPdf}
                    data-testid="button-generate-from-pdf"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {isGeneratingFromPdf ? "Generating..." : "Generate Quiz from PDF"}
                  </Button>
                </div>
              </Card>
            </TabsContent>

            <TabsContent value="youtube" className="mt-6">
              <Card className="p-6">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="youtube-url">YouTube Video URL</Label>
                    <Input
                      id="youtube-url"
                      placeholder="e.g., https://www.youtube.com/watch?v=..."
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      data-testid="input-youtube-url"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="youtube-questions">Number of Questions</Label>
                    <Input
                      id="youtube-questions"
                      type="number"
                      min="1"
                      max="20"
                      value={numQuestions}
                      onChange={(e) => setNumQuestions(e.target.value)}
                      data-testid="input-youtube-num-questions"
                    />
                  </div>

                  <Button
                    className="w-full"
                    onClick={handleGenerateFromYoutube}
                    disabled={!youtubeUrl.trim() || isGeneratingFromYoutube}
                    data-testid="button-generate-from-youtube"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    {isGeneratingFromYoutube ? "Generating..." : "Generate Quiz from YouTube"}
                  </Button>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    );
  }

  if (!questions.length) {
    return null;
  }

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
                  <span>{option}</span>
                </span>
              </Button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
