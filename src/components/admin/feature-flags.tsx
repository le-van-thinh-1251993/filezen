"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-context";

// Mock feature flags - would come from database/API
const defaultFeatures = [
  {
    key: "enable_pdf_merge",
    name: "PDF Merge",
    description: "Allow users to merge multiple PDF files",
    enabled: true,
    scope: "global",
  },
  {
    key: "enable_compress",
    name: "File Compression",
    description: "Enable file compression tools",
    enabled: true,
    scope: "global",
  },
  {
    key: "enable_ai_tools",
    name: "AI Tools",
    description: "Enable AI-powered features",
    enabled: false,
    scope: "admin",
  },
  {
    key: "enable_guest_upload",
    name: "Guest Upload",
    description: "Allow unauthenticated users to upload files",
    enabled: true,
    scope: "global",
  },
];

export function FeatureFlags() {
  const { t } = useLanguage();
  
  const handleToggle = async (key: string, enabled: boolean) => {
    // API call would go here
    toast.success(`Feature ${key} ${enabled ? "enabled" : "disabled"}`);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t["admin.features.title"] || "Feature Flags"}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {defaultFeatures.map((feature) => (
            <div
              key={feature.key}
              className="flex items-center justify-between p-4 border rounded-lg"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Label htmlFor={feature.key} className="font-semibold">
                    {feature.name}
                  </Label>
                  <span className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                    {feature.scope}
                  </span>
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  {feature.description}
                </p>
              </div>
              <Switch
                id={feature.key}
                checked={feature.enabled}
                onCheckedChange={(checked) => handleToggle(feature.key, checked)}
              />
            </div>
          ))}
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-6">
          {t["admin.features.note"] || "Note: Feature flags require API implementation and database storage."}
        </p>
      </CardContent>
    </Card>
  );
}






