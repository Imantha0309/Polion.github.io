export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/templates", label: "Templates" },
  { href: "/login", label: "Login" },
  { href: "/register", label: "Sign up" },
] as const;

export const DASHBOARD_NAV_ITEMS = [
  { href: "/dashboard", label: "Overview" },
  { href: "/dashboard", label: "My Websites" },
  { href: "/templates", label: "Templates" },
  { href: "/assets", label: "Assets" },
  { href: "/settings", label: "Settings" },
] as const;

/**
 * Placeholder owner id until authentication is wired up.
 * Pages use it to scope "my websites".
 */
export const DEMO_OWNER_ID = "demo-user";
