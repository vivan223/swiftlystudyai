import { useState, useEffect } from "react";
import { Navbar } from "@/components/Navbar";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { MessageSquare, Zap, BookMarked, FileText, Clock, TrendingUp, Award, Flame, Edit2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    quizzesCompleted: 0,
    flashcardsReviewed: 0,
    summariesCreated: 0,
    streak: 0,
    recentActivities: [] as Array<{ activityType: string; createdAt: string }>,
    studyGoal: 0,
    quizAccuracy: 0,
    userGoal: null as { id: string; daysPerWeek: number } | null,
  });
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [goalInput, setGoalInput] = useState(5);
  const [isSavingGoal, setIsSavingGoal] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetch("/api/stats")
      .then(res => res.json())
      .then(data => {
        setStats(data);
        if (data.userGoal) {
          setGoalInput(data.userGoal.daysPerWeek);
        }
      })
      .catch(err => console.error("Error fetching stats:", err));
  }, []);

  const handleSaveGoal = async () => {
    setIsSavingGoal(true);
    try {
      const response = await fetch("/api/user/goal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ daysPerWeek: goalInput }),
      });

      if (!response.ok) {
        throw new Error("Failed to save goal");
      }

      const data = await response.json();
      setStats(prev => ({ ...prev, userGoal: data }));
      setGoalModalOpen(false);
      toast({
        title: "Goal saved",
        description: `Your study goal is now ${goalInput} days per week`,
      });
    } catch (error) {
      console.error("Error saving goal:", error);
      toast({
        title: "Error",
        description: "Failed to save your study goal",
        variant: "destructive",
      });
    } finally {
      setIsSavingGoal(false);
    }
  };

  const displayStats = [
    { label: "Study Time", value: "0h", icon: Clock, color: "text-blue-500" },
    { label: "Quizzes Completed", value: stats.quizzesCompleted.toString(), icon: Zap, color: "text-purple-500" },
    { label: "Flashcards Reviewed", value: stats.flashcardsReviewed.toString(), icon: BookMarked, color: "text-green-500" },
    { label: "Summaries Created", value: stats.summariesCreated.toString(), icon: FileText, color: "text-orange-500" },
  ];

  const getActivityLabel = (type: string) => {
    const labels: Record<string, string> = {
      quiz_created: "Created a new quiz",
      quiz_completed: "Completed a quiz",
      flashcard_created: "Created flashcards",
      text_summary_created: "Summarized text",
    };
    return labels[type] || "Study activity";
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "quiz_created":
      case "quiz_completed":
        return Zap;
      case "flashcard_created":
        return BookMarked;
      case "text_summary_created":
        return FileText;
      default:
        return MessageSquare;
    }
  };

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (hours < 1) return "Just now";
    if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
    if (days === 1) return "Yesterday";
    if (days < 7) return `${days} days ago`;
    return date.toLocaleDateString();
  };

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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">Welcome back, {user?.username || "Scholar"}!</h1>
          <p className="text-muted-foreground">Ready to continue your learning journey?</p>
        </div>

        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Quick Access</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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

        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">Stats</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold">Your Progress</h3>
                    <p className="text-sm text-muted-foreground">This week's performance</p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setGoalModalOpen(true)}
                  data-testid="button-edit-goal"
                  title="Edit your study goal"
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex-1">
                      <span className="text-sm">Study Goal</span>
                      {stats.userGoal && (
                        <p className="text-xs text-muted-foreground">Target: {stats.userGoal.daysPerWeek} days/week</p>
                      )}
                    </div>
                    <span className="text-sm font-medium" data-testid="text-study-goal">{stats.studyGoal}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: `${stats.studyGoal}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm">Quiz Accuracy</span>
                    <span className="text-sm font-medium" data-testid="text-quiz-accuracy">{stats.quizAccuracy}%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full" style={{ width: `${stats.quizAccuracy}%` }} />
                  </div>
                </div>
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
              <div className="space-y-4">
                {stats.recentActivities.length > 0 ? (
                  stats.recentActivities.map((activity, index) => {
                    const Icon = getActivityIcon(activity.activityType);
                    return (
                      <div key={index} className="flex items-start gap-3" data-testid={`activity-${index}`}>
                        <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{getActivityLabel(activity.activityType)}</p>
                          <p className="text-xs text-muted-foreground">{formatTime(activity.createdAt)}</p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm text-muted-foreground">No recent activity. Start studying to see your progress!</p>
                )}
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

        <Dialog open={goalModalOpen} onOpenChange={setGoalModalOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Set Your Study Goal</DialogTitle>
              <DialogDescription>
                How many days per week do you want to study?
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Days per week: {goalInput}</label>
                <input
                  type="range"
                  min="1"
                  max="7"
                  value={goalInput}
                  onChange={(e) => setGoalInput(parseInt(e.target.value))}
                  data-testid="input-goal-slider"
                  className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>1 day</span>
                  <span>7 days</span>
                </div>
              </div>
            </div>
            <div className="flex gap-2 justify-end">
              <Button
                variant="outline"
                onClick={() => setGoalModalOpen(false)}
                data-testid="button-cancel-goal"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveGoal}
                disabled={isSavingGoal}
                data-testid="button-save-goal"
              >
                {isSavingGoal ? "Saving..." : "Save Goal"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
