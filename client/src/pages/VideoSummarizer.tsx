import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Film, Sparkles } from "lucide-react";

export default function VideoSummarizer() {
  const [videoDescription, setVideoDescription] = useState("");
  const [summary, setSummary] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSummarize = async () => {
    if (!videoDescription.trim()) return;
    
    setIsLoading(true);
    try {
      const response = await fetch("/api/video-summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: videoDescription }),
      });

      if (!response.ok) {
        throw new Error("Failed to summarize video");
      }

      const data = await response.json();
      setSummary(data.summaryText);
    } catch (error) {
      console.error("Error summarizing video:", error);
      setSummary("Sorry, I encountered an error while summarizing. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Video Summarizer</h1>
          <p className="text-muted-foreground">
            Get AI-powered summaries of video content for faster learning
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Film className="h-5 w-5 text-primary" />
                <Label>Video Description or Transcript</Label>
              </div>
              <Textarea
                placeholder="Paste the video transcript, description, or key points here..."
                value={videoDescription}
                onChange={(e) => setVideoDescription(e.target.value)}
                className="min-h-[400px] resize-none"
                data-testid="input-video-description"
              />
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>{videoDescription.length} characters</span>
                <span>{videoDescription.split(/\s+/).filter(Boolean).length} words</span>
              </div>
              <Button
                className="w-full"
                onClick={handleSummarize}
                disabled={!videoDescription.trim() || isLoading}
                data-testid="button-summarize-video"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                {isLoading ? "Summarizing..." : "Generate Summary"}
              </Button>
            </div>
          </Card>

          <Card className="p-6 bg-muted/30">
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <Label>Summary</Label>
              </div>
              {summary ? (
                <div className="min-h-[400px]">
                  <p className="text-sm leading-relaxed" data-testid="text-video-summary">
                    {summary}
                  </p>
                </div>
              ) : (
                <div className="min-h-[400px] flex items-center justify-center">
                  <div className="text-center text-muted-foreground">
                    <Film className="h-12 w-12 mx-auto mb-4 opacity-50" />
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
