import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BookOpen, MessageSquare, HelpCircle, FileText, ArrowRight, Sparkles, Zap, Target, Brain } from "lucide-react";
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
    <div className="min-h-screen bg-background">
      {/* Background Gradient */}
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-primary/5 via-transparent to-transparent pointer-events-none" />
      
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b border-border/40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-lg">
              <BookOpen className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-bold text-xl bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">SwiftlyStudy AI</span>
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
      <section className="max-w-6xl mx-auto px-6 py-32">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent" data-testid="text-hero-title">
              Transform Your Learning with AI
            </h1>
            <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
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
          </div>
          
          {/* Hero Graphic */}
          <div className="relative h-96 hidden md:flex items-center justify-center">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-3xl" />
            <div className="relative w-full h-full flex items-center justify-center">
              <svg viewBox="0 0 200 200" className="w-64 h-64">
                {/* Books stack */}
                <rect x="40" y="120" width="120" height="20" fill="hsl(var(--primary))" rx="2" opacity="0.8" />
                <rect x="45" y="100" width="110" height="20" fill="hsl(var(--primary))" rx="2" opacity="0.6" />
                <rect x="50" y="80" width="100" height="20" fill="hsl(var(--primary))" rx="2" opacity="0.4" />
                {/* Brain/AI symbol */}
                <circle cx="100" cy="50" r="25" fill="none" stroke="hsl(var(--primary))" strokeWidth="2" opacity="0.7" />
                <circle cx="90" cy="40" r="4" fill="hsl(var(--primary))" />
                <circle cx="110" cy="40" r="4" fill="hsl(var(--primary))" />
                <circle cx="100" cy="55" r="4" fill="hsl(var(--primary))" />
                {/* Connecting lines */}
                <line x1="90" y1="44" x2="95" y2="75" stroke="hsl(var(--primary))" strokeWidth="1.5" opacity="0.5" />
                <line x1="110" y1="44" x2="105" y2="75" stroke="hsl(var(--primary))" strokeWidth="1.5" opacity="0.5" />
                <line x1="100" y1="59" x2="100" y2="78" stroke="hsl(var(--primary))" strokeWidth="1.5" opacity="0.5" />
                {/* Sparkles */}
                <circle cx="130" cy="30" r="2" fill="hsl(var(--primary))" opacity="0.8" />
                <circle cx="70" cy="25" r="2" fill="hsl(var(--primary))" opacity="0.8" />
                <circle cx="140" cy="70" r="1.5" fill="hsl(var(--primary))" opacity="0.6" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Why SwiftlyStudy Section */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-4xl font-bold text-center mb-16">Why Choose SwiftlyStudy AI?</h2>
        <div className="grid md:grid-cols-3 gap-8">
          <Card className="p-8 border border-primary/10 bg-gradient-to-br from-primary/5 to-transparent hover-elevate">
            <div className="text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">10x</div>
            <h3 className="font-bold text-lg mb-3">Faster Learning</h3>
            <p className="text-muted-foreground leading-relaxed">Generate comprehensive study materials in seconds instead of hours. Focus on understanding, not manual prep work.</p>
          </Card>
          <Card className="p-8 border border-primary/10 bg-gradient-to-br from-primary/5 to-transparent hover-elevate">
            <div className="text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">100%</div>
            <h3 className="font-bold text-lg mb-3">AI-Powered</h3>
            <p className="text-muted-foreground leading-relaxed">Advanced algorithms ensure high-quality, contextually relevant questions and summaries tailored to your topics.</p>
          </Card>
          <Card className="p-8 border border-primary/10 bg-gradient-to-br from-primary/5 to-transparent hover-elevate">
            <div className="text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">∞</div>
            <h3 className="font-bold text-lg mb-3">Always Available</h3>
            <p className="text-muted-foreground leading-relaxed">Study anytime, anywhere. Your personal AI tutor is ready 24/7 to answer questions and help you master any subject.</p>
          </Card>
        </div>
      </section>

      {/* Features Preview */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-4xl font-bold text-center mb-16">Powerful Study Tools</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              icon: MessageSquare,
              title: "AI Chat Assistant",
              description: "Have interactive conversations with your AI tutor. Get instant answers, explanations, and personalized study guidance across multiple chat sessions.",
              graphic: "chat",
            },
            {
              icon: HelpCircle,
              title: "Quiz Generator",
              description: "Create unlimited quizzes with multiple question types including multiple choice, true/false, short answer, and fill-in-the-blank. Perfect for exam prep.",
              graphic: "quiz",
            },
            {
              icon: BookOpen,
              title: "Flashcards",
              description: "Generate smart flashcards from any topic or text. Built-in spaced repetition helps you memorize faster and retain longer.",
              graphic: "flash",
            },
            {
              icon: FileText,
              title: "Text Summarizer",
              description: "Turn lengthy documents, articles, and textbook passages into concise, easy-to-understand summaries without losing key information.",
              graphic: "summary",
            },
          ].map((feature, i) => (
            <Card key={i} className="p-6 border border-border/50 bg-gradient-to-br from-card to-background hover-elevate group overflow-hidden">
              <div className="relative mb-4 h-32 bg-gradient-to-br from-primary/10 to-primary/5 rounded-lg flex items-center justify-center overflow-hidden">
                {/* Animated background shapes */}
                <div className="absolute inset-0 opacity-20 group-hover:opacity-30 transition-opacity">
                  <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle cx="20" cy="20" r="30" fill="none" stroke="currentColor" className="text-primary" opacity="0.3" />
                    <circle cx="80" cy="80" r="25" fill="none" stroke="currentColor" className="text-primary" opacity="0.2" />
                  </svg>
                </div>
                
                <div className="relative z-10">
                  {feature.graphic === "chat" && (
                    <MessageSquare className="w-12 h-12 text-primary" />
                  )}
                  {feature.graphic === "quiz" && (
                    <HelpCircle className="w-12 h-12 text-primary" />
                  )}
                  {feature.graphic === "flash" && (
                    <BookOpen className="w-12 h-12 text-primary" />
                  )}
                  {feature.graphic === "summary" && (
                    <FileText className="w-12 h-12 text-primary" />
                  )}
                </div>
              </div>
              <h3 className="font-bold mb-3 text-lg">{feature.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{feature.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-4xl font-bold text-center mb-16">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { num: "1", title: "Create an Account", desc: "Sign up with your email and start using SwiftlyStudy AI instantly. No credit card required.", icon: BookOpen },
            { num: "2", title: "Choose Your Tool", desc: "Select from AI Chat, Quiz Generator, Flashcards, or Summarizer based on what you need to study.", icon: Target },
            { num: "3", title: "Study & Improve", desc: "Use AI-generated materials to study smarter, track your progress, and ace your exams with confidence.", icon: Sparkles },
          ].map((step, i) => (
            <Card key={i} className="p-8 border border-border/50 bg-gradient-to-br from-card to-background hover-elevate relative">
              <div className="absolute -top-6 left-8">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-primary/70 text-primary-foreground flex items-center justify-center font-bold text-lg shadow-lg">
                  {step.num}
                </div>
              </div>
              
              <div className="mb-6 pt-4">
                <div className="w-16 h-16 mx-auto rounded-lg bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center">
                  <step.icon className="w-8 h-8 text-primary" />
                </div>
              </div>
              
              <h3 className="font-bold mb-3 text-lg text-center">{step.title}</h3>
              <p className="text-muted-foreground leading-relaxed text-center">{step.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-6xl mx-auto px-6 py-20 text-center">
        <Card className="p-12 border border-primary/20 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent relative overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-primary/5 to-transparent opacity-50" />
          
          {/* Decorative graphics */}
          <div className="absolute top-4 right-4 opacity-20">
            <Zap className="w-12 h-12 text-primary" />
          </div>
          <div className="absolute bottom-4 left-4 opacity-20">
            <Brain className="w-12 h-12 text-primary" />
          </div>
          
          <div className="relative z-10">
            <h2 className="text-4xl font-bold mb-4">Ready to Study Smarter?</h2>
            <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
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
          </div>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 mt-20 py-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-muted-foreground">
          <p className="text-sm">
            SwiftlyStudy AI • Intelligent Learning for Everyone
          </p>
        </div>
      </footer>
    </div>
  );
}
