"use client";

import { useState } from "react";
import type { Website } from "@/types";

interface WebsitePreviewProps {
  website: Website;
}

export function WebsitePreview({ website }: WebsitePreviewProps) {
  const pages = website.pages ?? [];
  const [activePageId, setActivePageId] = useState<string | null>(null);
  const activePage = pages.find((page) => page.id === activePageId) ?? pages[0];

  return (
    <div className="overflow-hidden rounded-lg border border-border bg-card shadow-sm">
      <div className="flex items-center justify-between border-b border-border p-4">
        <div>
          <h2 className="font-semibold">{website.name}</h2>
          {website.domain ? (
            <p className="text-xs text-muted-foreground">{website.domain}</p>
          ) : null}
        </div>
      </div>
      <div className="flex">
        <nav className="w-40 border-r border-border bg-muted/30 p-3">
          <ul className="space-y-1">
            {pages.map((page) => (
              <li key={page.id}>
                <button
                  type="button"
                  onClick={() => setActivePageId(page.id)}
                  className={`w-full rounded-md px-2 py-1 text-left text-sm transition-colors ${
                    activePage?.id === page.id
                      ? "bg-accent font-medium text-accent-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  {page.title}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex-1 p-6">
          {activePage ? (
            <div>
              <h3 className="text-lg font-semibold">{activePage.title}</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">
                {activePage.content || "No content"}
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              This website has no pages yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
