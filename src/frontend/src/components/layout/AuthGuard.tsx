import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { UserRole } from "../../backend";
import { useAuth } from "../../hooks/use-auth";
import { useProfile } from "../../hooks/use-profile";
import { LoadingSpinner } from "../ui/LoadingSpinner";

interface AuthGuardProps {
  children: ReactNode;
  requiredRole?: UserRole;
}

export function AuthGuard({ children, requiredRole }: AuthGuardProps) {
  const { isAuthenticated, isInitializing } = useAuth();
  const { profile, isLoading } = useProfile();
  const navigate = useNavigate();

  useEffect(() => {
    if (isInitializing || isLoading) return;

    if (!isAuthenticated) {
      navigate({ to: "/" });
      return;
    }

    if (isAuthenticated && profile === null) {
      navigate({ to: "/register" });
      return;
    }

    if (requiredRole && profile && profile.role !== requiredRole) {
      if (profile.role === UserRole.teacher) {
        navigate({ to: "/teacher" });
      } else {
        navigate({ to: "/student" });
      }
    }
  }, [
    isAuthenticated,
    isInitializing,
    profile,
    isLoading,
    requiredRole,
    navigate,
  ]);

  if (isInitializing || isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <LoadingSpinner size="lg" label="Loading MindMesh..." />
      </div>
    );
  }

  if (!isAuthenticated || !profile) return null;

  if (requiredRole && profile.role !== requiredRole) return null;

  return <>{children}</>;
}
