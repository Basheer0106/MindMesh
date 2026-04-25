import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChatInput } from "../../components/chat/ChatInput";
import { ChatMessage } from "../../components/chat/ChatMessage";
import { TypingIndicator } from "../../components/chat/TypingIndicator";
import { useBackend } from "../../hooks/use-backend";
import { useAppStore } from "../../store/app-store";
import type { YoutubeSession } from "../../types";

function generateSessionKey(): string {
  return `yt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function StudentYouTubePage() {
  const navigate = useNavigate();
  const { actor, isFetching } = useBackend();
  const {
    chatHistory,
    addMessage,
    clearChat,
    setMode,
    youtubeSessionKey,
    setYoutubeSessionKey,
  } = useAppStore();

  const [urlInput, setUrlInput] = useState("");
  const [session, setSession] = useState<YoutubeSession | null>(null);
  const [loadingTranscript, setLoadingTranscript] = useState(false);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Restore session on mount
  useEffect(() => {
    if (!actor || isFetching || !youtubeSessionKey) return;
    actor.getYoutubeSession(youtubeSessionKey).then((s) => {
      if (s) setSession(s);
    });
  }, [actor, isFetching, youtubeSessionKey]);

  // Scroll to bottom after every render
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  });

  const handleLoadVideo = useCallback(async () => {
    if (!actor || !urlInput.trim()) return;
    setLoadingTranscript(true);
    setError(null);
    setSession(null);
    clearChat();

    const key = generateSessionKey();
    try {
      await actor.fetchAndStoreTranscript(key, urlInput.trim());
      setYoutubeSessionKey(key);
      setLoadingSummary(true);
      const withSummary = await actor.generateYoutubeSummary(key);
      setSession(withSummary);
    } catch {
      setError(
        "Failed to load the video. Make sure the YouTube URL is valid and publicly accessible.",
      );
    } finally {
      setLoadingTranscript(false);
      setLoadingSummary(false);
    }
  }, [actor, urlInput, clearChat, setYoutubeSessionKey]);

  const handleClearSession = useCallback(async () => {
    if (!actor || !youtubeSessionKey) return;
    try {
      await actor.clearYoutubeSession(youtubeSessionKey);
    } catch {
      // non-critical
    }
    setSession(null);
    setYoutubeSessionKey(null);
    clearChat();
    setUrlInput("");
    setError(null);
  }, [actor, youtubeSessionKey, clearChat, setYoutubeSessionKey]);

  const handleSend = useCallback(
    async (text: string) => {
      if (!actor || !youtubeSessionKey) return;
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
        const response = await actor.askYoutube(text, youtubeSessionKey);
        addMessage({
          id: `a-${Date.now()}`,
          role: "assistant" as const,
          content: response.answer,
          sourceChunks: response.sourceChunks,
          timestamp: Date.now(),
        });
      } catch {
        setError("Failed to get a response. Please try again.");
      } finally {
        setIsTyping(false);
      }
    },
    [actor, youtubeSessionKey, addMessage],
  );

  const switchToSyllabus = () => {
    setMode("syllabus");
    navigate({ to: "/student/chat" });
  };

  const isNotFound =
    chatHistory.length > 0 &&
    chatHistory[chatHistory.length - 1]?.role === "assistant" &&
    chatHistory[chatHistory.length - 1]?.content?.includes(
      "not present in the video",
    );

  return (
    <div
      className="flex flex-col h-full min-h-0"
      data-ocid="student_youtube.page"
    >
      {/* Top bar */}
      <div className="flex items-center gap-3 px-4 py-3 bg-card border-b border-border flex-shrink-0">
        <div className="w-7 h-7 rounded-lg bg-accent/10 flex items-center justify-center">
          <Video size={14} className="text-accent" />
        </div>
        <span className="text-sm font-semibold text-foreground font-display flex-shrink-0">
          YouTube Mode
        </span>

        <div className="flex-1 flex items-center gap-2 min-w-0">
          <Input
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleLoadVideo()}
            placeholder="Paste YouTube URL..."
            className="h-8 text-xs bg-background border-input rounded-lg flex-1 min-w-0"
            disabled={loadingTranscript || loadingSummary}
            data-ocid="student_youtube.url_input"
          />
          <Button
            size="sm"
            onClick={handleLoadVideo}
            disabled={
              !urlInput.trim() || loadingTranscript || loadingSummary || !actor
            }
            className="h-8 text-xs gap-1.5 flex-shrink-0 bg-accent text-accent-foreground hover:bg-accent/90"
            data-ocid="student_youtube.load_button"
          >
            {loadingTranscript || loadingSummary ? (
              <span className="w-3 h-3 border-2 border-accent-foreground/30 border-t-accent-foreground rounded-full animate-spin" />
            ) : (
              <ChevronRight size={13} />
            )}
            {loadingTranscript
              ? "Fetching..."
              : loadingSummary
                ? "Summarising..."
                : "Load Video"}
          </Button>
          {session && (
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClearSession}
              className="h-8 w-8 flex-shrink-0 text-muted-foreground hover:text-destructive"
              aria-label="Clear session"
              data-ocid="student_youtube.clear_button"
            >
              <Trash2 size={13} />
            </Button>
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={switchToSyllabus}
          className="gap-1.5 text-xs flex-shrink-0 border-primary/30 text-primary hover:bg-primary/5"
          data-ocid="student_youtube.syllabus_mode_toggle"
        >
          <BookOpen size={13} />
          Syllabus Mode
        </Button>
      </div>

      {/* Error */}
      {error && (
        <div
          className="flex items-center gap-2 px-4 py-3 bg-destructive/10 border-b border-destructive/20 text-sm text-destructive"
          data-ocid="student_youtube.error_state"
        >
          <AlertCircle size={14} className="flex-shrink-0" />
          {error}
          <button
            type="button"
            onClick={() => setError(null)}
            className="ml-auto"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto min-h-0 bg-background">
        {/* Loading skeleton */}
        {(loadingTranscript || loadingSummary) && (
          <div
            className="p-4 space-y-3"
            data-ocid="student_youtube.loading_state"
          >
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        )}

        {/* Session summary panel */}
        {session && !loadingTranscript && !loadingSummary && (
          <div className="p-4 space-y-3 border-b border-border bg-muted/30">
            {/* Video title row */}
            <div className="flex items-center gap-2 flex-wrap">
              <Badge
                variant="outline"
                className="border-accent/30 text-accent bg-accent/5 gap-1"
              >
                <Video size={10} />
                Video loaded
              </Badge>
              <span className="text-xs text-muted-foreground truncate flex-1 min-w-0">
                {session.videoUrl}
              </span>
            </div>

            {/* Summary */}
            {session.summary && (
              <Card
                className="border border-border bg-card shadow-subtle"
                data-ocid="student_youtube.summary_card"
              >
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-accent" />
                    Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {session.summary}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Key points */}
            {session.keyPoints.length > 0 && (
              <Card
                className="border border-border bg-card shadow-subtle"
                data-ocid="student_youtube.keypoints_card"
              >
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="text-sm font-semibold text-foreground">
                    Key Points
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <ul className="space-y-1.5">
                    {session.keyPoints.map((point, i) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                        data-ocid={`student_youtube.keypoint.${i + 1}`}
                      >
                        <span className="w-4 h-4 rounded-full bg-accent/10 text-accent text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span className="leading-relaxed">{point}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            <p className="text-xs text-muted-foreground px-1">
              Questions below are answered strictly from this video's
              transcript.
            </p>
          </div>
        )}

        {/* Empty state — no session yet */}
        {!session && !loadingTranscript && !loadingSummary && (
          <div
            className="flex flex-col items-center justify-center py-20 gap-4 text-center px-6"
            data-ocid="student_youtube.empty_state"
          >
            <div className="w-14 h-14 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center">
              <Video size={24} className="text-accent" />
            </div>
            <div>
              <p className="font-semibold text-foreground">No video loaded</p>
              <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                Paste a YouTube URL above and press "Load Video" to extract the
                transcript and get an AI-powered summary.
              </p>
            </div>
          </div>
        )}

        {/* Chat messages */}
        {session && (
          <div
            className="px-4 py-4 space-y-4"
            data-ocid="student_youtube.message_list"
          >
            {chatHistory.length === 0 && !isTyping && (
              <div
                className="flex flex-col items-center gap-3 py-8 text-center"
                data-ocid="student_youtube.chat_empty_state"
              >
                <p className="text-sm text-muted-foreground">
                  Ask any question — the AI will answer only from this video's
                  transcript.
                </p>
              </div>
            )}

            {chatHistory.map((msg) => (
              <ChatMessage key={msg.id} message={msg} mode="youtube" />
            ))}

            {isTyping && <TypingIndicator />}

            {isNotFound && (
              <div
                className="flex items-center gap-2 px-4 py-3 rounded-xl bg-muted/60 border border-border text-sm text-muted-foreground"
                data-ocid="student_youtube.not_found_state"
              >
                <AlertCircle size={14} className="flex-shrink-0" />
                This information is not present in the video.
              </div>
            )}

            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <ChatInput
        onSend={handleSend}
        isLoading={isTyping}
        disabled={!session || !actor || isFetching}
        placeholder={
          !session
            ? "Load a video first to ask questions..."
            : "Ask a question from the video transcript..."
        }
      />
    </div>
  );
}
