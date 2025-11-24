import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BookOpen, MessageSquare, HelpCircle, FileText, ArrowRight } from "lucide-react";
import { useState } from "react";

export default function Landing() {
  const [showAuth, setShowAuth] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAuth = async () => {
    setError("");
    setLoading(true);
    try {
      const endpoint = isLogin ? "/api/login" : "/api/register";
      const body = isLogin 
        ? { email, password }
        : { email, username, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed");
        return;
      }

      window.location.href = "/";
    } catch (err) {
      setError("An error occurred");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (showAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-muted/20 flex items-center justify-center px-4">
        <Card className="w-full max-w-md p-8">
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="h-6 w-6 text-primary" />
              <span className="font-bold text-xl">SwiftlyStudy AI</span>
            </div>
            <h2 className="text-2xl font-bold">{isLogin ? "Sign In" : "Create Account"}</h2>
          </div>

          <div className="space-y-4 mb-6">
            {!isLogin && (
              <div>
                <label className="text-sm font-medium">Username</label>
                <Input
                  type="text"
                  placeholder="Choose a username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  data-testid="input-username"
                />
              </div>
            )}
            <div>
              <label className="text-sm font-medium">Email</label>
              <Input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                data-testid="input-email"
              />
            </div>
            <div>
              <label className="text-sm font-medium">Password</label>
              <Input
                type="password"
                placeholder={isLogin ? "Enter password" : "At least 6 characters"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                data-testid="input-password"
              />
            </div>
          </div>

          {error && <div className="text-sm text-destructive mb-4">{error}</div>}

          <Button
            className="w-full mb-4"
            onClick={handleAuth}
            disabled={loading}
            data-testid={isLogin ? "button-signin" : "button-signup"}
          >
            {loading ? "Loading..." : isLogin ? "Sign In" : "Create Account"}
          </Button>

          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-2">
              {isLogin ? "Don't have an account?" : "Already have an account?"}
            </p>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setIsLogin(!isLogin);
                setError("");
              }}
              data-testid="button-toggle-auth"
            >
              {isLogin ? "Sign Up" : "Sign In"}
            </Button>
          </div>

          <Button
            variant="outline"
            className="w-full mt-4"
            onClick={() => setShowAuth(false)}
            data-testid="button-back"
          >
            Back
          </Button>
        </Card>
      </div>
    );
  }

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
          <Button
            onClick={() => setShowAuth(true)}
            data-testid="button-login"
            size="lg"
          >
            Sign In
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <h1 className="text-5xl font-bold mb-4" data-testid="text-hero-title">
          Transform Your Learning with AI
        </h1>
        <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
          SwiftlyStudy AI is your personal study companion, powered by cutting-edge artificial intelligence. Study faster, retain more, and achieve better grades with AI-powered learning tools designed for students.
        </p>
        <Button
          size="lg"
          onClick={() => setShowAuth(true)}
          data-testid="button-get-started"
          className="px-8"
        >
          Get Started <ArrowRight className="ml-2 w-4 h-4" />
        </Button>
      </section>

      {/* Why SwiftlyStudy Section */}
      <section className="max-w-6xl mx-auto px-6 py-16 bg-muted/30 rounded-lg">
        <h2 className="text-3xl font-bold text-center mb-12">Why Choose SwiftlyStudy AI?</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div>
            <div className="text-4xl font-bold text-primary mb-3">10x</div>
            <h3 className="font-semibold mb-2">Faster Learning</h3>
            <p className="text-muted-foreground">Generate comprehensive study materials in seconds instead of hours. Focus on understanding, not manual prep work.</p>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary mb-3">100%</div>
            <h3 className="font-semibold mb-2">AI-Powered</h3>
            <p className="text-muted-foreground">Advanced algorithms ensure high-quality, contextually relevant questions and summaries tailored to your topics.</p>
          </div>
          <div>
            <div className="text-4xl font-bold text-primary mb-3">∞</div>
            <h3 className="font-semibold mb-2">Always Available</h3>
            <p className="text-muted-foreground">Study anytime, anywhere. Your personal AI tutor is ready 24/7 to answer questions and help you master any subject.</p>
          </div>
        </div>
      </section>

      {/* Features Preview */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Powerful Study Tools</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: MessageSquare,
              title: "AI Chat Assistant",
              description: "Have interactive conversations with your AI tutor. Get instant answers, explanations, and personalized study guidance across multiple chat sessions.",
            },
            {
              icon: HelpCircle,
              title: "Quiz Generator",
              description: "Create unlimited quizzes with multiple question types including multiple choice, true/false, short answer, and fill-in-the-blank. Perfect for exam prep.",
            },
            {
              icon: BookOpen,
              title: "Flashcards",
              description: "Generate smart flashcards from any topic or text. Built-in spaced repetition helps you memorize faster and retain longer.",
            },
            {
              icon: FileText,
              title: "Text Summarizer",
              description: "Turn lengthy documents, articles, and textbook passages into concise, easy-to-understand summaries without losing key information.",
            },
          ].map((feature, i) => (
            <Card key={i} className="p-6 hover-elevate">
              <feature.icon className="w-8 h-8 mb-4 text-primary" />
              <h3 className="font-semibold mb-3 text-lg">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="relative">
            <div className="bg-primary text-primary-foreground rounded-full w-12 h-12 flex items-center justify-center font-bold mb-4">1</div>
            <h3 className="font-semibold mb-3 text-lg">Create an Account</h3>
            <p className="text-muted-foreground">Sign up with your email and start using SwiftlyStudy AI instantly. No credit card required.</p>
          </div>
          <div className="relative">
            <div className="bg-primary text-primary-foreground rounded-full w-12 h-12 flex items-center justify-center font-bold mb-4">2</div>
            <h3 className="font-semibold mb-3 text-lg">Choose Your Tool</h3>
            <p className="text-muted-foreground">Select from AI Chat, Quiz Generator, Flashcards, or Summarizer based on what you need to study.</p>
          </div>
          <div className="relative">
            <div className="bg-primary text-primary-foreground rounded-full w-12 h-12 flex items-center justify-center font-bold mb-4">3</div>
            <h3 className="font-semibold mb-3 text-lg">Study & Improve</h3>
            <p className="text-muted-foreground">Use AI-generated materials to study smarter, track your progress, and ace your exams with confidence.</p>
          </div>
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
            onClick={() => setShowAuth(true)}
            data-testid="button-cta-signin"
            className="px-8"
          >
            Get Started Today
          </Button>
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
