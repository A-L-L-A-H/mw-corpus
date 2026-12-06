import type { Metadata, Viewport } from "next"

import { MoonWitnessProviderWrapper } from "@/components/moonwitness-provider"
import { LocaleProvider } from "@/components/locale-provider"

import "@moonwitness/ui/styles.css"
import "./globals.css"

export const metadata: Metadata = {
  title: "MoonWitness Corpus — Trace the text",
  description:
    "Trace a quote to its source, edition, passage, assertion, evidence and provenance across textual traditions. MoonWitness preserves the difference between text and claim.",
  icons: {
    icon: "https://raw.githubusercontent.com/bjo163/rocksoul-assets/4050b6b5ea88f187a31a304bf978abfe637db9ce/moonwitness/brand/favicon.svg",
  },
  openGraph: {
    title: "MoonWitness Corpus — Trace the text",
    description: "Every source has an identity. Every claim has evidence. Every difference is preserved.",
  },
}

export const viewport: Viewport = {
  themeColor: "#0d0d0d",
  colorScheme: "dark light",
}

/**
 * One provider for the whole app. Mounting it at the root keeps every route on
 * the same skin and theme state, so the explorer and the landing page cannot
 * drift into two different visual systems.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <LocaleProvider>
          <MoonWitnessProviderWrapper>{children}</MoonWitnessProviderWrapper>
        </LocaleProvider>
      </body>
    </html>
  )
}