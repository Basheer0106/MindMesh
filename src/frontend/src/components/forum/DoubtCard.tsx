import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ChevronDown, ChevronUp, MessageSquare, ThumbsUp } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import type { Doubt } from "../../types";

interface DoubtCardProps {
  doubt: Doubt;
  isTeacher: boolean;
  hasUpvoted: boolean;
  index: number;
  onUpvote: (id: bigint) => void;
  onReply: (id: bigint, text: string) => Promise<void>;
}

function formatTimestamp(ts: bigint): string {
  const ms = Number(ts) / 1_000_000;
  const date = new Date(ms);
  const now = Date.now();
  const diff = now - date.getTime();
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function DoubtCard({
  doubt,
  isTeacher,
  hasUpvoted,
  index,
  onUpvote,
  onReply,
}: DoubtCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const [upvoteAnimating, setUpvoteAnimating] = useState(false);

  const handleUpvote = () => {
    if (hasUpvoted) return;
    setUpvoteAnimating(true);
    onUpvote(doubt.id);
    setTimeout(() => setUpvoteAnimating(false), 600);
  };

  const handleReply = async () => {
    const text = replyText.trim();
    if (!text) return;
    setIsReplying(true);
    try {
      await onReply(doubt.id, text);
      setReplyText("");
    } finally {
      setIsReplying(false);
    }
  };

  const hasReplies = doubt.replies.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.06 }}
      data-ocid={`forum.item.${index + 1}`}
    >
      <Card className="bg-card border border-border shadow-subtle hover:shadow-elevated transition-smooth overflow-hidden">
        <div className="p-5">
          {/* Header row */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                Anonymous
              </span>
              {doubt.subject && (
                <Badge
                  variant="secondary"
                  className="text-xs font-medium bg-primary/10 text-primary border-0"
                >
                  {doubt.subject}
                </Badge>
              )}
            </div>
            <span className="text-xs text-muted-foreground whitespace-nowrap shrink-0">
              {formatTimestamp(doubt.postedAt)}
            </span>
          </div>

          {/* Doubt text */}
          <p className="text-sm text-foreground leading-relaxed mb-4">
            {doubt.text}
          </p>

          {/* Action row */}
          <div className="flex items-center gap-2">
            {/* Upvote - students only */}
            {!isTeacher && (
              <button
                type="button"
                data-ocid={`forum.upvote_button.${index + 1}`}
                onClick={handleUpvote}
                disabled={hasUpvoted}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-smooth border",
                  hasUpvoted
                    ? "bg-primary/10 text-primary border-primary/30 cursor-default"
                    : "bg-muted text-muted-foreground border-border hover:bg-primary/10 hover:text-primary hover:border-primary/30 cursor-pointer",
                )}
              >
                <motion.span
                  animate={
                    upvoteAnimating ? { scale: [1, 1.5, 0.9, 1.1, 1] } : {}
                  }
                  transition={{ duration: 0.5 }}
                >
                  <ThumbsUp
                    className={cn(
                      "h-3.5 w-3.5",
                      hasUpvoted ? "fill-primary" : "",
                    )}
                  />
                </motion.span>
                <span>{Number(doubt.upvoteCount)}</span>
              </button>
            )}

            {/* Upvote count display for teachers */}
            {isTeacher && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-muted text-muted-foreground border border-border">
                <ThumbsUp className="h-3.5 w-3.5" />
                <span>{Number(doubt.upvoteCount)}</span>
              </div>
            )}

            {/* Expand replies */}
            {(hasReplies || isTeacher) && (
              <button
                type="button"
                data-ocid={`forum.expand_button.${index + 1}`}
                onClick={() => setExpanded(!expanded)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-muted text-muted-foreground border border-border hover:bg-accent/10 hover:text-accent hover:border-accent/30 transition-smooth cursor-pointer"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                <span>
                  {hasReplies
                    ? `${doubt.replies.length} ${doubt.replies.length === 1 ? "reply" : "replies"}`
                    : "Reply"}
                </span>
                {expanded ? (
                  <ChevronUp className="h-3 w-3" />
                ) : (
                  <ChevronDown className="h-3 w-3" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Expandable section */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: "easeInOut" }}
              className="overflow-hidden"
            >
              <div className="border-t border-border bg-muted/30 px-5 py-4 space-y-3">
                {/* Existing replies */}
                {doubt.replies.map((reply, ri) => (
                  <div
                    key={`reply-${doubt.id.toString()}-${ri}`}
                    data-ocid={`forum.reply.${index + 1}.${ri + 1}`}
                    className="flex gap-3"
                  >
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-secondary/20 flex items-center justify-center">
                      <MessageSquare className="h-3 w-3 text-secondary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs font-semibold text-secondary">
                          Teacher replied
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {formatTimestamp(reply.repliedAt)}
                        </span>
                      </div>
                      <p className="text-sm text-foreground leading-relaxed">
                        {reply.replyText}
                      </p>
                    </div>
                  </div>
                ))}

                {/* Teacher reply form */}
                {isTeacher && (
                  <div
                    className="space-y-2 pt-1"
                    data-ocid={`forum.reply_form.${index + 1}`}
                  >
                    <Textarea
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a reply as teacher..."
                      rows={2}
                      className="text-sm resize-none bg-card border-border focus:border-primary/50"
                      data-ocid={`forum.reply_input.${index + 1}`}
                    />
                    <div className="flex justify-end">
                      <Button
                        size="sm"
                        onClick={handleReply}
                        disabled={!replyText.trim() || isReplying}
                        data-ocid={`forum.reply_submit.${index + 1}`}
                        className="text-xs"
                      >
                        {isReplying ? (
                          <span className="flex items-center gap-1.5">
                            <span className="h-3 w-3 rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground animate-spin" />
                            Sending…
                          </span>
                        ) : (
                          "Send Reply"
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </motion.div>
  );
}
