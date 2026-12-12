"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FolderOpen,
  LayoutDashboard,
  LayoutTemplate,
  Settings,
  X,
} from "lucide-react";
import { DASHBOARD_NAV_ITEMS } from "@/lib/constants";
import { useDashboardStore } from "@/store/dashboard";
import { cn } from "@/lib/utils";

const navIcons: Record<string, typeof LayoutDashboard> = {
  "/dashboard": LayoutDashboard,
  "/templates": LayoutTemplate,
  "/assets": FolderOpen,
  "/settings": Settings,
};

function isActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") {
    return pathname.startsWith("/dashboard");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="space-y-1 p-3">
      {DASHBOARD_NAV_ITEMS.map((item) => {
        const Icon = navIcons[item.href] ?? LayoutDashboard;
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.label}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "relative flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-3b3b5e text-f4f0eb before:absolute before:left-0 before:top-1/2 before:h-4 before:w-0.5 before:-translate-y-1/2 before:rounded-full before:bg-d5b0b0"
                : "text-f4f0eb/70 hover:bg-3b3b5e hover:text-f4f0eb"
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarHeader({ onClose }: { onClose?: () => void }) {
  return (
    <div className="flex h-16 items-center justify-between border-b border-3b3b5e px-6">
      <span className="text-lg font-semibold tracking-tight text-f4f0eb">
        POLION
      </span>
      {onClose ? (
        <button
          type="button"
          onClick={onClose}
          aria-label="Close navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-md text-f4f0eb/70 transition-colors hover:bg-3b3b5e hover:text-f4f0eb"
        >
          <X className="h-4 w-4" />
        </button>
      ) : null}
    </div>
  );
}

export function Sidebar() {
  const sidebarOpen = useDashboardStore((state) => state.sidebarOpen);
  const setSidebarOpen = useDashboardStore((state) => state.setSidebarOpen);

  return (
    <>
      <aside className="hidden w-60 shrink-0 border-r border-3b3b5e bg-1a1d46 text-f4f0eb md:block">
        <SidebarHeader />
        <SidebarNav />
      </aside>
      {sidebarOpen ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-1a1d46/60"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="absolute left-0 top-0 flex h-full w-64 flex-col border-r border-3b3b5e bg-1a1d46 p-4 text-f4f0eb shadow-xl">
            <SidebarHeader onClose={() => setSidebarOpen(false)} />
            <SidebarNav onNavigate={() => setSidebarOpen(false)} />
          </aside>
        </div>
      ) : null}
    </>
  );
}
