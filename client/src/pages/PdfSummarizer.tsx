import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { FileText, Sparkles, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function PdfSummarizer() {
  const [file, setFile] = useState<File | null>(null);
  const [summary, setSummary] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState("");
  const { toast } = useToast();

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
      setSummary("");
    }
  };

  const handleSummarize = async () => {
    if (!file) return;

    setIsLoading(true);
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
      setSummary(data.summaryText);
      toast({
        title: "Success",
        description: "PDF summarized successfully",
      });
    } catch (error) {
      console.error("Error summarizing PDF:", error);
      setSummary("Sorry, I encountered an error while summarizing. Please try again.");
      toast({
        title: "Error",
        description: "Failed to summarize PDF",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">PDF Summarizer</h1>
          <p className="text-muted-foreground">
            Upload a PDF and get an AI-powered summary for studying
          </p>
        </div>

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
                onClick={handleSummarize}
                disabled={!file || isLoading}
                data-testid="button-summarize-pdf"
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
                <div className="min-h-[400px] overflow-y-auto">
                  <p className="text-sm leading-relaxed" data-testid="text-pdf-summary">
                    {summary}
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
      </div>
    </div>
  );
}
