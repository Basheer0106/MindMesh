import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";
import { UserRole } from "./backend";
import { AuthGuard } from "./components/layout/AuthGuard";
import { Layout } from "./components/layout/Layout";
import { ForumPage } from "./pages/ForumPage";
import { LandingPage } from "./pages/LandingPage";
import { RegisterPage } from "./pages/RegisterPage";
import { StudentChatPage } from "./pages/student/StudentChatPage";
import { StudentDashboardPage } from "./pages/student/StudentDashboardPage";
import { StudentYouTubePage } from "./pages/student/StudentYouTubePage";
import { TeacherDashboardPage } from "./pages/teacher/TeacherDashboardPage";
import { TeacherMaterialsPage } from "./pages/teacher/TeacherMaterialsPage";
import { TeacherSettingsPage } from "./pages/teacher/TeacherSettingsPage";
import { TeacherUploadPage } from "./pages/teacher/TeacherUploadPage";

// Teacher layout wrapper
function TeacherLayout() {
  return (
    <AuthGuard requiredRole={UserRole.teacher}>
      <Layout>
        <Outlet />
      </Layout>
    </AuthGuard>
  );
}

// Student layout wrapper
function StudentLayout() {
  return (
    <AuthGuard requiredRole={UserRole.student}>
      <Layout>
        <Outlet />
      </Layout>
    </AuthGuard>
  );
}

// Routes
const rootRoute = createRootRoute({ component: Outlet });

const landingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: LandingPage,
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/register",
  component: RegisterPage,
});

// Teacher routes
const teacherLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/teacher",
  component: TeacherLayout,
});
const teacherIndexRoute = createRoute({
  getParentRoute: () => teacherLayoutRoute,
  path: "/",
  component: TeacherDashboardPage,
});
const teacherMaterialsRoute = createRoute({
  getParentRoute: () => teacherLayoutRoute,
  path: "/materials",
  component: TeacherMaterialsPage,
});
const teacherUploadRoute = createRoute({
  getParentRoute: () => teacherLayoutRoute,
  path: "/upload",
  component: TeacherUploadPage,
});
const teacherDoubtsRoute = createRoute({
  getParentRoute: () => teacherLayoutRoute,
  path: "/doubts",
  component: ForumPage,
});
const teacherSettingsRoute = createRoute({
  getParentRoute: () => teacherLayoutRoute,
  path: "/settings",
  component: TeacherSettingsPage,
});

// Student routes
const studentLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/student",
  component: StudentLayout,
});
const studentIndexRoute = createRoute({
  getParentRoute: () => studentLayoutRoute,
  path: "/",
  component: StudentDashboardPage,
});
const studentChatRoute = createRoute({
  getParentRoute: () => studentLayoutRoute,
  path: "/chat",
  component: StudentChatPage,
});
const studentSyllabusRoute = createRoute({
  getParentRoute: () => studentLayoutRoute,
  path: "/syllabus",
  component: StudentChatPage,
});
const studentYoutubeRoute = createRoute({
  getParentRoute: () => studentLayoutRoute,
  path: "/youtube",
  component: StudentYouTubePage,
});
const studentMaterialsRoute = createRoute({
  getParentRoute: () => studentLayoutRoute,
  path: "/materials",
  component: StudentDashboardPage,
});
const studentDoubtsRoute = createRoute({
  getParentRoute: () => studentLayoutRoute,
  path: "/doubts",
  component: ForumPage,
});

const routeTree = rootRoute.addChildren([
  landingRoute,
  registerRoute,
  teacherLayoutRoute.addChildren([
    teacherIndexRoute,
    teacherMaterialsRoute,
    teacherUploadRoute,
    teacherDoubtsRoute,
    teacherSettingsRoute,
  ]),
  studentLayoutRoute.addChildren([
    studentIndexRoute,
    studentChatRoute,
    studentSyllabusRoute,
    studentYoutubeRoute,
    studentMaterialsRoute,
    studentDoubtsRoute,
  ]),
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
