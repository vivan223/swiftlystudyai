import { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Keyboard, X, FileUp } from "lucide-react";

const CONTEXT_SUGGESTIONS = [
  "Use simpler terms",
  "Explain in bullet points",
  "Focus on key concepts",
  "Make it study-friendly",
  "Include examples",
];

const formatTextWithBold = (text: string) => {
  const parts = text.split(/(\*\*.*?\*\*)/);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
};

const SummaryDisplay = ({ text }: { text: string }) => {
  const lines = text.split("\n");
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    // Skip empty lines
    if (!trimmed) {
      i++;
      continue;
    }

    // Check for headings (# ## ###)
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const content = headingMatch[2];
      const HeadingTag = `h${Math.min(level + 1, 6)}` as keyof JSX.IntrinsicElements;
      
      elements.push(
        <HeadingTag key={`heading-${i}`} className={`font-semibold my-3 ${
          level === 1 ? 'text-lg' : level === 2 ? 'text-base' : 'text-sm'
        }`}>
          {formatTextWithBold(content)}
        </HeadingTag>
      );
      i++;
      continue;
    }

    // Check for unordered list
    if (/^[\s]*[-•*]\s+/.test(line)) {
      const listItems = [];
      const startIndex = i;
      while (i < lines.length) {
        const currentLine = lines[i];
        const match = currentLine.match(/^[\s]*[-•*]\s+(.*)/);
        if (match) {
          listItems.push(match[1]);
          i++;
        } else {
          break;
        }
      }
      elements.push(
        <ul key={`list-${startIndex}`} className="list-disc list-inside space-y-1 my-2">
          {listItems.map((item, idx) => (
            <li key={idx} className="text-sm leading-relaxed">
              {formatTextWithBold(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Check for ordered list
    if (/^[\s]*\d+\.\s+/.test(line)) {
      const listItems = [];
      const startIndex = i;
      while (i < lines.length) {
        const currentLine = lines[i];
        const match = currentLine.match(/^[\s]*\d+\.\s+(.*)/);
        if (match) {
          listItems.push(match[1]);
          i++;
        } else {
          break;
        }
      }
      elements.push(
        <ol key={`list-${startIndex}`} className="list-decimal list-inside space-y-1 my-2">
          {listItems.map((item, idx) => (
            <li key={idx} className="text-sm leading-relaxed">
              {formatTextWithBold(item)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Regular paragraph
    const paragraphLines = [];
    const startIndex = i;
    while (i < lines.length) {
      const currentLine = lines[i].trim();
      if (!currentLine) {
        i++;
        break;
      }
      if (/^[\s]*[-•*\d.]\s+/.test(lines[i])) {
        break;
      }
      paragraphLines.push(currentLine);
      i++;
    }

    if (paragraphLines.length > 0) {
      elements.push(
        <p key={`para-${startIndex}`} className="text-sm leading-relaxed my-2">
          {formatTextWithBold(paragraphLines.join(" "))}
        </p>
      );
    }
  }

  return elements.length > 0 ? (
    <div className="space-y-2">{elements}</div>
  ) : (
    <p className="text-sm leading-relaxed">{text}</p>
  );
};

export default function Summarizer() {
  const [inputText, setInputText] = useState("");
  const [contextRequests, setContextRequests] = useState<string[]>([]);
  const [customContext, setCustomContext] = useState("");
  const [textSummary, setTextSummary] = useState("");
  const [isTextLoading, setIsTextLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isPdfLoading, setIsPdfLoading] = useState(false);

  const handleAddContext = (suggestion: string) => {
    if (!contextRequests.includes(suggestion)) {
      setContextRequests([...contextRequests, suggestion]);
    }
  };

  const handleRemoveContext = (index: number) => {
    setContextRequests(contextRequests.filter((_, i) => i !== index));
  };

  const handleTextSummarize = async () => {
    if (!inputText.trim()) return;

    setIsTextLoading(true);
    try {
      const allContext = [...contextRequests, customContext].filter(c => c.trim()).join(". ");
      
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          text: inputText,
          context: allContext || undefined,
        }),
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

  const handlePdfUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.type !== "application/pdf") {
      setTextSummary("Please select a valid PDF file.");
      return;
    }

    setSelectedFile(file);
    setIsPdfLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      
      const allContext = [...contextRequests, customContext].filter(c => c.trim()).join(". ");
      if (allContext) {
        formData.append("context", allContext);
      }

      const response = await fetch("/api/summarize/pdf", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to process PDF");
      }

      const data = await response.json();
      setTextSummary(data.summaryText);
    } catch (error) {
      console.error("Error processing PDF:", error);
      setTextSummary("Sorry, I encountered an error while processing the PDF. Please try again.");
    } finally {
      setIsPdfLoading(false);
      setSelectedFile(null);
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
          <div className="space-y-6">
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
                  className="min-h-[300px] resize-none"
                  data-testid="input-text"
                />
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>{inputText.length} characters</span>
                  <span>{inputText.split(/\s+/).filter(Boolean).length} words</span>
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="space-y-4">
                <Label className="text-base font-semibold">Special Requests (Optional)</Label>
                <p className="text-sm text-muted-foreground">Add instructions to customize your summary</p>
                
                <div className="space-y-3">
                  <div>
                    <p className="text-sm font-medium mb-2">Quick Options</p>
                    <div className="flex flex-wrap gap-2">
                      {CONTEXT_SUGGESTIONS.map((suggestion) => (
                        <Button
                          key={suggestion}
                          variant="outline"
                          size="sm"
                          onClick={() => handleAddContext(suggestion)}
                          disabled={contextRequests.includes(suggestion)}
                          data-testid={`button-context-${suggestion.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          + {suggestion}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {contextRequests.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2">Selected Requests</p>
                      <div className="flex flex-wrap gap-2">
                        {contextRequests.map((request, index) => (
                          <Badge
                            key={index}
                            variant="secondary"
                            className="gap-1 pl-3 pr-1 py-1"
                            data-testid={`badge-context-${index}`}
                          >
                            {request}
                            <button
                              onClick={() => handleRemoveContext(index)}
                              className="ml-1 hover:text-destructive"
                              data-testid={`button-remove-context-${index}`}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <Label htmlFor="custom-context" className="text-sm">
                      Custom Instructions
                    </Label>
                    <Textarea
                      id="custom-context"
                      placeholder="Add any other specific instructions or preferences..."
                      value={customContext}
                      onChange={(e) => setCustomContext(e.target.value)}
                      className="min-h-[100px] resize-none mt-2"
                      data-testid="input-custom-context"
                    />
                  </div>
                </div>
              </div>
            </Card>

            <div className="space-y-3">
              <Button
                className="w-full"
                onClick={handleTextSummarize}
                disabled={!inputText.trim() || isTextLoading || isPdfLoading}
                data-testid="button-summarize-text"
                size="lg"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                {isTextLoading ? "Summarizing..." : "Generate Summary"}
              </Button>

              <div className="relative">
                <Button
                  className="w-full"
                  variant="outline"
                  disabled={isPdfLoading || isTextLoading}
                  onClick={() => document.getElementById("pdf-input")?.click()}
                  data-testid="button-upload-pdf"
                  size="lg"
                >
                  <FileUp className="h-4 w-4 mr-2" />
                  {isPdfLoading ? "Processing PDF..." : selectedFile ? selectedFile.name : "Upload & Summarize PDF"}
                </Button>
                <input
                  id="pdf-input"
                  type="file"
                  accept=".pdf"
                  onChange={handlePdfUpload}
                  className="hidden"
                  data-testid="input-pdf-file"
                />
              </div>
            </div>
          </div>

          <Card className="p-6 bg-muted/30 h-fit">
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <Label>Summary</Label>
              </div>
              {textSummary ? (
                <div className="min-h-[400px]" data-testid="text-summary">
                  <SummaryDisplay text={textSummary} />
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
