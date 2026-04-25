import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useMutation } from "@tanstack/react-query";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Key,
  Loader2,
  Settings,
  Shield,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useBackend } from "../../hooks/use-backend";
import { useProfile } from "../../hooks/use-profile";

export function TeacherSettingsPage() {
  const { actor } = useBackend();
  const {
    profile,
    updateDisplayName,
    isLoading: profileLoading,
  } = useProfile();

  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [keySaved, setKeySaved] = useState(false);

  const [displayName, setDisplayName] = useState(profile?.displayName ?? "");
  const [nameSaved, setNameSaved] = useState(false);

  const saveKeyMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      if (!apiKey.trim().startsWith("sk-"))
        throw new Error("Invalid API key format (must start with sk-)");
      await actor.setOpenAIKey(apiKey.trim());
    },
    onSuccess: () => {
      setKeySaved(true);
      setApiKey("");
      toast.success("OpenAI API key saved securely.");
      setTimeout(() => setKeySaved(false), 3000);
    },
    onError: (err: Error) => {
      toast.error(err.message ?? "Failed to save API key");
    },
  });

  const saveNameMutation = useMutation({
    mutationFn: async () => {
      if (!displayName.trim()) throw new Error("Display name cannot be empty");
      await updateDisplayName(displayName.trim());
    },
    onSuccess: () => {
      setNameSaved(true);
      toast.success("Display name updated.");
      setTimeout(() => setNameSaved(false), 3000);
    },
    onError: (err: Error) => {
      toast.error(err.message ?? "Failed to update display name");
    },
  });

  const maskedKey = "sk-••••••••••••••••••••••••••••••";

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-2xl font-display font-bold text-foreground">
          Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Configure your AI integration and account preferences.
        </p>
      </motion.div>

      {/* AI Configuration */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Card className="shadow-subtle">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Key className="h-4 w-4 text-primary" />
              AI Configuration
            </CardTitle>
            <CardDescription className="text-sm">
              Set your OpenAI API key to enable AI-powered question answering
              from uploaded materials.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-start gap-3 p-3 rounded-xl bg-muted/40 border border-border/50">
              <Shield className="h-4 w-4 text-accent mt-0.5 shrink-0" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                Your API key is stored securely in the backend canister and is
                never exposed to students or logged in any way. It is used only
                for generating embeddings and answering questions.
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="api-key" className="text-sm font-medium">
                OpenAI API Key
              </Label>
              <div className="relative">
                <Input
                  id="api-key"
                  type={showKey ? "text" : "password"}
                  placeholder={maskedKey}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  disabled={saveKeyMutation.isPending}
                  className="pr-10 font-mono text-sm"
                  data-ocid="teacher.settings.api_key.input"
                />
                <button
                  type="button"
                  aria-label={showKey ? "Hide API key" : "Show API key"}
                  onClick={() => setShowKey((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  data-ocid="teacher.settings.toggle_key_visibility.button"
                >
                  {showKey ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">
                Get your key at{" "}
                <a
                  href="https://platform.openai.com/api-keys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  platform.openai.com/api-keys
                </a>
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Button
                onClick={() => saveKeyMutation.mutate()}
                disabled={!apiKey.trim() || saveKeyMutation.isPending}
                className="gap-2"
                data-ocid="teacher.settings.save_key.button"
              >
                {saveKeyMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : keySaved ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <Key className="h-4 w-4" />
                )}
                {keySaved ? "Key Saved!" : "Save API Key"}
              </Button>
              {keySaved && (
                <motion.span
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-xs text-accent font-medium flex items-center gap-1"
                  data-ocid="teacher.settings.key_saved.success_state"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Saved successfully
                </motion.span>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Account Settings */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <Card className="shadow-subtle">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Settings className="h-4 w-4 text-primary" />
              Account
            </CardTitle>
            <CardDescription className="text-sm">
              Update your profile information.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="display-name" className="text-sm font-medium">
                Display Name
              </Label>
              <Input
                id="display-name"
                placeholder="Your display name"
                value={displayName || profile?.displayName || ""}
                onChange={(e) => setDisplayName(e.target.value)}
                disabled={saveNameMutation.isPending || profileLoading}
                data-ocid="teacher.settings.display_name.input"
              />
            </div>

            <Separator />

            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-muted-foreground">
                Role
              </Label>
              <p className="text-sm font-semibold text-foreground capitalize">
                {profile?.role ?? "Teacher"}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Button
                onClick={() => saveNameMutation.mutate()}
                disabled={
                  !displayName.trim() ||
                  displayName.trim() === profile?.displayName ||
                  saveNameMutation.isPending
                }
                variant="outline"
                className="gap-2"
                data-ocid="teacher.settings.save_name.button"
              >
                {saveNameMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : nameSaved ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : null}
                {nameSaved ? "Saved!" : "Save Changes"}
              </Button>
              {nameSaved && (
                <motion.span
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-xs text-accent font-medium"
                  data-ocid="teacher.settings.name_saved.success_state"
                >
                  Name updated
                </motion.span>
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* RAG Info */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.35 }}
      >
        <Card className="bg-muted/30 border-border/60 shadow-none">
          <CardContent className="pt-4 pb-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              How the AI works
            </p>
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold mt-0.5">1.</span>
                When you upload materials, they are chunked and embedded using
                OpenAI
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold mt-0.5">2.</span>
                When a student asks a question, the system finds the most
                relevant chunks
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold mt-0.5">3.</span>
                The AI answers strictly from those chunks — no outside knowledge
                is used
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold mt-0.5">4.</span>
                If no relevant content found, students see a clear "not in
                syllabus" message
              </li>
            </ul>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
