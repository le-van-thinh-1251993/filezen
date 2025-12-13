"use client";
 import { ToolLayout } from "@/components/tool-layout";
 import { Wand2 } from "lucide-react";
 import { Label } from "@/components/ui/label";
 import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
 import { Card, CardContent } from "@/components/ui/card";
 import ImagePreview from "@/features/image/components/ImagePreview";
 import { useLanguage } from "@/components/language-context";
 
 export default function EditImagePage() {
   const { t } = useLanguage();
   return (
     <ToolLayout
       title={t['tools.image.edit.title'] || 'Edit Image'}
       description={t['tools.image.edit.description'] || 'Rotate, flip, and apply filters to your images.'}
       detailedDescription={t['tools.image.edit.detailedDescription'] || ''}
      actionEndpoint="/api/image/edit"
       accept={{ "image/*": [".png", ".jpg", ".jpeg"] }}
       multiple={false}
       submitButtonText={t['tools.image.edit.submit'] || 'Apply Changes'}
       submitButtonIcon={Wand2}
     >
      <Card>
        <CardContent className="p-6 space-y-6">
          <ImagePreview src={undefined} />
           {/* Rotate Options */}
           <div className="space-y-3">
             <Label className="text-base font-semibold">Rotate</Label>
             <RadioGroup defaultValue="0" name="rotate" className="flex flex-wrap gap-x-6 gap-y-3">
               <div className="flex items-center space-x-2">
                 <RadioGroupItem value="0" id="rotate-0" />
                 <Label htmlFor="rotate-0" className="cursor-pointer">0°</Label>
               </div>
               <div className="flex items-center space-x-2">
                 <RadioGroupItem value="90" id="rotate-90" />
                 <Label htmlFor="rotate-90" className="cursor-pointer">90°</Label>
               </div>
               <div className="flex items-center space-x-2">
                 <RadioGroupItem value="180" id="rotate-180" />
                 <Label htmlFor="rotate-180" className="cursor-pointer">180°</Label>
               </div>
               <div className="flex items-center space-x-2">
                 <RadioGroupItem value="270" id="rotate-270" />
                 <Label htmlFor="rotate-270" className="cursor-pointer">270°</Label>
               </div>
             </RadioGroup>
           </div>
           {/* Flip Options */}
           <div className="space-y-3">
             <Label className="text-base font-semibold">Flip</Label>
             <RadioGroup defaultValue="none" name="flip" className="flex flex-wrap gap-x-6 gap-y-3">
               <div className="flex items-center space-x-2">
                 <RadioGroupItem value="none" id="flip-none" />
                 <Label htmlFor="flip-none" className="cursor-pointer">None</Label>
               </div>
               <div className="flex items-center space-x-2">
                 <RadioGroupItem value="horizontal" id="flip-horizontal" />
                 <Label htmlFor="flip-horizontal" className="cursor-pointer">Horizontal</Label>
               </div>
               <div className="flex items-center space-x-2">
                 <RadioGroupItem value="vertical" id="flip-vertical" />
                 <Label htmlFor="flip-vertical" className="cursor-pointer">Vertical</Label>
               </div>
             </RadioGroup>
           </div>
         </CardContent>
       </Card>
     </ToolLayout>
   );
 }
