"use client";

import { Zap, Heart, Shield } from "lucide-react";
import { useLanguage } from "@/components/language-context";

const features = [
  {
    icon: Zap,
    titleKey: "landing.why.fast.title",
    title: "Fast",
    descriptionKey: "landing.why.fast.description",
    description: "Optimized processing. No waiting screens.",
  },
  {
    icon: Heart,
    titleKey: "landing.why.calm.title",
    title: "Calm",
    descriptionKey: "landing.why.calm.description",
    description: "Clean interface. No ads screaming at you.",
  },
  {
    icon: Shield,
    titleKey: "landing.why.safe.title",
    title: "Safe",
    descriptionKey: "landing.why.safe.description",
    description: "Files auto-deleted after processing.",
  },
];

export function WhyFilezen() {
  const { t } = useLanguage();

  return (
    <section className="py-16 md:py-24 px-4 bg-slate-50 dark:bg-slate-900/50">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          {features.map((feature) => {
            const Icon = feature.icon;
            const title = feature.titleKey ? (t[feature.titleKey] || feature.title) : feature.title;
            const description = feature.descriptionKey 
              ? (t[feature.descriptionKey] || feature.description) 
              : feature.description;

            return (
              <div 
                key={feature.titleKey}
                className="text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 mb-6">
                  <Icon className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-3">
                  {title}
                </h3>
                <p className="text-muted-foreground leading-relaxed">
                  {description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}


