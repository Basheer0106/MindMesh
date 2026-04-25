import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import { AlertCircle, BookOpen, Video } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChatInput } from "../../components/chat/ChatInput";
import { ChatMessage } from "../../components/chat/ChatMessage";
import { TypingIndicator } from "../../components/chat/TypingIndicator";
import { useBackend } from "../../hooks/use-backend";
import { useAppStore } from "../../store/app-store";
import type { Material } from "../../types";

export function StudentChatPage() {
  const navigate = useNavigate();
  const { actor, isFetching } = useBackend();
  const {
    currentSubject,
    currentTopic,
    chatHistory,
    addMessage,
    setSubject,
    setTopic,
    setMode,
  } = useAppStore();

  const [materials, setMaterials] = useState<Material[]>([]);
  const [loadingMaterials, setLoadingMaterials] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Fetch materials
  useEffect(() => {
    if (!actor || isFetching) return;
    setLoadingMaterials(true);
    actor
      .listMaterials(null)
      .then((mats) => setMaterials(mats))
      .catch(() => setError("Failed to load materials."))
      .finally(() => setLoadingMaterials(false));
  }, [actor, isFetching]);

  // Scroll to bottom after every render
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  });

  const subjects = useMemo(() => {
    const s = new Set(materials.map((m) => m.subject));
    return Array.from(s);
  }, [materials]);

  const topics = useMemo(() => {
    const t = new Set(
      materials.filter((m) => m.subject === currentSubject).map((m) => m.topic),
    );
    return Array.from(t);
  }, [materials, currentSubject]);

  const handleSend = useCallback(
    async (text: string) => {
      if (!actor) return;
      const userMsg = {
        id: `u-${Date.now()}`,
        role: "user" as const,
        content: text,
        timestamp: Date.now(),
      };
      addMessage(userMsg);
      setIsTyping(true);
      setError(null);

      try {
        const response = await actor.askSyllabus(text, currentSubject, []);
        const aiMsg = {
          id: `a-${Date.now()}`,
          role: "assistant" as const,
          content: response.answer,
          sourceChunks: response.sourceChunks,
          timestamp: Date.now(),
        };
        addMessage(aiMsg);
      } catch {
        setError("Failed to get a response. Please try again.");
      } finally {
        setIsTyping(false);
      }
    },
    [actor, currentSubject, addMessage],
  );

  const switchToYoutube = () => {
    setMode("youtube");
    navigate({ to: "/student/youtube" });
  };

  const isNotFound =
    chatHistory.length > 0 &&
    chatHistory[chatHistory.length - 1]?.role === "assistant" &&
    chatHistory[chatHistory.length - 1]?.content?.includes(
      "not available in the uploaded syllabus",
    );

  return (
    <div className="flex flex-col h-full min-h-0" data-ocid="student_chat.page">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-3 bg-card border-b border-border flex-shrink-0">
        <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center">
          <BookOpen size={14} className="text-primary" />
        </div>
        <span className="text-sm font-semibold text-foreground font-display flex-shrink-0">
          Syllabus Mode
        </span>

        <div className="flex-1 flex items-center gap-2 min-w-0">
          {loadingMaterials ? (
            <>
              <Skeleton className="h-8 w-32 rounded-lg" />
              <Skeleton className="h-8 w-32 rounded-lg" />
            </>
          ) : (
            <>
              <Select value={currentSubject} onValueChange={setSubject}>
                <SelectTrigger
                  className="h-8 text-xs w-36 bg-background border-input rounded-lg"
                  data-ocid="student_chat.subject_select"
                >
                  <SelectValue placeholder="Subject" />
                </SelectTrigger>
                <SelectContent>
                  {subjects.length === 0 && (
                    <SelectItem value="_none" disabled>
                      No subjects uploaded
                    </SelectItem>
                  )}
                  {subjects.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={currentTopic}
                onValueChange={setTopic}
                disabled={!currentSubject}
              >
                <SelectTrigger
                  className="h-8 text-xs w-36 bg-background border-input rounded-lg"
                  data-ocid="student_chat.topic_select"
                >
                  <SelectValue placeholder="Topic" />
                </SelectTrigger>
                <SelectContent>
                  {topics.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </>
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={switchToYoutube}
          className="gap-1.5 text-xs flex-shrink-0 border-accent/30 text-accent hover:bg-accent/5"
          data-ocid="student_chat.youtube_mode_toggle"
        >
          <Video size={13} />
          YouTube Mode
        </Button>
      </div>

      {/* Chat area */}
      <div
        className="flex-1 overflow-y-auto bg-background px-4 py-5 space-y-4 min-h-0"
        data-ocid="student_chat.message_list"
      >
        {chatHistory.length === 0 && !isTyping && (
          <div
            className="flex flex-col items-center justify-center h-full py-16 gap-4 text-center"
            data-ocid="student_chat.empty_state"
          >
            <div className="w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center">
              <BookOpen size={24} className="text-primary" />
            </div>
            <div>
              <p className="font-semibold text-foreground">
                Ask your syllabus anything
              </p>
              <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                {currentSubject
                  ? `You're studying "${currentSubject}". Type a question below.`
                  : "Select a subject above, then ask your question."}
              </p>
            </div>
          </div>
        )}

        {chatHistory.map((msg) => (
          <ChatMessage key={msg.id} message={msg} mode="syllabus" />
        ))}

        {isTyping && <TypingIndicator />}

        {isNotFound && (
          <div
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-muted/60 border border-border text-sm text-muted-foreground"
            data-ocid="student_chat.not_found_state"
          >
            <AlertCircle
              size={14}
              className="text-muted-foreground flex-shrink-0"
            />
            This topic is not available in the uploaded syllabus.
          </div>
        )}

        {error && (
          <div
            className="flex items-center gap-2 px-4 py-3 rounded-xl bg-destructive/10 border border-destructive/20 text-sm text-destructive"
            data-ocid="student_chat.error_state"
          >
            <AlertCircle size={14} className="flex-shrink-0" />
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <ChatInput
        onSend={handleSend}
        isLoading={isTyping}
        disabled={!actor || isFetching || !currentSubject}
        placeholder={
          !currentSubject
            ? "Select a subject first..."
            : `Ask about "${currentSubject}" — ${currentTopic || "any topic"}...`
        }
      />
    </div>
  );
}
