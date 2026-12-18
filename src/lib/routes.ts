import type { Page, AdminPage } from "@/lib/types";

export const PAGE_PATHS: Record<Page, string> = {
  landing: "/",
  auth: "/auth",
  "admin-auth": "/admin/login",
  onboarding: "/onboarding",
  availability: "/availability",
  dashboard: "/dashboard",
  calendar: "/calendar",
  subjects: "/subjects",
  library: "/library",
  quiz: "/quiz",
  diagnostic: "/diagnostic",
  progress: "/progress",
  assistant: "/assistant",
  studyverify: "/studyverify",
  messages: "/messages",
  reviews: "/reviews",
  settings: "/settings",
};

export const ADMIN_PATHS: Record<AdminPage, string> = {
  "admin-dashboard": "/admin",
  "admin-users": "/admin/users",
  "admin-subjects": "/admin/subjects",
  "admin-resources": "/admin/resources",
  "admin-quiz": "/admin/quiz",
  "admin-orientation": "/admin/orientation",
  "admin-ai": "/admin/ai",
  "admin-messages": "/admin/messages",
  "admin-reviews": "/admin/reviews",
  "admin-profile": "/admin/profile",
};

export function pageFromPath(pathname: string): Page {
  const hit = (Object.entries(PAGE_PATHS) as [Page, string][]).find(
    ([, p]) => p !== "/" && pathname.startsWith(p)
  );
  return hit ? hit[0] : "dashboard";
}

export function adminPageFromPath(pathname: string): AdminPage {
  const hit = (Object.entries(ADMIN_PATHS) as [AdminPage, string][])
    .filter(([, p]) => p !== "/admin")
    .find(([, p]) => pathname.startsWith(p));
  return hit ? hit[0] : "admin-dashboard";
}
