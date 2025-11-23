import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Sparkles, TrendingUp } from "lucide-react";
import heroImage from "@assets/generated_images/hero_section_study_illustration.png";

export function Hero() {
  return (
    <section className="relative min-h-[600px] md:min-h-[700px] flex items-center overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-accent/10" />
      
      <div className="max-w-7xl mx-auto px-6 py-20 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">AI-Powered Learning</span>
            </div>
            
            <h1 className="text-5xl md:text-6xl font-bold leading-tight">
              Study Smarter with{" "}
              <span className="text-primary">AI Assistance</span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl">
              Elevate your learning with personalized AI study tools. Generate custom quizzes, 
              create smart flashcards, get instant explanations, and track your progress—all in one place.
            </p>
            
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/dashboard">
                <Button size="lg" className="text-base" data-testid="button-start-learning">
                  Start Learning Free
                </Button>
              </Link>
              <Button 
                size="lg" 
                variant="outline" 
                className="text-base" 
                data-testid="button-see-demo"
                onClick={() => {
                  const element = document.getElementById("how-it-works");
                  element?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                See How It Works
              </Button>
            </div>
            
            <div className="flex items-center gap-8 pt-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-2xl font-bold" data-testid="text-tools">5</p>
                  <p className="text-sm text-muted-foreground">AI Study Tools</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-2xl font-bold" data-testid="text-formats">Multiple</p>
                  <p className="text-sm text-muted-foreground">Content Formats</p>
                </div>
              </div>
            </div>
          </div>
          
          <div className="relative">
            <img
              src={heroImage}
              alt="AI-powered study assistant interface"
              className="w-full h-auto rounded-lg"
              data-testid="img-hero"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
