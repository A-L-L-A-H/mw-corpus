"use client"

import dynamic from "next/dynamic"
import { SidraLayout } from "@/components/sidra-layout"

const CorpusApp = dynamic(() => import("@/corpus-app"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-svh items-center justify-center bg-background text-sm text-muted-foreground">
      Loading corpus…
    </div>
  ),
})

/**
 * The corpus workspace lives inside the shared MoonWitness layout so every
 * route renders one coherent design language instead of a separate light-theme
 * shell.
 */
export default function ExplorerPage() {
  return (
    <SidraLayout>
      <CorpusApp />
    </SidraLayout>
  );
}
