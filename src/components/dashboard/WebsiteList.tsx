"use client";

import Link from "next/link";
import { FileText, Globe, LayoutGrid, List } from "lucide-react";
import { motion } from "framer-motion";
import { useDashboardStore } from "@/store/dashboard";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { WebsiteCard } from "./WebsiteCard";
import type { SampleWebsite } from "@/data/dashboard";

interface WebsiteListProps {
  websites: SampleWebsite[];
}

const statusFilters = [
  { value: "all", label: "All" },
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
] as const;

export function WebsiteList({ websites }: WebsiteListProps) {
  const searchQuery = useDashboardStore((state) => state.searchQuery);
  const statusFilter = useDashboardStore((state) => state.statusFilter);
  const viewMode = useDashboardStore((state) => state.viewMode);
  const setStatusFilter = useDashboardStore((state) => state.setStatusFilter);
  const setViewMode = useDashboardStore((state) => state.setViewMode);

  const query = searchQuery.trim().toLowerCase();
  const filtered = websites.filter((website) => {
    const matchesStatus =
      statusFilter === "all" || website.status === statusFilter;
    const matchesQuery =
      query === "" ||
      website.name.toLowerCase().includes(query) ||
      website.templateName.toLowerCase().includes(query);
    return matchesStatus && matchesQuery;
  });

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">My Websites</h2>
          <p className="text-sm text-muted-foreground">
            Websites you have created in this workspace.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div
            className="flex items-center gap-1 rounded-md border p-0.5"
            role="group"
            aria-label="Status filter"
          >
            {statusFilters.map((filter) => {
              const active = statusFilter === filter.value;
              return (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setStatusFilter(filter.value)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-md px-2.5 py-1 text-xs font-medium transition-colors",
                    active
                      ? "bg-secondary text-secondary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {filter.label}
                </button>
              );
            })}
          </div>
          <div
            className="flex items-center gap-1 rounded-md border p-0.5"
            role="group"
            aria-label="View mode"
          >
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-pressed={viewMode === "grid"}
              aria-label="Grid view"
              className={cn(
                "rounded-md p-1 transition-colors",
                viewMode === "grid"
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-pressed={viewMode === "list"}
              aria-label="List view"
              className={cn(
                "rounded-md p-1 transition-colors",
                viewMode === "list"
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {websites.length === 0 ? (
        <EmptyState
          title="No websites yet"
          description="Create your first portfolio from the template gallery."
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No websites found"
          description="Try a different search or status filter."
        />
      ) : viewMode === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((website, index) => (
            <motion.div
              key={website.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: Math.min(index * 0.04, 0.2) }}
            >
              <WebsiteCard website={website} />
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((website) => (
            <WebsiteRow key={website.id} website={website} />
          ))}
        </div>
      )}
    </section>
  );
}

function WebsiteRow({ website }: { website: SampleWebsite }) {
  return (
    <Card>
      <div className="flex flex-wrap items-center gap-4 p-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border bg-muted text-secondary">
            {website.status === "published" ? (
              <Globe className="h-5 w-5" />
            ) : (
              <FileText className="h-5 w-5" />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{website.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {website.templateName}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 text-sm">
          {website.status === "published" ? (
            <Badge variant="accent">Published</Badge>
          ) : (
            <Badge variant="secondary">Draft</Badge>
          )}
          <span className="text-xs text-muted-foreground">
            Edited {website.lastEdited}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" asChild>
            <Link href={`/editor/${website.id}`}>Edit</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href={`/preview/${website.id}`}>Preview</Link>
          </Button>
        </div>
      </div>
    </Card>
  );
}
