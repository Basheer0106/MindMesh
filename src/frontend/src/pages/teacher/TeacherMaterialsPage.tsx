import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  BookOpen,
  FileText,
  Loader2,
  Plus,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { useBackend } from "../../hooks/use-backend";
import type { Material, MaterialId } from "../../types";

function formatDate(ts: bigint): string {
  return new Date(Number(ts) / 1_000_000).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getFileIcon(material: Material) {
  const kind = material.fileType.__kind__;
  if (kind === "pdf") return "PDF";
  if (kind === "doc") return "DOC";
  return "TXT";
}

function MaterialCard({
  material,
  index,
  onDelete,
  isDeleting,
}: {
  material: Material;
  index: number;
  onDelete: (id: MaterialId) => void;
  isDeleting: boolean;
}) {
  const fileKind = getFileIcon(material);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.25, delay: index * 0.04 }}
      data-ocid={`teacher.materials.item.${index + 1}`}
    >
      <Card className="shadow-subtle hover:shadow-elevated transition-smooth group">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-primary/10 shrink-0">
              <FileText className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p
                className="text-sm font-semibold text-foreground truncate"
                title={material.filename}
              >
                {material.filename}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Uploaded {formatDate(material.uploadedAt)}
              </p>
              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                <Badge variant="secondary" className="text-xs">
                  {material.subject}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {material.topic}
                </Badge>
                <Badge
                  variant="outline"
                  className="text-xs font-mono border-border/50 text-muted-foreground"
                >
                  {fileKind}
                </Badge>
                <span className="rag-badge ml-auto">indexed</span>
              </div>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button
                  type="button"
                  aria-label="Delete material"
                  className="p-2 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-smooth shrink-0"
                  data-ocid={`teacher.materials.delete_button.${index + 1}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent data-ocid="teacher.materials.delete.dialog">
                <AlertDialogHeader>
                  <AlertDialogTitle className="flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                    Delete Material
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Are you sure you want to delete{" "}
                    <span className="font-semibold text-foreground">
                      {material.filename}
                    </span>
                    ? This will remove it from the AI knowledge base. This
                    action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel data-ocid="teacher.materials.delete.cancel_button">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(material.id)}
                    disabled={isDeleting}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    data-ocid="teacher.materials.delete.confirm_button"
                  >
                    {isDeleting ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-1.5" />
                    ) : null}
                    Delete
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function TeacherMaterialsPage() {
  const { actor, isFetching } = useBackend();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<MaterialId | null>(null);

  const { data: materials = [], isLoading } = useQuery<Material[]>({
    queryKey: ["materials"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMaterials(null);
    },
    enabled: !!actor && !isFetching,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: MaterialId) => {
      if (!actor) throw new Error("Actor not ready");
      setDeletingId(id);
      const ok = await actor.deleteMaterial(id);
      if (!ok) throw new Error("Failed to delete material");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["materials"] });
      toast.success("Material deleted successfully");
    },
    onError: (err: Error) => {
      toast.error(err.message ?? "Failed to delete material");
    },
    onSettled: () => setDeletingId(null),
  });

  const filtered = useMemo(() => {
    if (!search.trim()) return materials;
    const q = search.toLowerCase();
    return materials.filter(
      (m) =>
        m.filename.toLowerCase().includes(q) ||
        m.subject.toLowerCase().includes(q) ||
        m.topic.toLowerCase().includes(q),
    );
  }, [materials, search]);

  // Group by subject
  const grouped = useMemo(() => {
    const groups: Record<string, Material[]> = {};
    for (const m of filtered) {
      if (!groups[m.subject]) groups[m.subject] = [];
      groups[m.subject].push(m);
    }
    return groups;
  }, [filtered]);

  const subjects = Object.keys(grouped).sort();

  return (
    <div className="p-6 lg:p-8 space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Materials
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {materials.length} file{materials.length !== 1 ? "s" : ""} across{" "}
            {[...new Set(materials.map((m) => m.subject))].length} subjects
          </p>
        </div>
        <Link to="/teacher/upload" data-ocid="teacher.materials.upload_button">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Upload Material
          </Button>
        </Link>
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="relative max-w-sm"
      >
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          placeholder="Search by filename, subject, or topic..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
          data-ocid="teacher.materials.search_input"
        />
      </motion.div>

      {/* Loading */}
      {isLoading && (
        <div className="space-y-6" data-ocid="teacher.materials.loading_state">
          <div className="space-y-3">
            <Skeleton className="h-6 w-32 rounded-lg" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Skeleton className="h-24 rounded-xl" />
              <Skeleton className="h-24 rounded-xl" />
              <Skeleton className="h-24 rounded-xl" />
            </div>
          </div>
          <div className="space-y-3">
            <Skeleton className="h-6 w-32 rounded-lg" />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Skeleton className="h-24 rounded-xl" />
              <Skeleton className="h-24 rounded-xl" />
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && materials.length === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20 text-center"
          data-ocid="teacher.materials.empty_state"
        >
          <div className="p-4 rounded-2xl bg-muted mb-4">
            <BookOpen className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-base font-semibold text-foreground">
            No materials uploaded yet
          </h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-xs">
            Upload your first syllabus or study material to enable AI-powered
            student Q&A.
          </p>
          <Link to="/teacher/upload" className="mt-4">
            <Button
              className="gap-2"
              data-ocid="teacher.materials.empty.upload_button"
            >
              <Upload className="h-4 w-4" />
              Upload your first material
            </Button>
          </Link>
        </motion.div>
      )}

      {/* No search results */}
      {!isLoading && materials.length > 0 && filtered.length === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-12 text-center"
          data-ocid="teacher.materials.no_results.empty_state"
        >
          <Search className="h-8 w-8 text-muted-foreground mb-3" />
          <h3 className="text-sm font-semibold text-foreground">
            No results found
          </h3>
          <p className="text-xs text-muted-foreground mt-1">
            Try a different search term or clear the search
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-3"
            onClick={() => setSearch("")}
            data-ocid="teacher.materials.clear_search.button"
          >
            Clear search
          </Button>
        </motion.div>
      )}

      {/* Grouped by subject */}
      {!isLoading && filtered.length > 0 && (
        <div className="space-y-8">
          {subjects.map((subject) => (
            <motion.div
              key={subject}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="space-y-3"
            >
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-semibold text-foreground">
                  {subject}
                </h2>
                <Badge variant="secondary" className="text-xs">
                  {grouped[subject].length}
                </Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <AnimatePresence>
                  {grouped[subject].map((material, i) => (
                    <MaterialCard
                      key={String(material.id)}
                      material={material}
                      index={i}
                      onDelete={(id) => deleteMutation.mutate(id)}
                      isDeleting={
                        deletingId === material.id && deleteMutation.isPending
                      }
                    />
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
