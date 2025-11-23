import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeft, ChevronRight, RotateCw, BookMarked, Upload, FileText, Video } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Flashcard = {
  front: string;
  back: string;
};

export default function Flashcards() {
  const { toast } = useToast();
  
  const [topic, setTopic] = useState("");
  const [deckCreated, setDeckCreated] = useState(false);
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfFileName, setPdfFileName] = useState("");
  const [isCreatingFromPdf, setIsCreatingFromPdf] = useState(false);

  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [isCreatingFromYoutube, setIsCreatingFromYoutube] = useState(false);

  const handleCreate = async () => {
    if (!topic.trim()) return;

    setIsCreating(true);
    try {
      const response = await fetch("/api/flashcards/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, numCards: 10 }),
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
      setIsCreating(false);
    }
  };

  const handleNext = () => {
    if (currentCard < flashcards.length - 1) {
      setCurrentCard(currentCard + 1);
      setIsFlipped(false);
    }
  };

  const handlePrevious = () => {
    if (currentCard > 0) {
      setCurrentCard(currentCard - 1);
      setIsFlipped(false);
    }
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

  const handleCreateFromPdf = async () => {
    if (!pdfFile) return;

    setIsCreatingFromPdf(true);
    try {
      const formData = new FormData();
      formData.append("file", pdfFile);
      formData.append("numCards", "10");

      const response = await fetch("/api/flashcards/generate-from-pdf", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to generate flashcards from PDF");
      }

      const data = await response.json();
      setFlashcards(data.flashcards);
      setDeckCreated(true);
      toast({
        title: "Success",
        description: "Flashcards generated from PDF successfully",
      });
    } catch (error) {
      console.error("Error generating flashcards from PDF:", error);
      toast({
        title: "Error",
        description: "Failed to generate flashcards from PDF",
        variant: "destructive",
      });
    } finally {
      setIsCreatingFromPdf(false);
    }
  };

  const handleCreateFromYoutube = async () => {
    if (!youtubeUrl.trim()) return;

    setIsCreatingFromYoutube(true);
    try {
      const response = await fetch("/api/flashcards/generate-from-youtube", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoUrl: youtubeUrl }),
      });

      if (!response.ok) {
        throw new Error("Failed to generate flashcards from YouTube");
      }

      const data = await response.json();
      setFlashcards(data.flashcards);
      setDeckCreated(true);
      toast({
        title: "Success",
        description: "Flashcards generated from YouTube video successfully",
      });
    } catch (error) {
      console.error("Error generating flashcards from YouTube:", error);
      toast({
        title: "Error",
        description: "Failed to generate flashcards from YouTube. Make sure the link is valid and has captions.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingFromYoutube(false);
    }
  };

  if (!deckCreated) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-2xl mx-auto px-6 py-8">
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">Flashcard Creator</h1>
            <p className="text-muted-foreground">Generate flashcards for any topic</p>
          </div>

          <Tabs defaultValue="topic" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="topic" data-testid="tab-topic">
                <BookMarked className="h-4 w-4 mr-2" />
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
                      placeholder="e.g., Spanish Vocabulary, Chemistry Formulas"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      data-testid="input-topic"
                    />
                  </div>

                  <Button
                    className="w-full"
                    onClick={handleCreate}
                    disabled={!topic.trim() || isCreating}
                    data-testid="button-create"
                  >
                    <BookMarked className="h-4 w-4 mr-2" />
                    {isCreating ? "Creating..." : "Create Flashcard Deck"}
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

                  <Button
                    className="w-full"
                    onClick={handleCreateFromPdf}
                    disabled={!pdfFile || isCreatingFromPdf}
                    data-testid="button-create-from-pdf"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {isCreatingFromPdf ? "Creating..." : "Create Flashcards from PDF"}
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

                  <Button
                    className="w-full"
                    onClick={handleCreateFromYoutube}
                    disabled={!youtubeUrl.trim() || isCreatingFromYoutube}
                    data-testid="button-create-from-youtube"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    {isCreatingFromYoutube ? "Creating..." : "Create Flashcards from YouTube"}
                  </Button>
                </div>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    );
  }

  if (!flashcards.length) {
    return null;
  }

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
            onClick={handlePrevious}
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
            onClick={handleNext}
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
      </div>
    </div>
  );
}
