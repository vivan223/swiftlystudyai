import { Card } from "@/components/ui/card";
import { MessageSquare, Zap, BookMarked, FileText, Brain, Clock } from "lucide-react";

const features = [
  {
    icon: MessageSquare,
    title: "AI Study Assistant",
    description: "Get instant answers to your questions and detailed explanations on any topic. Your personal tutor available 24/7.",
  },
  {
    icon: Zap,
    title: "Smart Quiz Generation",
    description: "Automatically generate quizzes from any subject or topic. Test your knowledge with AI-powered questions.",
  },
  {
    icon: BookMarked,
    title: "Intelligent Flashcards",
    description: "Create flashcards effortlessly. AI helps generate content and optimize your review schedule.",
  },
  {
    icon: FileText,
    title: "Text Summarization",
    description: "Transform lengthy study materials into concise summaries. Save time and focus on what matters.",
  },
  {
    icon: Brain,
    title: "Adaptive Learning",
    description: "AI adapts to your learning style and pace, providing personalized recommendations and insights.",
  },
  {
    icon: Clock,
    title: "Study Timer & Tracker",
    description: "Stay focused with Pomodoro technique. Track study sessions and build consistent learning habits.",
  },
];

export function Features() {
  return (
    <section id="features" className="py-20 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-semibold mb-4">
            Everything You Need to Succeed
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Powerful AI-driven tools designed to make your study sessions more productive and effective.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card
                key={index}
                className="p-6 hover-elevate active-elevate-2 transition-all cursor-pointer"
                data-testid={`card-feature-${index}`}
              >
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </section>
  );
}
