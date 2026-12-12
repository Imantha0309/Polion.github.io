import Link from "next/link";
import { FileText, Globe, MoreHorizontal } from "lucide-react";
import type { SampleWebsite } from "@/data/dashboard";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DropdownMenu, MenuItemLink } from "@/components/ui/dropdown";

interface WebsiteCardProps {
  website: SampleWebsite;
}

export function WebsiteCard({ website }: WebsiteCardProps) {
  const StatusIcon = website.status === "published" ? Globe : FileText;

  return (
    <Card className="flex h-full flex-col transition-shadow hover:shadow-md">
      <div className="border-b border-border px-4 pt-4">
        <div className="flex h-24 items-center justify-center rounded-lg border border-border bg-muted">
          <StatusIcon className="h-8 w-8 text-secondary" />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{website.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {website.templateName}
            </p>
          </div>
          {website.status === "published" ? (
            <Badge variant="accent">Published</Badge>
          ) : (
            <Badge variant="secondary">Draft</Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Edited {website.lastEdited}
        </p>
        <div className="mt-auto flex items-center gap-2 pt-2">
          <Button size="sm" variant="outline" asChild>
            <Link href={`/editor/${website.id}`}>Edit</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href={`/preview/${website.id}`}>Preview</Link>
          </Button>
          <div className="ml-auto">
            <DropdownMenu
              trigger={<MoreHorizontal className="h-4 w-4 text-muted-foreground" />}
            >
              <MenuItemLink href={`/editor/${website.id}`}>Edit</MenuItemLink>
              <MenuItemLink href={`/preview/${website.id}`}>Preview</MenuItemLink>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </Card>
  );
}
