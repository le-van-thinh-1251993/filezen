"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight, Upload } from "lucide-react";
import Link from "next/link";
import { useLanguage } from "@/components/language-context";

export function HeroSection() {
  const { t } = useLanguage();

  return (
    <section className="text-center py-16 md:py-24 px-4">
      <h1 className="text-4xl md:text-5xl lg:text-6xl font-black tracking-tighter text-foreground mb-6">
        {t['landing.hero.slogan'] || 'Handle files. Stay zen.'}
      </h1>
      <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto font-medium mb-10">
        {t['landing.hero.subtitle'] || 'Convert, compress, merge, and edit your files — fast, clean, no stress.'}
      </p>
      
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-8">
        <Link href="/tools">
          <Button 
            size="lg" 
            className="text-lg px-8 py-6 h-auto font-semibold rounded-full"
          >
            <Upload className="mr-2 h-5 w-5" />
            {t['landing.hero.cta.select'] || 'Select files'}
          </Button>
        </Link>
        <Link href="/tools/pdf/merge-pdf">
          <Button 
            size="lg" 
            variant="outline"
            className="text-lg px-8 py-6 h-auto font-semibold rounded-full"
          >
            {t['landing.hero.cta.try'] || 'Try PDF tools'}
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </Link>
      </div>

      <p className="text-sm text-muted-foreground">
        {t['landing.hero.trust'] || 'No signup required • Free tools • Secure processing'}
      </p>
    </section>
  );
}


