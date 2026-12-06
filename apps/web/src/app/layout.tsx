import type { Metadata, Viewport } from "next"

import { MoonWitnessProviderWrapper } from "@/components/moonwitness-provider"

import "@moonwitness/ui/styles.css"
import "./globals.css"

export const metadata: Metadata = {
  title: "MoonWitness Corpus — Living Knowledge Atlas",
  description:
    "MoonWitness Corpus — connect, explore and learn across multi-tradition textual knowledge with exact source identity, rights, evidence and provenance.",
  icons: {
    icon: "https://raw.githubusercontent.com/bjo163/rocksoul-assets/4050b6b5ea88f187a31a304bf978abfe637db9ce/moonwitness/brand/favicon.svg",
  },
  openGraph: {
    title: "MoonWitness Corpus — Living Knowledge Atlas",
    description: "Every source has an identity. Every relationship has evidence. Every discovery has a trace.",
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
        <MoonWitnessProviderWrapper>{children}</MoonWitnessProviderWrapper>
      </body>
    </html>
  )
}
