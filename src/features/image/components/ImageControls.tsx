"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Lock, Unlock } from "lucide-react";

type Props = {
  width: string;
  height: string;
  isLocked: boolean;
  onWidthChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onHeightChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onToggleLock: () => void;
};

export default function ImageControls({ width, height, isLocked, onWidthChange, onHeightChange, onToggleLock }: Props) {
  return (
    <div>
      <div className="flex items-center gap-4">
        <div className="flex-1 space-y-2">
          <Label htmlFor="width" className="text-base font-semibold">Width (px)</Label>
          <Input id="width" name="width" type="number" placeholder="1920" className="h-12 text-lg" required value={width} onChange={onWidthChange} />
        </div>

        <div className="pt-8">
          <Button variant="ghost" size="icon" onClick={onToggleLock} className="h-12 w-12" aria-label="Toggle aspect ratio lock">
            {isLocked ? <Lock className="h-6 w-6" /> : <Unlock className="h-6 w-6" />}
          </Button>
        </div>

        <div className="flex-1 space-y-2">
          <Label htmlFor="height" className="text-base font-semibold">Height (px)</Label>
          <Input id="height" name="height" type="number" placeholder="1080" className="h-12 text-lg" required value={height} onChange={onHeightChange} />
        </div>
      </div>
    </div>
  );
}
