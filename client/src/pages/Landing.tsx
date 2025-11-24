import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BookOpen, MessageSquare, HelpCircle, FileText, ArrowRight } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b">
        <div className="max-w-6xl mx-auto px-6 py-6 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl">SwiftlyStudy AI</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Sign in with Google or email</span>
            <Button
              onClick={() => (window.location.href = "/api/login")}
              data-testid="button-login"
              size="lg"
            >
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl font-bold mb-4" data-testid="text-hero-title">
          Transform Your Learning with AI
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          SwiftlyStudy AI is your personal study companion, powered by artificial intelligence. Generate quizzes, flashcards, and summaries in seconds.
        </p>
        <div className="flex flex-col items-center gap-3">
          <Button
            size="lg"
            onClick={() => (window.location.href = "/api/login")}
            data-testid="button-get-started"
            className="px-8"
          >
            Get Started with Google <ArrowRight className="ml-2 w-4 h-4" />
          </Button>
          <p className="text-sm text-muted-foreground">Also supports email login</p>
        </div>
      </section>

      {/* Features Preview */}
      <section className="max-w-6xl mx-auto px-6 py-12">
        <h2 className="text-3xl font-bold text-center mb-12">Powerful Study Tools</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: MessageSquare,
              title: "AI Chat",
              description: "Interactive study sessions with your AI assistant",
            },
            {
              icon: HelpCircle,
              title: "Quiz Generator",
              description: "Create custom quizzes from any topic or text",
            },
            {
              icon: BookOpen,
              title: "Flashcards",
              description: "Generate flashcards with animated interactions",
            },
            {
              icon: FileText,
              title: "Summarizer",
              description: "Condense complex texts into key insights",
            },
          ].map((feature, i) => (
            <Card key={i} className="p-6 text-center hover-elevate">
              <feature.icon className="w-8 h-8 mx-auto mb-4 text-primary" />
              <h3 className="font-semibold mb-2">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <Card className="p-12 bg-primary/5">
          <h2 className="text-3xl font-bold mb-4">Ready to Study Smarter?</h2>
          <p className="text-lg text-muted-foreground mb-8">
            Join thousands of students using SwiftlyStudy AI to accelerate their learning.
          </p>
          <Button
            size="lg"
            onClick={() => (window.location.href = "/api/login")}
            data-testid="button-cta-signin"
            className="px-8"
          >
            Sign In with Google
          </Button>
          <p className="text-sm text-muted-foreground mt-2">Email login also available</p>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t mt-20 py-8">
        <div className="max-w-6xl mx-auto px-6 text-center text-muted-foreground">
          <p>
            SwiftlyStudy AI • Intelligent Learning for Everyone
          </p>
        </div>
      </footer>
    </div>
  );
}
