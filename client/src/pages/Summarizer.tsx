import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Sparkles, Upload, Video, Keyboard } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Summarizer() {
  const [inputText, setInputText] = useState("");
  const [textSummary, setTextSummary] = useState("");
  const [isTextLoading, setIsTextLoading] = useState(false);

  const [file, setFile] = useState<File | null>(null);
  const [pdfSummary, setPdfSummary] = useState("");
  const [isPdfLoading, setIsPdfLoading] = useState(false);
  const [fileName, setFileName] = useState("");
  
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [youtubeSummary, setYoutubeSummary] = useState("");
  const [isYoutubeLoading, setIsYoutubeLoading] = useState(false);

  const { toast } = useToast();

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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
      setFile(selectedFile);
      setFileName(selectedFile.name);
      setPdfSummary("");
    }
  };

  const handlePdfSummarize = async () => {
    if (!file) return;

    setIsPdfLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/pdf-summarize", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to summarize PDF");
      }

      const data = await response.json();
      setPdfSummary(data.summaryText);
      toast({
        title: "Success",
        description: "PDF summarized successfully",
      });
    } catch (error) {
      console.error("Error summarizing PDF:", error);
      setPdfSummary("Sorry, I encountered an error while summarizing. Please try again.");
      toast({
        title: "Error",
        description: "Failed to summarize PDF",
        variant: "destructive",
      });
    } finally {
      setIsPdfLoading(false);
    }
  };

  const handleYoutubeSummarize = async () => {
    if (!youtubeUrl.trim()) return;

    setIsYoutubeLoading(true);
    try {
      const response = await fetch("/api/summarize-youtube", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoUrl: youtubeUrl }),
      });

      if (!response.ok) {
        throw new Error("Failed to summarize YouTube video");
      }

      const data = await response.json();
      setYoutubeSummary(data.summaryText);
      toast({
        title: "Success",
        description: "YouTube video summarized successfully",
      });
    } catch (error) {
      console.error("Error summarizing YouTube:", error);
      setYoutubeSummary("Sorry, I encountered an error while summarizing. Make sure the link is valid and has captions.");
      toast({
        title: "Error",
        description: "Failed to summarize YouTube video",
        variant: "destructive",
      });
    } finally {
      setIsYoutubeLoading(false);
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

        <Tabs defaultValue="text" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="text" data-testid="tab-text-summarizer">
              <Keyboard className="h-4 w-4 mr-2" />
              Text
            </TabsTrigger>
            <TabsTrigger value="pdf" data-testid="tab-pdf-summarizer">
              <FileText className="h-4 w-4 mr-2" />
              PDF
            </TabsTrigger>
            <TabsTrigger value="youtube" data-testid="tab-youtube-summarizer">
              <Video className="h-4 w-4 mr-2" />
              YouTube
            </TabsTrigger>
          </TabsList>

          <TabsContent value="text" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText className="h-5 w-5 text-primary" />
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
                        <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p className="text-sm">Your summary will appear here</p>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="pdf" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Upload className="h-5 w-5 text-primary" />
                    <Label>Upload PDF</Label>
                  </div>

                  <div className="border-2 border-dashed border-muted rounded-lg p-8">
                    <div className="text-center">
                      <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                      <label className="cursor-pointer">
                        <span className="text-primary hover:text-primary/80 font-medium">
                          Click to upload
                        </span>
                        <input
                          type="file"
                          accept=".pdf"
                          onChange={handleFileChange}
                          className="hidden"
                          data-testid="input-pdf-file"
                        />
                      </label>
                      <p className="text-sm text-muted-foreground mt-2">or drag and drop</p>
                      <p className="text-xs text-muted-foreground mt-1">PDF files only</p>
                    </div>
                  </div>

                  {fileName && (
                    <div className="p-3 bg-primary/10 rounded-lg">
                      <p className="text-sm font-medium text-foreground">
                        Selected: {fileName}
                      </p>
                    </div>
                  )}

                  <Button
                    className="w-full"
                    onClick={handlePdfSummarize}
                    disabled={!file || isPdfLoading}
                    data-testid="button-summarize-pdf"
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    {isPdfLoading ? "Summarizing..." : "Generate Summary"}
                  </Button>
                </div>
              </Card>

              <Card className="p-6 bg-muted/30">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    <Label>Summary</Label>
                  </div>
                  {pdfSummary ? (
                    <div className="min-h-[400px] overflow-y-auto">
                      <p className="text-sm leading-relaxed" data-testid="text-pdf-summary">
                        {pdfSummary}
                      </p>
                    </div>
                  ) : (
                    <div className="min-h-[400px] flex items-center justify-center">
                      <div className="text-center text-muted-foreground">
                        <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                        <p className="text-sm">Your summary will appear here</p>
                      </div>
                    </div>
                  )}
                </div>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="youtube" className="mt-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">YouTube Video</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Paste a YouTube link to summarize the video content
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="youtube-url">Video URL</Label>
                    <Input
                      id="youtube-url"
                      placeholder="e.g., https://www.youtube.com/watch?v=..."
                      value={youtubeUrl}
                      onChange={(e) => setYoutubeUrl(e.target.value)}
                      data-testid="input-youtube-url"
                    />
                  </div>

                  <Button
                    onClick={handleYoutubeSummarize}
                    disabled={!youtubeUrl.trim() || isYoutubeLoading}
                    className="w-full"
                    data-testid="button-summarize-youtube"
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    {isYoutubeLoading ? "Summarizing..." : "Summarize YouTube"}
                  </Button>
                </div>
              </Card>

              {youtubeSummary && (
                <Card className="p-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Summary</h3>
                    <p className="text-muted-foreground whitespace-pre-wrap text-sm leading-relaxed" data-testid="youtube-summary">
                      {youtubeSummary}
                    </p>
                  </div>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
