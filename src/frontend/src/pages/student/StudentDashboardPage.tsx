import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  ChevronRight,
  Info,
  Lightbulb,
  Video,
  Zap,
} from "lucide-react";
import { useProfile } from "../../hooks/use-profile";
import { useAppStore } from "../../store/app-store";

const SAMPLE_SUBJECTS = [
  {
    subject: "Computer Science",
    topic: "Algorithms & Data Structures",
    abbr: "CS",
  },
  { subject: "Mathematics", topic: "Calculus", abbr: "MA" },
  { subject: "Physics", topic: "Quantum Mechanics", abbr: "PH" },
  { subject: "Chemistry", topic: "Organic Reactions", abbr: "CH" },
];

export function StudentDashboardPage() {
  const { profile } = useProfile();
  const navigate = useNavigate();
  const { setMode, setSubject, setTopic } = useAppStore();

  const handleSyllabusMode = () => {
    setMode("syllabus");
    navigate({ to: "/student/chat" });
  };

  const handleYouTubeMode = () => {
    setMode("youtube");
    navigate({ to: "/student/youtube" });
  };

  const handleQuickStart = (subject: string, topic: string) => {
    setMode("syllabus");
    setSubject(subject);
    setTopic(topic);
    navigate({ to: "/student/chat" });
  };

  return (
    <div
      className="min-h-full bg-background"
      data-ocid="student_dashboard.page"
    >
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-5">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-2 mb-1">
            <Zap size={16} className="text-primary" />
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              AI Tutor
            </span>
          </div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Welcome back{profile?.displayName ? `, ${profile.displayName}` : ""}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Choose a learning mode to get AI-powered explanations from your
            syllabus.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-8">
        {/* Mode selection */}
        <section data-ocid="student_dashboard.mode_section">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Select Learning Mode
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Syllabus Mode */}
            <button
              type="button"
              onClick={handleSyllabusMode}
              data-ocid="student_dashboard.syllabus_mode_card"
              className="flex items-start gap-4 p-6 rounded-xl border-2 border-primary/20 bg-card hover:border-primary/50 hover:shadow-elevated transition-smooth cursor-pointer group text-left w-full"
            >
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-smooth">
                <BookOpen size={22} className="text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-foreground">
                    Syllabus Mode
                  </span>
                  <Badge
                    variant="outline"
                    className="text-[10px] border-primary/30 text-primary bg-primary/5"
                  >
                    RAG
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Ask questions answered strictly from your teacher's uploaded
                  materials and syllabus content.
                </p>
                <div className="flex items-center gap-1 mt-3 text-sm font-medium text-primary">
                  <span>Start learning</span>
                  <ChevronRight
                    size={14}
                    className="group-hover:translate-x-1 transition-smooth"
                  />
                </div>
              </div>
            </button>

            {/* YouTube Mode */}
            <button
              type="button"
              onClick={handleYouTubeMode}
              data-ocid="student_dashboard.youtube_mode_card"
              className="flex items-start gap-4 p-6 rounded-xl border-2 border-accent/20 bg-card hover:border-accent/50 hover:shadow-elevated transition-smooth cursor-pointer group text-left w-full"
            >
              <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center flex-shrink-0 group-hover:bg-accent/20 transition-smooth">
                <Video size={22} className="text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-foreground">
                    YouTube Mode
                  </span>
                  <Badge
                    variant="outline"
                    className="text-[10px] border-accent/30 text-accent bg-accent/5"
                  >
                    Transcript
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Paste any YouTube link. Get a summary, key points, and ask
                  questions from the video transcript only.
                </p>
                <div className="flex items-center gap-1 mt-3 text-sm font-medium text-accent">
                  <span>Load a video</span>
                  <ChevronRight
                    size={14}
                    className="group-hover:translate-x-1 transition-smooth"
                  />
                </div>
              </div>
            </button>
          </div>
        </section>

        {/* Quick start */}
        <section data-ocid="student_dashboard.quickstart_section">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Quick Start — Recent Subjects
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SAMPLE_SUBJECTS.map((item, i) => (
              <button
                key={item.subject}
                type="button"
                onClick={() => handleQuickStart(item.subject, item.topic)}
                className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border hover:border-primary/30 hover:shadow-subtle text-left transition-smooth group"
                data-ocid={`student_dashboard.subject.${i + 1}`}
              >
                <div className="px-2 py-1 rounded-md text-xs font-bold bg-primary/10 text-primary border border-primary/20">
                  {item.abbr}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {item.subject}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {item.topic}
                  </p>
                </div>
                <ChevronRight
                  size={14}
                  className="text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-smooth flex-shrink-0"
                />
              </button>
            ))}
          </div>
        </section>

        {/* Tip */}
        <section>
          <div
            className="flex items-start gap-3 p-4 rounded-xl bg-muted/40 border border-border"
            data-ocid="student_dashboard.tip_banner"
          >
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
              <Info size={14} className="text-primary" />
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                <Lightbulb size={13} className="text-primary" />
                How the AI works
              </p>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                MindMesh's AI never uses general internet knowledge. Every
                answer is sourced directly from your teacher's uploaded syllabus
                or the YouTube video transcript. If a topic isn't covered, the
                AI will tell you.
              </p>
            </div>
          </div>
        </section>

        {/* Footer CTA */}
        <div className="flex items-center justify-center pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate({ to: "/student/doubts" })}
            className="gap-2 text-muted-foreground hover:text-foreground"
            data-ocid="student_dashboard.forum_button"
          >
            Browse Anonymous Doubt Forum
            <ChevronRight size={14} />
          </Button>
        </div>
      </div>
    </div>
  );
}
