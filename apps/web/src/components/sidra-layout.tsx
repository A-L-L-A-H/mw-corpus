"use client";

import { ReactNode } from "react";
import { SidraNavigation } from "@/components/sidra-navigation";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/components/use-translations";

interface SidraLayoutProps {
  children: ReactNode;
  className?: string;
}

export function SidraLayout({ children, className }: SidraLayoutProps) {
  const t = useTranslations("home.footer");
  const common = useTranslations("common");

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
                  {t("tagline")}
                </p>
              </div>
            </div>
            <nav
              className="flex flex-wrap items-center gap-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground"
              aria-label="Footer navigation"
            >
              <a href="/" className="hover:text-foreground transition-colors">{t("discover")}</a>
              <a href="/connect" className="hover:text-foreground transition-colors">{t("connect")}</a>
              <a href="/explorer" className="hover:text-foreground transition-colors">{t("explore")}</a>
              <a href="/learn" className="hover:text-foreground transition-colors">{t("learn")}</a>
              <a href="/research/srgbl" className="hover:text-foreground transition-colors">{t("research")}</a>
              <a href="/admin" className="hover:text-foreground transition-colors">{t("console")}</a>
              <a
                href="https://github.com/A-L-L-A-H/mw-corpus"
                target="_blank"
                rel="noreferrer"
                className="hover:text-foreground transition-colors"
              >
                {t("repository")}
              </a>
            </nav>
          </div>
          <p className="mt-6 max-w-3xl text-xs leading-relaxed text-muted-foreground text-center md:text-left">
            {t("description")}
          </p>
        </div>
      </footer>
    </div>
  );
}
