import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { MessageSquare, BookOpen, FileText, Sparkles, BarChart3, Film } from "lucide-react";

const tools = [
  {
    icon: MessageSquare,
    title: "AI Chat Assistant",
    description: "Chat with our intelligent AI to ask questions, get explanations, and discuss any topic.",
    href: "/chat",
    testId: "button-tool-chat",
  },
  {
    icon: BookOpen,
    title: "Quiz Generator",
    description: "Create interactive quizzes from any topic to test your knowledge and improve retention.",
    href: "/quiz",
    testId: "button-tool-quiz",
  },
  {
    icon: Sparkles,
    title: "Flashcard Creator",
    description: "Generate smart flashcards to reinforce learning through spaced repetition.",
    href: "/flashcards",
    testId: "button-tool-flashcards",
  },
  {
    icon: FileText,
    title: "Text Summarizer",
    description: "Summarize complex texts into concise, digestible summaries for faster learning.",
    href: "/summarizer",
    testId: "button-tool-summarizer",
  },
  {
    icon: Film,
    title: "Video Summarizer",
    description: "Convert video transcripts and descriptions into concise study summaries.",
    href: "/video-summarizer",
    testId: "button-tool-video-summarizer",
  },
  {
    icon: BarChart3,
    title: "Progress Dashboard",
    description: "Track your learning journey with detailed analytics and personalized insights.",
    href: "/dashboard",
    testId: "button-tool-dashboard",
  },
];

export default function Tools() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <section className="py-20 px-6">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                Powerful Study Tools
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                Master any subject with our comprehensive suite of AI-powered study tools designed to help you learn smarter.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {tools.map((tool, index) => {
                const Icon = tool.icon;
                return (
                  <Card
                    key={index}
                    className="p-6 flex flex-col hover-elevate"
                    data-testid={`card-tool-${index}`}
                  >
                    <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{tool.title}</h3>
                    <p className="text-muted-foreground mb-6 flex-1">
                      {tool.description}
                    </p>
                    <Link href={tool.href}>
                      <Button
                        variant="secondary"
                        className="w-full"
                        data-testid={tool.testId}
                      >
                        Get Started
                      </Button>
                    </Link>
                  </Card>
                );
              })}
            </div>

            <div className="bg-primary/5 border border-primary/20 rounded-lg p-8 text-center">
              <h2 className="text-2xl font-semibold mb-3">
                Ready to Transform Your Learning?
              </h2>
              <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
                Access all tools and start your personalized learning journey today.
              </p>
              <Link href="/dashboard">
                <Button size="lg">
                  Go to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
