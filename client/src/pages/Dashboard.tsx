import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { MessageSquare, Zap, BookMarked, FileText, Clock, TrendingUp, Award, Flame } from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState({
    quizzesCompleted: 0,
    flashcardsReviewed: 0,
    summariesCreated: 0,
    streak: 0,
  });

  useEffect(() => {
    fetch("/api/stats")
      .then(res => res.json())
      .then(data => setStats(data))
      .catch(err => console.error("Error fetching stats:", err));
  }, []);

  const displayStats = [
    { label: "Study Time", value: "0h", icon: Clock, color: "text-blue-500" },
    { label: "Quizzes Completed", value: stats.quizzesCompleted.toString(), icon: Zap, color: "text-purple-500" },
    { label: "Flashcards Reviewed", value: stats.flashcardsReviewed.toString(), icon: BookMarked, color: "text-green-500" },
    { label: "Summaries Created", value: stats.summariesCreated.toString(), icon: FileText, color: "text-orange-500" },
  ];

  const tools = [
    {
      title: "AI Study Chat",
      description: "Get instant answers and explanations",
      icon: MessageSquare,
      href: "/chat",
      color: "bg-blue-500/10 text-blue-500",
    },
    {
      title: "Quiz Generator",
      description: "Create custom practice quizzes",
      icon: Zap,
      href: "/quiz",
      color: "bg-purple-500/10 text-purple-500",
    },
    {
      title: "Smart Flashcards",
      description: "Build and review flashcard decks",
      icon: BookMarked,
      href: "/flashcards",
      color: "bg-green-500/10 text-green-500",
    },
    {
      title: "Text Summarizer",
      description: "Condense study materials quickly",
      icon: FileText,
      href: "/summarizer",
      color: "bg-amber-500/10 text-amber-500",
    },
  ];

  const recentActivity = [
    { action: "Completed quiz on Biology", time: "2 hours ago", icon: Zap },
    { action: "Reviewed 20 flashcards", time: "5 hours ago", icon: BookMarked },
    { action: "Chatted about Physics concepts", time: "Yesterday", icon: MessageSquare },
    { action: "Summarized History chapter", time: "2 days ago", icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Welcome back!</h1>
          <p className="text-muted-foreground">Ready to continue your learning journey?</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {displayStats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="p-6" data-testid={`card-stat-${index}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">{stat.label}</span>
                  <Icon className={`h-5 w-5 ${stat.color}`} />
                </div>
                <p className="text-3xl font-bold" data-testid={`text-stat-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}>{stat.value}</p>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-2xl font-semibold mb-4">Quick Access</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {tools.map((tool, index) => {
                  const Icon = tool.icon;
                  return (
                    <Link key={index} href={tool.href}>
                      <Card className="p-6 hover-elevate active-elevate-2 transition-all cursor-pointer h-full" data-testid={`card-tool-${index}`}>
                        <div className={`w-12 h-12 rounded-lg ${tool.color} flex items-center justify-center mb-4`}>
                          <Icon className="h-6 w-6" />
                        </div>
                        <h3 className="text-lg font-semibold mb-2">{tool.title}</h3>
                        <p className="text-sm text-muted-foreground">{tool.description}</p>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </div>

            <Card className="p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold">Your Progress</h3>
                  <p className="text-sm text-muted-foreground">This week's performance</p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">Study Goal</span>
                    <span className="text-sm font-medium">83%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: "83%" }} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">Quiz Accuracy</span>
                    <span className="text-sm font-medium">91%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full" style={{ width: "91%" }} />
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {recentActivity.map((activity, index) => {
                  const Icon = activity.icon;
                  return (
                    <div key={index} className="flex items-start gap-3" data-testid={`activity-${index}`}>
                      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium">{activity.action}</p>
                        <p className="text-xs text-muted-foreground">{activity.time}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
              <div className="flex items-center gap-3 mb-4">
                <Flame className="h-8 w-8 text-orange-500" />
                <div>
                  <h3 className="font-semibold">Study Streak</h3>
                  <p className="text-sm text-muted-foreground" data-testid="text-streak-days">{stats.streak} {stats.streak === 1 ? 'Day' : 'Days'}</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                {stats.streak > 0 
                  ? "Keep up the momentum! You're building strong study habits." 
                  : "Start your first study session today to begin your streak!"}
              </p>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
