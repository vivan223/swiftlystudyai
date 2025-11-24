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
          SwiftlyStudy AI is your personal study companion, powered by artificial intelligence. Generate quizzes, flashcards, and summaries in seconds.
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
