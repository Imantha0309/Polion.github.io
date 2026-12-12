"use client";

import { Fragment } from "react";
import { usePathname } from "next/navigation";
import { Bell, ChevronRight, CircleHelp, Menu, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { DropdownMenu, MenuItemLink } from "@/components/ui/dropdown";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { NOTIFICATIONS, DEMO_USER } from "@/data/dashboard";
import { useDashboardStore } from "@/store/dashboard";

const crumbNames: Record<string, string> = {
  dashboard: "Dashboard",
  templates: "Templates",
  editor: "Editor",
  preview: "Preview",
  assets: "Assets",
  settings: "Settings",
};

function getCrumbs(pathname: string): string[] {
  return pathname
    .split("/")
    .filter(Boolean)
    .map((segment) => crumbNames[segment] ?? segment);
}

export function TopNav() {
  const pathname = usePathname();
  const setSidebarOpen = useDashboardStore((state) => state.setSidebarOpen);
  const searchQuery = useDashboardStore((state) => state.searchQuery);
  const setSearchQuery = useDashboardStore((state) => state.setSearchQuery);

  const crumbs = getCrumbs(pathname);

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur">
      <div className="flex h-14 items-center gap-4 px-4 md:px-6">
        <button
          type="button"
          onClick={() => setSidebarOpen(true)}
          aria-label="Open navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-muted md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav
          aria-label="Breadcrumb"
          className="hidden items-center gap-1.5 text-sm text-muted-foreground md:flex"
        >
          {crumbs.map((crumb, index) => (
            <Fragment key={`${crumb}-${index}`}>
              {index > 0 ? <ChevronRight className="h-3 w-3" /> : null}
              <span
                className={
                  index === crumbs.length - 1
                    ? "font-medium text-foreground"
                    : undefined
                }
              >
                {crumb}
              </span>
            </Fragment>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <div className="relative w-36 sm:w-56">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search websites"
              aria-label="Search websites"
              className="pl-8"
            />
          </div>

          <ThemeToggle />

          <DropdownMenu
            trigger={<Bell className="h-4 w-4" />}
            align="right"
          >
            <div className="px-2 pb-1 pt-1 text-xs font-semibold">
              Notifications
            </div>
            {NOTIFICATIONS.map((notification) => (
              <div
                key={notification.id}
                className="flex flex-col gap-0.5 px-2 py-1.5"
              >
                <span className="text-sm font-medium">
                  {notification.title}
                </span>
                <span className="text-xs text-muted-foreground">
                  {notification.description}
                </span>
              </div>
            ))}
            <div className="my-1 border-t border-border" />
            <MenuItemLink href="/templates">Browse templates</MenuItemLink>
          </DropdownMenu>

          <DropdownMenu
            trigger={<CircleHelp className="h-4 w-4" />}
            align="right"
          >
            <div className="px-2 pb-1 pt-1 text-xs font-semibold">
              Help
            </div>
            <div className="px-2 py-1.5 text-xs text-muted-foreground">
              Need a hand? Open the template gallery.
            </div>
            <MenuItemLink href="/templates">Browse templates</MenuItemLink>
          </DropdownMenu>

          <DropdownMenu
            trigger={
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                AM
              </span>
            }
            align="right"
          >
            <div className="flex flex-col gap-0.5 px-2 py-1.5">
              <span className="text-sm font-medium">{DEMO_USER.name}</span>
              <span className="text-xs text-muted-foreground">
                {DEMO_USER.email}
              </span>
            </div>
            <MenuItemLink href="/settings">Settings</MenuItemLink>
            <MenuItemLink href="/login">Sign out</MenuItemLink>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
