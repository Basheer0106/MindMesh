import { Toaster as Sonner } from "sonner";

export function Toast() {
  return (
    <Sonner
      position="bottom-right"
      toastOptions={{
        duration: 4000,
        classNames: {
          toast:
            "bg-card border border-border text-foreground shadow-elevated rounded-xl text-sm font-body",
          title: "font-semibold",
          description: "text-muted-foreground",
          actionButton: "bg-primary text-primary-foreground",
          cancelButton: "bg-muted text-muted-foreground",
          error: "border-destructive/30 bg-destructive/5",
          success: "border-accent/30 bg-accent/5",
        },
      }}
    />
  );
}

export { toast } from "sonner";
