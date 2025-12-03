"use client";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function ToolSearch() {
  return (
    <div className="mx-auto flex w-full max-w-md items-center space-x-2">
      <Input type="text" placeholder="Search for a tool..." />
      <Button type="submit">Search</Button>
    </div>
  );
}