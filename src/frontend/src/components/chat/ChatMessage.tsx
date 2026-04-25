import { cn } from "@/lib/utils";
import { BookOpen, Video } from "lucide-react";
import type { ChatMessage as ChatMessageType } from "../../types";

interface ChatMessageProps {
  message: ChatMessageType;
  mode?: "syllabus" | "youtube";
}

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function ChatMessage({ message, mode = "syllabus" }: ChatMessageProps) {
  const isUser = message.role === "user";
  const hasSource =
    !isUser && message.sourceChunks && message.sourceChunks.length > 0;
  const badgeLabel = mode === "youtube" ? "From video" : "From syllabus";
  const BadgeIcon = mode === "youtube" ? Video : BookOpen;

  return (
    <div
      className={cn(
        "flex gap-3 group",
        isUser ? "flex-row-reverse" : "flex-row",
      )}
      data-ocid="chat.message"
    >
      {/* Avatar */}
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center mt-0.5">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            className="text-primary"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
            role="img"
          >
            <title>AI</title>
            <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96-.46 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z" />
            <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96-.46 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z" />
          </svg>
        </div>
      )}

      <div
        className={cn(
          "flex flex-col gap-1 max-w-[78%] min-w-0",
          isUser ? "items-end" : "items-start",
        )}
      >
        <div
          className={cn(
            "message-bubble text-sm leading-relaxed break-words",
            isUser
              ? "bg-primary text-primary-foreground shadow-subtle"
              : "bg-card border border-border text-foreground shadow-subtle",
          )}
        >
          {message.content}
        </div>

        <div
          className={cn(
            "flex items-center gap-2",
            isUser ? "flex-row-reverse" : "flex-row",
          )}
        >
          <span className="text-[11px] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            {formatTime(message.timestamp)}
          </span>
          {hasSource && (
            <span className="rag-badge" data-ocid="chat.rag_badge">
              <BadgeIcon size={10} />
              {badgeLabel}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
