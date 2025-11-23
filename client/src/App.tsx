import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import Landing from "@/pages/Landing";
import Dashboard from "@/pages/Dashboard";
import AIChat from "@/pages/AIChat";
import QuizAndFlashcards from "@/pages/QuizAndFlashcards";
import Summarizer from "@/pages/Summarizer";
import Tools from "@/pages/Tools";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/chat" component={AIChat} />
      <Route path="/quiz" component={QuizAndFlashcards} />
      <Route path="/flashcards" component={QuizAndFlashcards} />
      <Route path="/summarizer" component={Summarizer} />
      <Route path="/tools" component={Tools} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
