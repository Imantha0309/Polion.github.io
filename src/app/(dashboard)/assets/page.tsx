import { EmptyState } from "@/components/ui/empty-state";

export default function AssetsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Assets</h1>
        <p className="text-sm text-muted-foreground">
          Files and media for your websites.
        </p>
      </div>
      <EmptyState
        title="No assets yet"
        description="Upload images, logos, and other assets to use across your websites."
      />
    </div>
  );
}
