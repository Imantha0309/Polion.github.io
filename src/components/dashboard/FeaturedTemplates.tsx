import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import type { SampleTemplate } from "@/data/dashboard";

interface FeaturedTemplatesProps {
  templates: SampleTemplate[];
}

export function FeaturedTemplates({ templates }: FeaturedTemplatesProps) {
  if (templates.length === 0) {
    return (
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">
            Featured Templates
          </h2>
          <p className="text-sm text-muted-foreground">
            Hand-crafted starting points for your next portfolio.
          </p>
        </div>
        <EmptyState
          title="No templates available"
          description="Templates will appear here once they are added."
        />
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold tracking-tight">
          Featured Templates
        </h2>
        <p className="text-sm text-muted-foreground">
          Hand-crafted starting points for your next portfolio.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {templates.map((template) => (
          <TemplatePreviewCard key={template.id} template={template} />
        ))}
      </div>
    </section>
  );
}

interface TemplatePreviewCardProps {
  template: SampleTemplate;
}

function TemplatePreviewCard({ template }: TemplatePreviewCardProps) {
  return (
    <Card className="flex h-full flex-col transition-shadow hover:shadow-md">
      <CardContent>
        <div className="flex h-32 flex-col gap-2 rounded-lg border border-border bg-muted p-4">
          <div className="h-3 w-1/2 rounded bg-accent" />
          <div className="h-3 w-2/3 rounded bg-card" />
          <div className="h-16 w-full rounded bg-card" />
          <div className="h-8 w-1/3 rounded bg-secondary/20" />
        </div>
        <div className="mt-4 flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-medium">{template.name}</p>
            <p className="text-xs text-muted-foreground">{template.category}</p>
          </div>
          <Badge variant="accent">{template.category}</Badge>
        </div>
      </CardContent>
      <CardFooter>
        <div className="flex w-full gap-2">
          <Button size="sm" variant="outline" asChild>
            <Link href="/templates">Preview</Link>
          </Button>
          <Button size="sm" asChild>
            <Link href={`/editor/${template.id}`}>Use Template</Link>
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
}
