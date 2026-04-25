import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useNavigate } from "@tanstack/react-router";
import { BookMarked, Bot, ChevronRight, GraduationCap } from "lucide-react";
import { useEffect, useState } from "react";
import { UserRole } from "../backend";
import { LoadingSpinner } from "../components/ui/LoadingSpinner";
import { toast } from "../components/ui/Toast";
import { useAuth } from "../hooks/use-auth";
import { useProfile } from "../hooks/use-profile";

export function RegisterPage() {
  const { isAuthenticated, isInitializing } = useAuth();
  const { profile, isLoading, register, isRegistering } = useProfile();
  const navigate = useNavigate();

  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (isInitializing || isLoading) return;
    if (!isAuthenticated) {
      navigate({ to: "/" });
    }
    if (profile) {
      if (profile.role === UserRole.teacher) navigate({ to: "/teacher" });
      else navigate({ to: "/student" });
    }
  }, [isAuthenticated, isInitializing, profile, isLoading, navigate]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedRole) {
      setError("Please select your role.");
      return;
    }
    if (!displayName.trim()) {
      setError("Please enter your display name.");
      return;
    }
    setError("");
    try {
      await register({ role: selectedRole, displayName: displayName.trim() });
      toast.success("Welcome to MindMesh!", {
        description: "Your account is ready.",
      });
    } catch {
      toast.error("Registration failed. Please try again.");
    }
  }

  if (isInitializing || isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <LoadingSpinner size="lg" label="Loading..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-md animate-slide-in-up">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3 mb-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary shadow-elevated">
            <Bot size={24} className="text-primary-foreground" />
          </div>
          <div className="text-center">
            <h1 className="font-display text-2xl font-bold text-foreground">
              Welcome to MindMesh
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Set up your account to get started
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Role Selection */}
          <div className="space-y-3">
            <p className="text-sm font-medium text-foreground">I am a…</p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setSelectedRole(UserRole.teacher)}
                className={cn(
                  "flex flex-col items-center gap-3 rounded-xl border-2 p-5 text-center transition-smooth cursor-pointer",
                  selectedRole === UserRole.teacher
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:border-primary/40 hover:bg-muted/30",
                )}
                data-ocid="register.teacher_card"
              >
                <div
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-xl",
                    selectedRole === UserRole.teacher
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  <BookMarked size={22} />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-sm">
                    Teacher
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Upload materials &amp; manage courses
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRole(UserRole.student)}
                className={cn(
                  "flex flex-col items-center gap-3 rounded-xl border-2 p-5 text-center transition-smooth cursor-pointer",
                  selectedRole === UserRole.student
                    ? "border-primary bg-primary/5"
                    : "border-border bg-card hover:border-primary/40 hover:bg-muted/30",
                )}
                data-ocid="register.student_card"
              >
                <div
                  className={cn(
                    "flex h-12 w-12 items-center justify-center rounded-xl",
                    selectedRole === UserRole.student
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  <GraduationCap size={22} />
                </div>
                <div>
                  <p className="font-semibold text-foreground text-sm">
                    Student
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Ask questions &amp; learn from AI
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Display Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="display-name"
              className="text-sm font-medium text-foreground"
            >
              Display Name
            </label>
            <Input
              id="display-name"
              placeholder="e.g. Dr. Priya Sharma"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              data-ocid="register.display_name.input"
            />
            {error && <p className="text-xs text-destructive">{error}</p>}
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={isRegistering}
            className="w-full"
            data-ocid="register.submit_button"
          >
            {isRegistering && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            )}
            Create Account
            <ChevronRight size={16} />
          </Button>
        </form>
      </div>
    </div>
  );
}
