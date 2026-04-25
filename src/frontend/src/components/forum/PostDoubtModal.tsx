import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { ShieldCheck } from "lucide-react";
import { useState } from "react";

const SUBJECTS = [
  "Computer Science",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Data Structures",
  "Algorithms",
  "Machine Learning",
  "Other",
];

interface PostDoubtModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (text: string, subject: string) => Promise<void>;
}

export function PostDoubtModal({
  open,
  onOpenChange,
  onSubmit,
}: PostDoubtModalProps) {
  const [text, setText] = useState("");
  const [subject, setSubject] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const canSubmit = text.trim().length >= 10 && subject;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsSubmitting(true);
    try {
      await onSubmit(text.trim(), subject);
      setText("");
      setSubject("");
      onOpenChange(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-md bg-card border-border shadow-elevated"
        data-ocid="post_doubt.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            Ask a Doubt
          </DialogTitle>
        </DialogHeader>

        {/* Anonymity notice */}
        <div className="flex items-start gap-2.5 p-3 rounded-lg bg-accent/8 border border-accent/20">
          <ShieldCheck className="h-4 w-4 text-accent mt-0.5 shrink-0" />
          <p className="text-xs text-muted-foreground leading-relaxed">
            Your doubt will be posted{" "}
            <span className="font-semibold text-accent">anonymously</span>. No
            name or identity will be shown to anyone.
          </p>
        </div>

        <div className="space-y-4">
          {/* Subject */}
          <div className="space-y-1.5">
            <Label htmlFor="doubt-subject" className="text-sm font-medium">
              Subject
            </Label>
            <Select value={subject} onValueChange={setSubject}>
              <SelectTrigger
                id="doubt-subject"
                data-ocid="post_doubt.subject_select"
                className="bg-background border-input"
              >
                <SelectValue placeholder="Choose a subject…" />
              </SelectTrigger>
              <SelectContent>
                {SUBJECTS.map((s) => (
                  <SelectItem key={s} value={s}>
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Doubt text */}
          <div className="space-y-1.5">
            <Label htmlFor="doubt-text" className="text-sm font-medium">
              Your Doubt
            </Label>
            <Textarea
              id="doubt-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Describe your doubt clearly. E.g. 'I don't understand how quicksort works in the worst case…'"
              rows={4}
              className="resize-none bg-background border-input text-sm"
              data-ocid="post_doubt.textarea"
            />
            <p className="text-xs text-muted-foreground">
              {text.trim().length < 10 && text.trim().length > 0
                ? `${10 - text.trim().length} more characters needed`
                : `${text.trim().length} characters`}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-1">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSubmitting}
            data-ocid="post_doubt.cancel_button"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!canSubmit || isSubmitting}
            data-ocid="post_doubt.submit_button"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-1.5">
                <span className="h-3.5 w-3.5 rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground animate-spin" />
                Posting…
              </span>
            ) : (
              "Post Anonymously"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
