"use client";

import React from "react";
import { MainNav as MainNavComponent } from "@/components/main-nav";

// Wrapper: Delegate to canonical component at `src/components/main-nav.tsx`
export function MainNav() {
  return <MainNavComponent />;
}