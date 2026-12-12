import { Overview } from "@/components/dashboard/Overview";
import { WebsiteList } from "@/components/dashboard/WebsiteList";
import { FeaturedTemplates } from "@/components/dashboard/FeaturedTemplates";
import { SAMPLE_WEBSITES, FEATURED_TEMPLATES } from "@/data/dashboard";

/**
 * The dashboard currently renders the sample dataset from `@/data/dashboard`
 * so the UI can be designed without a database connection.
 */
export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <Overview websites={SAMPLE_WEBSITES} />
      <WebsiteList websites={SAMPLE_WEBSITES} />
      <FeaturedTemplates templates={FEATURED_TEMPLATES} />
    </div>
  );
}
