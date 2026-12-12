import Link from "next/link";
import { DEMO_USER, getGreeting, type SampleWebsite } from "@/data/dashboard";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface OverviewProps {
  websites: SampleWebsite[];
}

export function Overview({ websites }: OverviewProps) {
  const totalWebsites = websites.length;
  const publishedWebsites = websites.filter(
    (website) => website.status === "published"
  ).length;
  const draftWebsites = totalWebsites - publishedWebsites;
  const totalViews = websites.reduce(
    (sum, website) => sum + website.views,
    0
  );

  const stats = [
    { label: "Total Websites", value: totalWebsites },
    { label: "Published Websites", value: publishedWebsites },
    { label: "Draft Websites", value: draftWebsites },
    { label: "Total Views", value: totalViews },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {getGreeting()}, {DEMO_USER.name}
          </h1>
          <p className="text-sm text-muted-foreground">
            Ready to create something amazing?
          </p>
        </div>
        <div className="flex gap-2">
          <Button size="lg" asChild>
            <Link href="/editor">Create New Portfolio</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/templates">Explore Templates</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="transition-shadow hover:shadow-md">
            <CardHeader>
              <CardTitle className="text-sm font-medium">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
