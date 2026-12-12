"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  LayoutTemplate,
  MousePointerClick,
  Rocket,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: LayoutTemplate,
    title: "Templates",
    description:
      "Start from professionally designed templates and customize every page.",
  },
  {
    icon: MousePointerClick,
    title: "Drag & drop",
    description:
      "Reorder pages and sections with a smooth, intuitive drag-and-drop editor.",
  },
  {
    icon: Rocket,
    title: "Publish",
    description:
      "Publish your website and share a live URL in one click.",
  },
];

export default function MarketingPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16">
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Build beautiful portfolio websites
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          POLION is the all-in-one platform for creating, managing and
          publishing portfolio websites.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link href="/register">
            <Button size="lg">Get started</Button>
          </Link>
          <Link href="/templates">
            <Button size="lg" variant="outline">
              Browse templates
            </Button>
          </Link>
        </div>
      </motion.section>

      <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {features.map((feature, index) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card>
                <CardHeader>
                  <Icon className="h-5 w-5 text-secondary" />
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
        className="mt-16 rounded-xl border border-border bg-card p-8 text-center shadow-sm"
      >
        <h2 className="text-2xl font-semibold">Ready to start?</h2>
        <p className="mt-2 text-muted-foreground">
          Create an account and publish your first website in minutes.
        </p>
        <Link href="/register" className="mt-6 inline-flex">
          <Button size="lg">
            Create your account <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </motion.section>
    </div>
  );
}
