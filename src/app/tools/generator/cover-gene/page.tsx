"use client";

// Server action handled via API endpoint
import { ToolLayout } from "@/components/tool-layout";
import { FileText, PenTool } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";

export default function CoverLetterPage() {
  return (
    <ToolLayout
      title="Cover Letter Generator"
      description="Create a professional cover letter in seconds. Download as PDF & DOCX."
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
            
            {/* Hàng 1: Tên + Vị trí */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Your Full Name</Label>
                <Input id="name" name="name" placeholder="John Doe" required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="role">Job Role</Label>
                <Input id="role" name="role" placeholder="Software Engineer" required />
              </div>
            </div>

            {/* Hàng 2: Tên công ty */}
            <div className="space-y-2">
              <Label htmlFor="company">Company Name</Label>
              <Input id="company" name="company" placeholder="Acme Corp." required />
            </div>

            {/* Hàng 3: Kinh nghiệm */}
            <div className="space-y-2">
              <Label htmlFor="experience">Key Experience / Skills</Label>
              <Textarea 
                id="experience" 
                name="experience" 
                placeholder="I have 5 years of experience in React and Node.js..." 
                className="min-h-[120px]"
                required 
              />
            </div>

          </div>
        </CardContent>
      </Card>
    </ToolLayout>
  );
}