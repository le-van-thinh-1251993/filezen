"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tool } from "@/lib/types";

interface ToolCardProps {
  tool: Tool;
}

export function ToolCard({ tool }: ToolCardProps) {
  const { slug, title, description, Icon, isPremium } = tool;

  return (
    <Link href={`/tools/${slug}`} className="group block h-full">
      <Card className="h-full transition-all duration-200 group-hover:border-primary group-hover:shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="p-3 bg-muted rounded-lg">
              <Icon className="h-6 w-6 text-primary" />
            </div>
            {isPremium && <Lock className="h-5 w-5 text-yellow-500" />}
          </div>
          <CardTitle className="pt-4">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
}