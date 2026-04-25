import { Button } from "@/components/ui/button";
import { LogOut, User } from "lucide-react";
import { useAuth } from "../../hooks/use-auth";
import { useProfile } from "../../hooks/use-profile";

export function TopBar() {
  const { logout } = useAuth();
  const { profile } = useProfile();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-card px-4 shadow-subtle">
      <div className="flex items-center gap-3">
        {profile && (
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
              <User size={14} />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-medium text-foreground leading-none">
                {profile.displayName}
              </p>
              <p className="text-xs text-muted-foreground capitalize mt-0.5">
                {profile.role}
              </p>
            </div>
          </div>
        )}
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={logout}
        className="gap-1.5 text-muted-foreground hover:text-foreground"
        data-ocid="topbar.logout_button"
      >
        <LogOut size={15} />
        <span className="hidden sm:inline">Sign out</span>
      </Button>
    </header>
  );
}
