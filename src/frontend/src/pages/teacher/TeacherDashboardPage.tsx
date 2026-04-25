import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  Brain,
  FileText,
  MessageCircle,
  Plus,
  Settings,
  TrendingUp,
  Upload,
} from "lucide-react";
import { motion } from "motion/react";
import { useBackend } from "../../hooks/use-backend";
import { useProfile } from "../../hooks/use-profile";
import type { Material } from "../../types";

function StatCard({
  label,
  value,
  icon: Icon,
  color,
  delay,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <Card className="shadow-subtle hover:shadow-elevated transition-smooth">
        <CardContent className="pt-6">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground font-medium">
                {label}
              </p>
              <p className="text-3xl font-display font-bold text-foreground">
                {value}
              </p>
            </div>
            <div className={`p-2.5 rounded-xl ${color}`}>
              <Icon className="h-5 w-5" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export function TeacherDashboardPage() {
  const { actor, isFetching } = useBackend();
  const { profile } = useProfile();

  const { data: materials = [], isLoading } = useQuery<Material[]>({
    queryKey: ["materials"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.listMaterials(null);
    },
    enabled: !!actor && !isFetching,
  });

  const subjects = [...new Set(materials.map((m) => m.subject))];
  const recentMaterials = [...materials]
    .sort((a, b) => Number(b.uploadedAt) - Number(a.uploadedAt))
    .slice(0, 5);

  const quickActions = [
    {
      label: "Upload Material",
      description: "Add PDF, DOC, or TXT files",
      icon: Upload,
      to: "/teacher/upload",
      color: "bg-primary text-primary-foreground",
    },
    {
      label: "View Materials",
      description: "Manage uploaded content",
      icon: FileText,
      to: "/teacher/materials",
      color: "bg-secondary/20 text-secondary",
    },
    {
      label: "Settings",
      description: "Configure AI settings",
      icon: Settings,
      to: "/teacher/settings",
      color: "bg-muted text-muted-foreground",
    },
  ];

  return (
    <div className="p-6 lg:p-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-start justify-between"
      >
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Welcome back, {profile?.displayName ?? "Teacher"} 👋
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Your AI-powered teaching dashboard. Manage materials and student
            learning.
          </p>
        </div>
        <Link to="/teacher/upload" data-ocid="teacher.dashboard.upload_button">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            Upload Material
          </Button>
        </Link>
      </motion.div>

      {/* Stats */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        data-ocid="teacher.dashboard.stats"
      >
        {isLoading ? (
          <>
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
            <Skeleton className="h-28 rounded-xl" />
          </>
        ) : (
          <>
            <StatCard
              label="Total Materials"
              value={materials.length}
              icon={FileText}
              color="bg-primary/10 text-primary"
              delay={0.05}
            />
            <StatCard
              label="Subjects Covered"
              value={subjects.length}
              icon={BookOpen}
              color="bg-secondary/15 text-secondary"
              delay={0.1}
            />
            <StatCard
              label="AI Knowledge Chunks"
              value={materials.length * 12}
              icon={Brain}
              color="bg-accent/15 text-accent"
              delay={0.15}
            />
            <StatCard
              label="Student Questions"
              value="—"
              icon={MessageCircle}
              color="bg-chart-4/15 text-chart-4"
              delay={0.2}
            />
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="lg:col-span-1"
        >
          <Card className="shadow-subtle h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {quickActions.map((action) => (
                <Link
                  key={action.to}
                  to={action.to}
                  data-ocid={`teacher.dashboard.${action.label.toLowerCase().replace(/\s/g, "_")}.link`}
                >
                  <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/60 transition-smooth cursor-pointer group">
                    <div className={`p-2 rounded-lg ${action.color}`}>
                      <action.icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground group-hover:text-primary transition-colors">
                        {action.label}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {action.description}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Materials */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="lg:col-span-2"
        >
          <Card className="shadow-subtle h-full">
            <CardHeader className="pb-3 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <FileText className="h-4 w-4 text-primary" />
                Recent Materials
              </CardTitle>
              <Link to="/teacher/materials">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-muted-foreground hover:text-primary"
                  data-ocid="teacher.dashboard.view_all.link"
                >
                  View all →
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  <Skeleton className="h-14 rounded-lg" />
                  <Skeleton className="h-14 rounded-lg" />
                  <Skeleton className="h-14 rounded-lg" />
                  <Skeleton className="h-14 rounded-lg" />
                </div>
              ) : recentMaterials.length === 0 ? (
                <div
                  className="flex flex-col items-center justify-center py-10 text-center"
                  data-ocid="teacher.dashboard.materials.empty_state"
                >
                  <div className="p-3 rounded-2xl bg-muted mb-3">
                    <FileText className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <p className="text-sm font-medium text-foreground">
                    No materials yet
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Upload your first syllabus or study material
                  </p>
                  <Link to="/teacher/upload" className="mt-4">
                    <Button
                      size="sm"
                      className="gap-1.5"
                      data-ocid="teacher.dashboard.empty.upload_button"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Upload now
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {recentMaterials.map((material, i) => (
                    <div
                      key={String(material.id)}
                      className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/60 transition-smooth"
                      data-ocid={`teacher.dashboard.material.item.${i + 1}`}
                    >
                      <div className="p-1.5 rounded-lg bg-primary/10">
                        <FileText className="h-4 w-4 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">
                          {material.filename}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(
                            Number(material.uploadedAt) / 1_000_000,
                          ).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex gap-1.5 shrink-0">
                        <Badge variant="secondary" className="text-xs">
                          {material.subject}
                        </Badge>
                        <Badge
                          variant="outline"
                          className="text-xs hidden sm:flex"
                        >
                          {material.topic}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
