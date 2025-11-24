import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/Navbar";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BookOpen, MessageSquare, HelpCircle, FileText, Zap } from "lucide-react";

export default function Home() {
  const { user } = useAuth();

  const tools = [
    {
      icon: MessageSquare,
      title: "AI Chat Assistant",
      description: "Multi-chat sessions for interactive learning",
      href: "/chat",
      color: "bg-purple-100 dark:bg-purple-900",
      iconColor: "text-purple-600 dark:text-purple-400",
    },
    {
      icon: HelpCircle,
      title: "Quiz Generator",
      description: "Create quizzes from topics or text",
      href: "/quiz",
      color: "bg-blue-100 dark:bg-blue-900",
      iconColor: "text-blue-600 dark:text-blue-400",
    },
    {
      icon: BookOpen,
      title: "Flashcard Creator",
      description: "Generate flashcards with 3D animations",
      href: "/flashcards",
      color: "bg-green-100 dark:bg-green-900",
      iconColor: "text-green-600 dark:text-green-400",
    },
    {
      icon: FileText,
      title: "Summarizer",
      description: "Summarize text with custom requests",
      href: "/summarizer",
      color: "bg-amber-100 dark:bg-amber-900",
      iconColor: "text-amber-600 dark:text-amber-400",
    },
    {
      icon: Zap,
      title: "Analytics Dashboard",
      description: "Track your study progress and streaks",
      href: "/dashboard",
      color: "bg-pink-100 dark:bg-pink-900",
      iconColor: "text-pink-600 dark:text-pink-400",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Welcome Section */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold mb-2" data-testid="text-welcome">
            Welcome back, {user?.firstName || "Scholar"}! 👋
          </h1>
          <p className="text-lg text-muted-foreground">
            Ready to enhance your learning journey?
          </p>
        </div>

        {/* Tools Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tools.map((tool) => (
            <Link key={tool.href} href={tool.href}>
              <Card
                className="h-full hover-elevate cursor-pointer transition-all p-6"
                data-testid={`card-tool-${tool.title.toLowerCase().replace(/\s+/g, "-")}`}
              >
                <div className="flex flex-col h-full">
                  <div className={`${tool.color} ${tool.iconColor} w-12 h-12 rounded-lg flex items-center justify-center mb-4`}>
                    <tool.icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">{tool.title}</h3>
                  <p className="text-sm text-muted-foreground flex-grow">
                    {tool.description}
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* Quick Stats */}
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          <Card className="p-6 bg-muted/30">
            <div className="text-sm text-muted-foreground mb-1">Study Streak</div>
            <div className="text-3xl font-bold text-primary">0 days</div>
          </Card>
          <Card className="p-6 bg-muted/30">
            <div className="text-sm text-muted-foreground mb-1">Quiz Accuracy</div>
            <div className="text-3xl font-bold text-primary">0%</div>
          </Card>
          <Card className="p-6 bg-muted/30">
            <div className="text-sm text-muted-foreground mb-1">Study Goal</div>
            <div className="text-3xl font-bold text-primary">0/7 days</div>
          </Card>
        </div>
      </div>
    </div>
  );
}
