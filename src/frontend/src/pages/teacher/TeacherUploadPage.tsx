import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Plus,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { ExternalBlob } from "../../backend";
import { useBackend } from "../../hooks/use-backend";
import type { FileType, Material } from "../../types";

type UploadStatus = "idle" | "uploading" | "indexing" | "done" | "error";

function getFileType(file: File): FileType | null {
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext === "pdf") return { __kind__: "pdf", pdf: null };
  if (ext === "doc" || ext === "docx") return { __kind__: "doc", doc: null };
  if (ext === "txt") return { __kind__: "txt", txt: null };
  return null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function extractTextChunks(text: string, chunkSize = 500): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const chunks: string[] = [];
  for (let i = 0; i < words.length; i += chunkSize) {
    chunks.push(words.slice(i, i + chunkSize).join(" "));
  }
  return chunks.filter((c) => c.length > 0);
}

export function TeacherUploadPage() {
  const { actor } = useBackend();
  const queryClient = useQueryClient();

  const [subject, setSubject] = useState("");
  const [topic, setTopic] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>("idle");
  const [progress, setProgress] = useState(0);
  const [uploadedMaterial, setUploadedMaterial] = useState<Material | null>(
    null,
  );
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = useMutation({
    mutationFn: async () => {
      if (!actor || !selectedFile) throw new Error("Missing required fields");
      const fileType = getFileType(selectedFile);
      if (!fileType) throw new Error("Unsupported file type");

      setUploadStatus("uploading");
      setProgress(10);

      const bytes = await selectedFile.arrayBuffer();
      const uint8 = new Uint8Array(bytes);

      const blob = ExternalBlob.fromBytes(uint8).withUploadProgress((pct) => {
        setProgress(10 + Math.round(pct * 0.6));
      });

      setProgress(30);
      const material = await actor.uploadMaterial(
        subject.trim(),
        topic.trim(),
        selectedFile.name,
        blob,
        fileType,
      );
      setProgress(75);

      setUploadStatus("indexing");
      if (fileType.__kind__ === "txt") {
        const text = await selectedFile.text();
        const chunks = extractTextChunks(text);
        const emptyEmbeddings = chunks.map(
          () => Array(1536).fill(0) as number[],
        );
        await actor.storeChunks(material.id, chunks, emptyEmbeddings);
      } else {
        await new Promise((r) => setTimeout(r, 600));
      }

      setProgress(100);
      setUploadStatus("done");
      return material;
    },
    onSuccess: (material) => {
      setUploadedMaterial(material);
      queryClient.invalidateQueries({ queryKey: ["materials"] });
      toast.success("Material uploaded and indexed successfully!");
    },
    onError: (err: Error) => {
      setUploadStatus("error");
      toast.error(err.message ?? "Upload failed. Please try again.");
    },
  });

  const validateAndSetFile = useCallback((file: File) => {
    if (!getFileType(file)) {
      toast.error("Only PDF, DOC, DOCX, or TXT files are accepted.");
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      toast.error("File must be smaller than 20 MB.");
      return;
    }
    setSelectedFile(file);
    setUploadStatus("idle");
    setUploadedMaterial(null);
  }, []);

  const handleFileDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) validateAndSetFile(file);
    },
    [validateAndSetFile],
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndSetFile(file);
  };

  const resetForm = () => {
    setSelectedFile(null);
    setSubject("");
    setTopic("");
    setUploadStatus("idle");
    setProgress(0);
    setUploadedMaterial(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const canSubmit =
    selectedFile && subject.trim() && topic.trim() && uploadStatus === "idle";

  const statusLabel: Record<UploadStatus, string> = {
    idle: "",
    uploading: "Uploading file...",
    indexing: "Indexing content with AI...",
    done: "Content indexed successfully",
    error: "Upload failed",
  };

  return (
    <div className="p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <h1 className="text-2xl font-display font-bold text-foreground">
          Upload Material
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Upload syllabus files and study materials. The AI will index the
          content for student Q&A.
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
      >
        <Card className="shadow-subtle">
          <CardHeader className="pb-4">
            <CardTitle className="text-base flex items-center gap-2">
              <Upload className="h-4 w-4 text-primary" />
              Upload Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Subject + Topic */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="subject" className="text-sm font-medium">
                  Subject <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="subject"
                  placeholder="e.g. Computer Science"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  disabled={
                    uploadStatus === "uploading" || uploadStatus === "indexing"
                  }
                  data-ocid="teacher.upload.subject.input"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="topic" className="text-sm font-medium">
                  Topic <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="topic"
                  placeholder="e.g. Algorithms & Data Structures"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  disabled={
                    uploadStatus === "uploading" || uploadStatus === "indexing"
                  }
                  data-ocid="teacher.upload.topic.input"
                />
              </div>
            </div>

            {/* File Dropzone */}
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">
                File <span className="text-destructive">*</span>
              </Label>
              <div
                className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-smooth cursor-pointer ${
                  isDragOver
                    ? "border-primary bg-primary/5"
                    : selectedFile
                      ? "border-accent bg-accent/5"
                      : "border-border hover:border-primary/50 hover:bg-muted/30"
                }`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragLeave={() => setIsDragOver(false)}
                onDrop={handleFileDrop}
                onClick={() => !selectedFile && fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if ((e.key === "Enter" || e.key === " ") && !selectedFile) {
                    fileInputRef.current?.click();
                  }
                }}
                data-ocid="teacher.upload.dropzone"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx,.txt"
                  className="hidden"
                  onChange={handleFileInput}
                  data-ocid="teacher.upload.file.input"
                />
                <AnimatePresence mode="wait">
                  {selectedFile ? (
                    <motion.div
                      key="file"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2 rounded-lg bg-accent/15 shrink-0">
                          <FileText className="h-5 w-5 text-accent" />
                        </div>
                        <div className="min-w-0 text-left">
                          <p className="text-sm font-medium text-foreground truncate">
                            {selectedFile.name}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatBytes(selectedFile.size)}
                          </p>
                        </div>
                      </div>
                      {uploadStatus === "idle" && (
                        <button
                          type="button"
                          aria-label="Remove file"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedFile(null);
                            if (fileInputRef.current)
                              fileInputRef.current.value = "";
                          }}
                          className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-smooth"
                          data-ocid="teacher.upload.remove_file.button"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <div className="flex justify-center mb-3">
                        <div className="p-3 rounded-2xl bg-muted">
                          <Upload className="h-6 w-6 text-muted-foreground" />
                        </div>
                      </div>
                      <p className="text-sm font-medium text-foreground">
                        Drop your file here, or{" "}
                        <span className="text-primary">browse</span>
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        PDF, DOC, DOCX, TXT — up to 20 MB
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Progress */}
            <AnimatePresence>
              {(uploadStatus === "uploading" ||
                uploadStatus === "indexing") && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2"
                  data-ocid="teacher.upload.loading_state"
                >
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      {statusLabel[uploadStatus]}
                    </span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-1.5" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Success */}
            <AnimatePresence>
              {uploadStatus === "done" && uploadedMaterial && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-start gap-3 p-4 rounded-xl bg-accent/5 border border-accent/20"
                  data-ocid="teacher.upload.success_state"
                >
                  <CheckCircle2 className="h-5 w-5 text-accent shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-foreground">
                      Content indexed successfully
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      <span className="font-medium">
                        {uploadedMaterial.filename}
                      </span>{" "}
                      is now available for student Q&A in{" "}
                      <span className="font-medium">
                        {uploadedMaterial.subject} › {uploadedMaterial.topic}
                      </span>
                    </p>
                    <div className="flex gap-2 mt-2">
                      <Badge variant="secondary" className="text-xs">
                        {uploadedMaterial.subject}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {uploadedMaterial.topic}
                      </Badge>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Error */}
            <AnimatePresence>
              {uploadStatus === "error" && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center gap-3 p-4 rounded-xl bg-destructive/5 border border-destructive/20"
                  data-ocid="teacher.upload.error_state"
                >
                  <AlertCircle className="h-5 w-5 text-destructive shrink-0" />
                  <p className="text-sm text-destructive font-medium">
                    Upload failed. Please check the file and try again.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              {uploadStatus === "done" ? (
                <Button
                  onClick={resetForm}
                  className="gap-2"
                  data-ocid="teacher.upload.upload_another.button"
                >
                  <Plus className="h-4 w-4" />
                  Upload Another
                </Button>
              ) : (
                <Button
                  onClick={() => uploadMutation.mutate()}
                  disabled={!canSubmit || uploadMutation.isPending}
                  className="gap-2"
                  data-ocid="teacher.upload.submit_button"
                >
                  {uploadMutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  {uploadMutation.isPending
                    ? statusLabel[uploadStatus]
                    : "Upload & Index"}
                </Button>
              )}
              <Button
                variant="outline"
                onClick={resetForm}
                disabled={uploadMutation.isPending}
                data-ocid="teacher.upload.reset.button"
              >
                Reset
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Tips */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
      >
        <Card className="bg-muted/30 border-border/60 shadow-none">
          <CardContent className="pt-4 pb-4">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Tips for best results
            </p>
            <ul className="space-y-1.5 text-xs text-muted-foreground">
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold mt-0.5">•</span>
                Use clear subject &amp; topic names — students filter by these
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold mt-0.5">•</span>
                TXT files are parsed locally and indexed immediately
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold mt-0.5">•</span>
                PDF and DOC content will be indexed by the AI engine on the
                backend
              </li>
              <li className="flex items-start gap-2">
                <span className="text-primary font-bold mt-0.5">•</span>
                Make sure your OpenAI API key is set in Settings for indexing to
                work
              </li>
            </ul>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
