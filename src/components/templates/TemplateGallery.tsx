import type { Template } from "@/types";
import { EmptyState } from "@/components/ui/empty-state";
import { TemplateCard } from "./TemplateCard";

interface TemplateGalleryProps {
  templates: Template[];
}

export function TemplateGallery({ templates }: TemplateGalleryProps) {
  if (templates.length === 0) {
    return (
      <EmptyState
        title="No templates available"
        description="Templates will appear here once they are added."
      />
    );
  }

  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {templates.map((template) => (
        <TemplateCard key={template.id} template={template} />
      ))}
    </div>
  );
}
