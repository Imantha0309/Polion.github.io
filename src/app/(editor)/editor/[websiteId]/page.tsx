import { getWebsite } from "@/services/websiteService";
import { EmptyState } from "@/components/ui/empty-state";
import { EditorCanvas } from "@/components/editor/EditorCanvas";

interface EditorPageProps {
  params: Promise<{ websiteId: string }>;
}

export default async function EditorPage({ params }: EditorPageProps) {
  const { websiteId } = await params;
  const website = await getWebsite(websiteId);
  if (!website) {
    return (
      <EmptyState
        title="Website not found"
        description="The website you are looking for does not exist."
      />
    );
  }
  return <EditorCanvas website={website} />;
}
