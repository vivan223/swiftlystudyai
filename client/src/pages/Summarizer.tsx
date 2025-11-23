import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Sparkles, Keyboard } from "lucide-react";

export default function Summarizer() {
  const [inputText, setInputText] = useState("");
  const [textSummary, setTextSummary] = useState("");
  const [isTextLoading, setIsTextLoading] = useState(false);

  const handleTextSummarize = async () => {
    if (!inputText.trim()) return;

    setIsTextLoading(true);
    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: inputText }),
      });

      if (!response.ok) {
        throw new Error("Failed to summarize text");
      }

      const data = await response.json();
      setTextSummary(data.summaryText);
    } catch (error) {
      console.error("Error summarizing text:", error);
      setTextSummary("Sorry, I encountered an error while summarizing. Please try again.");
    } finally {
      setIsTextLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Summarizer</h1>
          <p className="text-muted-foreground">
            Convert your study materials into concise summaries instantly
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Keyboard className="h-5 w-5 text-primary" />
                <Label>Input Text</Label>
              </div>
              <Textarea
                placeholder="Paste your study materials, article, or notes here..."
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                className="min-h-[400px] resize-none"
                data-testid="input-text"
              />
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{inputText.length} characters</span>
                <span>{inputText.split(/\s+/).filter(Boolean).length} words</span>
              </div>
              <Button
                className="w-full"
                onClick={handleTextSummarize}
                disabled={!inputText.trim() || isTextLoading}
                data-testid="button-summarize-text"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                {isTextLoading ? "Summarizing..." : "Generate Summary"}
              </Button>
            </div>
          </Card>

          <Card className="p-6 bg-muted/30">
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <Label>Summary</Label>
              </div>
              {textSummary ? (
                <div className="min-h-[400px]">
                  <p className="text-sm leading-relaxed" data-testid="text-summary">
                    {textSummary}
                  </p>
                </div>
              ) : (
                <div className="min-h-[400px] flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <Sparkles className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-sm">Your summary will appear here</p>
                  </div>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
