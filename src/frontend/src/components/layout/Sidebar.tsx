import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BookOpen,
  Bot,
  FileText,
  LayoutDashboard,
  MessageSquare,
  PanelLeftClose,
  PanelLeftOpen,
  Upload,
  Youtube,
} from "lucide-react";
import type { ReactNode } from "react";
import { UserRole } from "../../backend";
import { useProfile } from "../../hooks/use-profile";
import { useAppStore } from "../../store/app-store";

interface NavItem {
  label: string;
  path: string;
  icon: ReactNode;
}

const teacherNav: NavItem[] = [
  { label: "Dashboard", path: "/teacher", icon: <LayoutDashboard size={18} /> },
  {
    label: "Materials",
    path: "/teacher/materials",
    icon: <Upload size={18} />,
  },
  {
    label: "Doubt Forum",
    path: "/teacher/doubts",
    icon: <MessageSquare size={18} />,
  },
];

const studentNav: NavItem[] = [
  { label: "Dashboard", path: "/student", icon: <LayoutDashboard size={18} /> },
  { label: "AI Tutor", path: "/student/chat", icon: <Bot size={18} /> },
  {
    label: "Syllabus Mode",
    path: "/student/syllabus",
    icon: <BookOpen size={18} />,
  },
  {
    label: "YouTube Mode",
    path: "/student/youtube",
    icon: <Youtube size={18} />,
  },
  {
    label: "Materials",
    path: "/student/materials",
    icon: <FileText size={18} />,
  },
  {
    label: "Doubt Forum",
    path: "/student/doubts",
    icon: <MessageSquare size={18} />,
  },
];

export function Sidebar() {
  const { profile } = useProfile();
  const { sidebarOpen, setSidebarOpen } = useAppStore();
  const router = useRouterState();
  const currentPath = router.location.pathname;

  const navItems = profile?.role === UserRole.teacher ? teacherNav : studentNav;

  return (
    <aside
      className={cn(
        "flex flex-col h-full bg-sidebar border-r border-sidebar-border transition-smooth",
        sidebarOpen ? "w-56" : "w-14",
      )}
    >
      {/* Logo */}
      <div className="flex h-14 items-center gap-2.5 px-3 border-b border-sidebar-border">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary">
          <Bot size={16} className="text-primary-foreground" />
        </div>
        {sidebarOpen && (
          <span className="font-display font-bold text-base text-sidebar-foreground truncate">
            MindMesh
          </span>
        )}
        <button
          type="button"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className={cn(
            "ml-auto p-1 rounded-md text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent transition-smooth",
            !sidebarOpen && "mx-auto",
          )}
          aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          data-ocid="sidebar.toggle"
        >
          {sidebarOpen ? (
            <PanelLeftClose size={16} />
          ) : (
            <PanelLeftOpen size={16} />
          )}
        </button>
      </div>

      {/* Role badge */}
      {sidebarOpen && profile && (
        <div className="px-3 py-2 border-b border-sidebar-border">
          <span className="inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-primary/10 text-primary capitalize">
            {profile.role}
          </span>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {navItems.map((item) => {
          const isActive =
            item.path === "/teacher" || item.path === "/student"
              ? currentPath === item.path
              : currentPath.startsWith(item.path);
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-smooth",
                isActive
                  ? "bg-sidebar-primary text-sidebar-primary-foreground font-medium"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
              data-ocid={`sidebar.${item.label.toLowerCase().replace(/\s+/g, "_")}.link`}
            >
              <span className="shrink-0">{item.icon}</span>
              {sidebarOpen && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
