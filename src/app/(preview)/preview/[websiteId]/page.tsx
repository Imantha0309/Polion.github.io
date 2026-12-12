import { getWebsite } from "@/services/websiteService";
import { EmptyState } from "@/components/ui/empty-state";
import { WebsitePreview } from "@/components/preview/WebsitePreview";

interface PreviewPageProps {
  params: Promise<{ websiteId: string }>;
}

export default async function PreviewPage({ params }: PreviewPageProps) {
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
  return <WebsitePreview website={website} />;
}
