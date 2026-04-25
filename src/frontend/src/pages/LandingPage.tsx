import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import { BookOpen, Bot, MessageSquare, Sparkles, Youtube } from "lucide-react";
import { useEffect } from "react";
import { UserRole } from "../backend";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { useAuth } from "../hooks/use-auth";
import { useProfile } from "../hooks/use-profile";

const features = [
  {
    icon: <BookOpen size={20} />,
    title: "Syllabus Mode",
    description:
      "AI answers strictly from uploaded course materials — never from general knowledge.",
  },
  {
    icon: <Youtube size={20} />,
    title: "YouTube Mode",
    description:
      "Extract transcripts and ask questions directly from any educational video.",
  },
  {
    icon: <MessageSquare size={20} />,
    title: "Anonymous Doubt Forum",
    description:
      "Students post doubts anonymously. Teachers reply. Community upvotes the best questions.",
  },
  {
    icon: <Sparkles size={20} />,
    title: "RAG-Powered AI",
    description:
      "Retrieval-Augmented Generation ensures answers are always grounded in your content.",
  },
];

export function LandingPage() {
  const { isAuthenticated, isInitializing, login, isLoggingIn } = useAuth();
  const { profile, isLoading } = useProfile();
  const navigate = useNavigate();

  useEffect(() => {
    if (isInitializing || isLoading) return;
    if (isAuthenticated && profile === null) {
      navigate({ to: "/register" });
    } else if (isAuthenticated && profile) {
      if (profile.role === UserRole.teacher) {
        navigate({ to: "/teacher" });
      } else {
        navigate({ to: "/student" });
      }
    }
  }, [isAuthenticated, isInitializing, profile, isLoading, navigate]);

  if (isInitializing || (isAuthenticated && isLoading)) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <LoadingSpinner size="lg" label="Initializing..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="flex h-14 items-center justify-between border-b border-border bg-card px-6 shadow-subtle">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Bot size={16} className="text-primary-foreground" />
          </div>
          <span className="font-display font-bold text-lg text-foreground">
            MindMesh
          </span>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={login}
          disabled={isLoggingIn}
          data-ocid="landing.login_button"
        >
          {isLoggingIn && (
            <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
          )}
          Sign in with Internet Identity
        </Button>
      </header>

      {/* Hero */}
      <section className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center bg-background">
        <div className="max-w-2xl mx-auto space-y-6 animate-slide-in-up">
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm text-primary font-medium">
            <Sparkles size={14} />
            Syllabus-Constrained AI Learning
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-foreground leading-tight">
            AI Tutoring Strictly From{" "}
            <span className="text-primary">Your Curriculum</span>
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
            MindMesh uses Retrieval-Augmented Generation to answer student
            questions exclusively from teacher-uploaded materials and video
            transcripts — never from the open internet.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Button
              size="lg"
              onClick={login}
              disabled={isLoggingIn}
              data-ocid="landing.hero_login_button"
            >
              {isLoggingIn && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
              )}
              Get Started Free
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-muted/30 border-t border-border py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display text-2xl font-bold text-foreground text-center mb-10">
            Everything you need for constrained AI learning
          </h2>
          <div className="grid sm:grid-cols-2 gap-5">
            {features.map((f) => (
              <div
                key={f.title}
                className="flex gap-4 rounded-xl border border-border bg-card p-5 shadow-subtle animate-fade-in"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  {f.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-foreground text-sm mb-1">
                    {f.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {f.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-4 px-6">
        <p className="text-xs text-muted-foreground text-center">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
