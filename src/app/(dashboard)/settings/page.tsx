import { DEMO_USER } from "@/data/dashboard";

export default function SettingsPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Manage your workspace preferences.
        </p>
      </div>
      <div className="rounded-lg border bg-card p-6 text-sm text-muted-foreground">
        Signed in as {DEMO_USER.name} ({DEMO_USER.email})
      </div>
    </div>
  );
}
