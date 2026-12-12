import { listTemplates } from "@/services/templateService";
import { TemplateGallery } from "@/components/templates/TemplateGallery";

export default async function TemplatesPage() {
  const templates = await listTemplates();
  return <TemplateGallery templates={templates} />;
}
