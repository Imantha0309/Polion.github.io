/**
 * Sample data for the dashboard UI.
 *
 * These values are intentionally separated from the real backend data
 * (Prisma/services) so the dashboard can be designed and reviewed without
 * a database connection. Once authentication and the database are wired
 * up, these constants should be replaced by data fetched from the services.
 */

export type SampleWebsiteStatus = "draft" | "published";

export interface SampleWebsite {
  id: string;
  name: string;
  templateName: string;
  status: SampleWebsiteStatus;
  lastEdited: string;
  views: number;
}

export const SAMPLE_WEBSITES: SampleWebsite[] = [
  {
    id: "site-acme-studio",
    name: "Acme Studio",
    templateName: "Developer Portfolio",
    status: "published",
    lastEdited: "2026-11-28",
    views: 1284,
  },
  {
    id: "site-nova-ui",
    name: "Nova UI",
    templateName: "UI/UX Designer Portfolio",
    status: "published",
    lastEdited: "2026-12-02",
    views: 932,
  },
  {
    id: "site-lumen-gallery",
    name: "Lumen Gallery",
    templateName: "Photographer Portfolio",
    status: "draft",
    lastEdited: "2026-12-05",
    views: 0,
  },
  {
    id: "site-campus-hub",
    name: "Campus Hub",
    templateName: "Student Portfolio",
    status: "draft",
    lastEdited: "2026-12-08",
    views: 0,
  },
  {
    id: "site-studio-north",
    name: "Studio North",
    templateName: "Freelancer Portfolio",
    status: "published",
    lastEdited: "2026-11-20",
    views: 645,
  },
];

export interface SampleTemplate {
  id: string;
  name: string;
  category: string;
}

export const FEATURED_TEMPLATES: SampleTemplate[] = [
  { id: "tpl-developer", name: "Developer Portfolio", category: "Developer" },
  { id: "tpl-uiux", name: "UI/UX Designer Portfolio", category: "Design" },
  { id: "tpl-photographer", name: "Photographer Portfolio", category: "Photography" },
  { id: "tpl-student", name: "Student Portfolio", category: "Student" },
  { id: "tpl-freelancer", name: "Freelancer Portfolio", category: "Freelancer" },
];

export interface DashboardNotification {
  id: string;
  title: string;
  description: string;
  href: string;
}

export const NOTIFICATIONS: DashboardNotification[] = [
  {
    id: "notice-template",
    title: "New template available",
    description: "The UI/UX Designer Portfolio template was added to the gallery.",
    href: "/templates",
  },
  {
    id: "notice-published",
    title: "Website published",
    description: "Acme Studio is now live at polion.dev.",
    href: "/dashboard",
  },
  {
    id: "notice-comment",
    title: "New comment",
    description: "A comment was posted on Lumen Gallery.",
    href: "/dashboard",
  },
];

export const DEMO_USER = {
  name: "Alex Morgan",
  email: "alex@polion.dev",
};

export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}
