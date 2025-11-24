import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ChevronLeft, ChevronRight, RotateCw, BookMarked } from "lucide-react";

type Flashcard = {
  front: string;
  back: string;
};

export default function Flashcards() {
  const [topic, setTopic] = useState("");
  const [cardText, setCardText] = useState("");
  const [useText, setUseText] = useState(false);
  const [numCards, setNumCards] = useState("10");
  const [deckCreated, setDeckCreated] = useState(false);
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);

  const handleCreate = async () => {
    if (!topic.trim() && !cardText.trim()) return;

    setIsCreating(true);
    try {
      const response = await fetch("/api/flashcards/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          topic: useText ? undefined : topic,
          text: useText ? cardText : undefined,
          numCards: parseInt(numCards) 
        }),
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

  const handleReset = () => {
    setDeckCreated(false);
    setCurrentCard(0);
    setIsFlipped(false);
    setTopic("");
    setNumCards("10");
    setFlashcards([]);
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
                    <Label htmlFor="card-text">Paste Your Text</Label>
                    <Textarea
                      id="card-text"
                      placeholder="Paste the text you want to create flashcards from..."
                      value={cardText}
                      onChange={(e) => setCardText(e.target.value)}
                      className="min-h-[120px]"
                      data-testid="input-card-text"
                    />
                  </div>
                ) : (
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
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="numCards">Number of Flashcards</Label>
                <Input
                  id="numCards"
                  type="number"
                  min="1"
                  max="50"
                  value={numCards}
                  onChange={(e) => setNumCards(e.target.value)}
                  data-testid="input-num-cards"
                />
              </div>

              <Button
                className="w-full"
                onClick={handleCreate}
                disabled={(useText ? !cardText.trim() : !topic.trim()) || isCreating}
                data-testid="button-create"
              >
                <BookMarked className="h-4 w-4 mr-2" />
                {isCreating ? "Creating..." : "Create Flashcard Deck"}
              </Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  const card = flashcards[currentCard];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Flashcard Deck</h1>
          <p className="text-muted-foreground">Card {currentCard + 1} of {flashcards.length}</p>
        </div>

        <div className="flex justify-center mb-8">
          <div
            className="w-full max-w-2xl h-64 cursor-pointer"
            onClick={() => setIsFlipped(!isFlipped)}
            data-testid="flashcard"
            style={{
              perspective: "1000px",
            }}
          >
            <div
              style={{
                transformStyle: "preserve-3d",
                transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                transition: "transform 500ms ease-in-out",
                width: "100%",
                height: "100%",
              }}
            >
              {/* Front of card */}
              <div
                style={{
                  backfaceVisibility: "hidden",
                  width: "100%",
                  height: "100%",
                }}
              >
                <Card className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10">
                  <div className="text-center px-8">
                    <p className="text-sm text-muted-foreground mb-4">Question</p>
                    <p className="text-2xl font-semibold">{card.front}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-8">Click to flip</p>
                </Card>
              </div>

              {/* Back of card */}
              <div
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)",
                  width: "100%",
                  height: "100%",
                  position: "absolute",
                  top: 0,
                  left: 0,
                }}
              >
                <Card className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-secondary/5 to-secondary/10">
                  <div className="text-center px-8">
                    <p className="text-sm text-muted-foreground mb-4">Answer</p>
                    <p className="text-2xl font-semibold">{card.back}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-8">Click to flip</p>
                </Card>
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-between items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={handlePrevious}
            disabled={currentCard === 0}
            data-testid="button-previous"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsFlipped(!isFlipped)}
            data-testid="button-flip"
          >
            <RotateCw className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="icon"
            onClick={handleNext}
            disabled={currentCard === flashcards.length - 1}
            data-testid="button-next"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          <Button
            onClick={handleReset}
            className="flex-1"
            data-testid="button-reset"
          >
            Create New Deck
          </Button>
        </div>
      </div>
    </div>
  );
}
