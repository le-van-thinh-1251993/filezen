"use client";

// Server action handled via API endpoint
import { ToolLayout } from "@/components/tool-layout";
import { PenTool } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

export default function CoverLetterPage() {
  return (
    <ToolLayout
      title="Cover Letter Generator"
      description="Create a professional cover letter in seconds. Download as PDF."
      actionEndpoint="/api/pdf/generate-cover"
      accept={{}} // Không cần file
      multiple={false}
      submitButtonText="Generate Document"
      submitButtonIcon={PenTool}
    >
      {/* This file was already fixed in a previous step, but I'm including it for completeness as requested. */}
      {/* No changes needed here as it already uses the Card component. */}
      <Card>
        <CardContent className="p-6">
          <div className="grid gap-6">
            {/* Row 1: Basic identity */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Your Full Name</Label>
                <Input id="name" name="name" placeholder="John Doe" required autoComplete="name" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="position">Target Position</Label>
                <Input id="position" name="position" placeholder="Software Engineer" required autoComplete="organization-title" />
              </div>
            </div>

            {/* Row 2: Contact */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" name="email" type="email" placeholder="you@example.com" required autoComplete="email" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" name="phone" type="tel" placeholder="(+84) 090-xxx-xxxx" required autoComplete="tel" />
              </div>
            </div>

            {/* Row 3: Company */}
            <div className="space-y-2">
              <Label htmlFor="company">Company Name</Label>
              <Input id="company" name="company" placeholder="Acme Corp." required autoComplete="organization" />
            </div>

            {/* Row 4: Content */}
            <div className="space-y-2">
              <Label htmlFor="content">Body / Key Experience</Label>
              <Textarea
                id="content"
                name="content"
                placeholder="I have 5 years of experience in React and Node.js..."
                className="min-h-[140px]"
                required
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </ToolLayout>
  );
}