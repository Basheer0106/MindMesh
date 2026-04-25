import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageCircleQuestion, Plus, TrendingUp } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { DoubtCard } from "../components/forum/DoubtCard";
import { PostDoubtModal } from "../components/forum/PostDoubtModal";
import { EmptyState } from "../components/ui/EmptyState";
import { toast } from "../components/ui/Toast";
import { useBackend } from "../hooks/use-backend";
import { useProfile } from "../hooks/use-profile";
import type { Doubt } from "../types";

const PAGE_SIZE = 10n;

function DoubtSkeleton() {
  return (
    <div className="rounded-xl border border-border bg-card p-5 space-y-3 shadow-subtle">
      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <Skeleton className="h-5 w-20 rounded-full" />
          <Skeleton className="h-5 w-24 rounded-full" />
        </div>
        <Skeleton className="h-4 w-14 rounded" />
      </div>
      <Skeleton className="h-4 w-full rounded" />
      <Skeleton className="h-4 w-3/4 rounded" />
      <div className="flex gap-2">
        <Skeleton className="h-7 w-16 rounded-full" />
        <Skeleton className="h-7 w-20 rounded-full" />
      </div>
    </div>
  );
}

export function ForumPage() {
  const { actor, isFetching } = useBackend();
  const { isTeacher } = useProfile();
  const queryClient = useQueryClient();

  const [modalOpen, setModalOpen] = useState(false);
  const [page, setPage] = useState(0n);
  const [allDoubts, setAllDoubts] = useState<Doubt[]>([]);
  const [upvotedIds, setUpvotedIds] = useState<Set<string>>(new Set());
  const [hasMore, setHasMore] = useState(true);
  const loadedOnce = useRef(false);

  // Load first page
  const { isLoading } = useQuery({
    queryKey: ["doubts", 0],
    queryFn: async () => {
      if (!actor) return null;
      const result = await actor.listDoubts(0n, PAGE_SIZE);
      const sorted = [...result.doubts].sort(
        (a, b) => Number(b.upvoteCount) - Number(a.upvoteCount),
      );
      setAllDoubts(sorted);
      setHasMore(result.total > PAGE_SIZE);
      loadedOnce.current = true;
      return result;
    },
    enabled: !!actor && !isFetching,
  });

  // Load more mutation
  const loadMoreMutation = useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Actor not ready");
      const nextPage = page + 1n;
      const result = await actor.listDoubts(nextPage, PAGE_SIZE);
      const sorted = [...result.doubts].sort(
        (a, b) => Number(b.upvoteCount) - Number(a.upvoteCount),
      );
      setAllDoubts((prev) => {
        const existingIds = new Set(prev.map((d) => d.id.toString()));
        const newOnes = sorted.filter((d) => !existingIds.has(d.id.toString()));
        return [...prev, ...newOnes];
      });
      setPage(nextPage);
      setHasMore((nextPage + 1n) * PAGE_SIZE < result.total);
      return result;
    },
  });

  // Post doubt mutation
  const postDoubtMutation = useMutation({
    mutationFn: async ({
      text,
      subject,
    }: { text: string; subject: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.postDoubt(text, subject);
    },
    onSuccess: (newDoubt) => {
      setAllDoubts((prev) => [newDoubt, ...prev]);
      queryClient.invalidateQueries({ queryKey: ["doubts"] });
      toast.success("Doubt posted anonymously!", {
        description: "Other students can see and upvote your doubt.",
      });
    },
    onError: () => {
      toast.error("Failed to post doubt. Please try again.");
    },
  });

  // Upvote mutation
  const upvoteMutation = useMutation({
    mutationFn: async (doubtId: bigint) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.upvoteDoubt(doubtId);
    },
    onMutate: (doubtId) => {
      // Optimistic update
      setUpvotedIds((prev) => new Set([...prev, doubtId.toString()]));
      setAllDoubts((prev) =>
        prev.map((d) =>
          d.id === doubtId ? { ...d, upvoteCount: d.upvoteCount + 1n } : d,
        ),
      );
    },
    onError: (_err, doubtId) => {
      // Rollback
      setUpvotedIds((prev) => {
        const next = new Set(prev);
        next.delete(doubtId.toString());
        return next;
      });
      setAllDoubts((prev) =>
        prev.map((d) =>
          d.id === doubtId ? { ...d, upvoteCount: d.upvoteCount - 1n } : d,
        ),
      );
      toast.error("Could not upvote. Please try again.");
    },
  });

  // Reply mutation
  const replyMutation = useMutation({
    mutationFn: async ({
      doubtId,
      replyText,
    }: { doubtId: bigint; replyText: string }) => {
      if (!actor) throw new Error("Actor not ready");
      return actor.replyToDoubt(doubtId, replyText);
    },
    onSuccess: async (_result, { doubtId }) => {
      // Refresh the specific doubt
      if (actor) {
        const updated = await actor.getDoubt(doubtId);
        if (updated) {
          setAllDoubts((prev) =>
            prev.map((d) => (d.id === doubtId ? updated : d)),
          );
        }
      }
      toast.success("Reply sent!", {
        description: "Your reply is now visible to students.",
      });
    },
    onError: () => {
      toast.error("Failed to send reply. Please try again.");
    },
  });

  const handleUpvote = useCallback(
    (id: bigint) => {
      upvoteMutation.mutate(id);
    },
    [upvoteMutation],
  );

  const handleReply = useCallback(
    async (id: bigint, text: string) => {
      await replyMutation.mutateAsync({ doubtId: id, replyText: text });
    },
    [replyMutation],
  );

  const handlePostDoubt = async (text: string, subject: string) => {
    await postDoubtMutation.mutateAsync({ text, subject });
  };

  const sortedDoubts = [...allDoubts].sort(
    (a, b) => Number(b.upvoteCount) - Number(a.upvoteCount),
  );

  return (
    <div className="min-h-full bg-background" data-ocid="forum.page">
      {/* Header */}
      <div className="bg-card border-b border-border px-6 py-5 shadow-subtle">
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <MessageCircleQuestion className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-display font-bold text-foreground leading-tight">
                Anonymous Doubt Forum
              </h1>
              <p className="text-xs text-muted-foreground">
                Ask freely — no names shown, ever
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-muted-foreground bg-muted px-3 py-1.5 rounded-full border border-border">
              <TrendingUp className="h-3.5 w-3.5" />
              Sorted by upvotes
            </div>
            {!isTeacher && (
              <Button
                onClick={() => setModalOpen(true)}
                size="sm"
                data-ocid="forum.post_doubt_button"
                className="gap-1.5"
              >
                <Plus className="h-4 w-4" />
                Ask a Doubt
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6">
        {isLoading && !loadedOnce.current ? (
          <div className="space-y-4" data-ocid="forum.loading_state">
            {["sk-1", "sk-2", "sk-3", "sk-4"].map((skKey) => (
              <DoubtSkeleton key={skKey} />
            ))}
          </div>
        ) : sortedDoubts.length === 0 ? (
          <EmptyState
            data-ocid="forum.empty_state"
            icon={<MessageCircleQuestion className="h-8 w-8" />}
            title="No doubts yet"
            description={
              isTeacher
                ? "Students haven't posted any doubts yet. Encourage them to ask questions!"
                : "Be the first to ask! Your doubt could help many other students."
            }
            action={
              !isTeacher
                ? {
                    label: "Ask the First Doubt",
                    onClick: () => setModalOpen(true),
                  }
                : undefined
            }
          />
        ) : (
          <div className="space-y-4">
            <AnimatePresence mode="popLayout">
              {sortedDoubts.map((doubt, index) => (
                <DoubtCard
                  key={doubt.id.toString()}
                  doubt={doubt}
                  isTeacher={isTeacher}
                  hasUpvoted={upvotedIds.has(doubt.id.toString())}
                  index={index}
                  onUpvote={handleUpvote}
                  onReply={handleReply}
                />
              ))}
            </AnimatePresence>

            {/* Load more */}
            {hasMore && (
              <div className="pt-2 flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => loadMoreMutation.mutate()}
                  disabled={loadMoreMutation.isPending}
                  data-ocid="forum.load_more_button"
                  className="gap-2"
                >
                  {loadMoreMutation.isPending ? (
                    <>
                      <span className="h-4 w-4 rounded-full border-2 border-muted-foreground/40 border-t-muted-foreground animate-spin" />
                      Loading…
                    </>
                  ) : (
                    "Load More Doubts"
                  )}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Post Doubt Modal */}
      <PostDoubtModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        onSubmit={handlePostDoubt}
      />
    </div>
  );
}
