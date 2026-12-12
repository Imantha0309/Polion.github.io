import type { Template } from "@/types";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface TemplateCardProps {
  template: Template;
}

export function TemplateCard({ template }: TemplateCardProps) {
  return (
    <Card className="transition-shadow hover:shadow-md">
      <CardHeader>
        <CardTitle>{template.name}</CardTitle>
        <CardDescription>{template.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <img
          src={template.preview}
          alt={template.name}
          className="h-40 w-full rounded-md border border-border object-cover"
        />
        <div className="mt-3 flex items-center justify-between">
          <Badge variant="accent">{template.category}</Badge>
          <a
            href={`/editor/${template.id}`}
            className="text-sm font-medium text-secondary underline-offset-4 transition-colors hover:text-primary hover:underline"
          >
            Open
          </a>
        </div>
      </CardContent>
    </Card>
  );
}
