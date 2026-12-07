"use client";

import { ReactNode } from "react";
import { MoonWitnessProvider } from "@moonwitness/ui";

interface MoonWitnessProviderWrapperProps {
  children: ReactNode;
}

/**
 * Client boundary wrapper for MoonWitnessProvider.
 * The upstream @moonwitness/ui package's provider chain (ThemeProvider → PixelFxProvider)
 * lacks a top-level "use client" directive on its barrel exports, so we wrap it here
 * to safely use it from server components.
 */
export function MoonWitnessProviderWrapper({ children }: MoonWitnessProviderWrapperProps) {
  return (
    <MoonWitnessProvider mode="dark" skin="moonwitness-ink">
      {children}
    </MoonWitnessProvider>
  );
}
