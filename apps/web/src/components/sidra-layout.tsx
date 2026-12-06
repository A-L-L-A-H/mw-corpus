"use client";

import { ReactNode } from "react";
import { SidraNavigation } from "@/components/sidra-navigation";
import { cn } from "@/lib/utils";

interface SidraLayoutProps {
  children: ReactNode;
  className?: string;
}

export function SidraLayout({ children, className }: SidraLayoutProps) {
  return (
    <div className={cn("min-h-screen bg-background text-foreground", className)}>
      <SidraNavigation />
      <main id="main-content" className="pt-16" role="main">
        {children}
      </main>
      <footer className="border-t border-border bg-muted/30" role="contentinfo">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="grid size-9 place-items-center rounded-sm border border-border/80 font-mono text-[11px] tracking-[0.2em] text-primary">
                MW
              </span>
              <div className="leading-tight">
                <p className="text-sm font-medium">MoonWitness</p>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                  Living Knowledge Atlas
                </p>
              </div>
            </div>
            <nav
              className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground"
              aria-label="Footer navigation"
            >
              <a href="/" className="hover:text-foreground transition-colors">Discover</a>
              <a href="/connect" className="hover:text-foreground transition-colors">Connect</a>
              <a href="/explorer" className="hover:text-foreground transition-colors">Explore</a>
              <a href="/learn" className="hover:text-foreground transition-colors">Learn</a>
              <a href="/research/srgbl" className="hover:text-foreground transition-colors">Research</a>
              <a href="/admin" className="hover:text-foreground transition-colors">Console</a>
              <a
                href="https://github.com/bjo163/moonwitness-corpus"
                target="_blank"
                rel="noreferrer"
                className="hover:text-foreground transition-colors"
              >
                Repository
              </a>
            </nav>
          </div>
          <p className="mt-6 max-w-3xl text-xs leading-relaxed text-muted-foreground text-center md:text-left">
            MoonWitness preserves canonical TEXT identity and provenance. Interpretation, event claims, person identity
            and legal conclusions stay downstream. Every source has an identity. Every relationship has evidence. Every
            discovery has a trace.
          </p>
        </div>
      </footer>
    </div>
  );
}
