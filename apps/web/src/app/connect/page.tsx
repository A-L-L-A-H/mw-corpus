"use client";

import Link from "next/link";
import { WorkflowIcon } from "@moonwitness/ui/icons/workflow";
import { BookOpenIcon } from "@moonwitness/ui/icons/book-open";
import { GridIcon } from "@moonwitness/ui/icons/grid";
import { SparkleIcon } from "@moonwitness/ui/icons/sparkle";
import { SidraLayout } from "@/components/sidra-layout";
import { Card } from "@moonwitness/ui/components/card";
import { SectionHeading } from "@/components/corpus-panels";
import { useTranslations } from "@/components/use-translations";

type IconComponent = React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

export default function ConnectPage() {
  const t = useTranslations("connect");
  const common = useTranslations("common");

  const surfaces = [
    { id: "traditionAtlas", icon: BookOpenIcon, href: "/explorer" },
    { id: "textualAlignments", icon: GridIcon, href: "/explorer" },
    { id: "evidenceTrail", icon: WorkflowIcon, href: "/research/key-witness" },
    { id: "researchViewer", icon: SparkleIcon, href: "/research/srgbl" },
  ];

  return (
    <SidraLayout>
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.24em] text-primary mb-4">
              {common("connect")}
            </h2>
            <h1 className="text-3xl sm:text-5xl font-medium leading-tight text-foreground">
              {t("title")}
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
              {t("subtitle")}
            </p>
          </div>

          <SectionHeading
            kicker={t("kicker")}
            title={t("title")}
            description={t("subtitle")}
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {surfaces.map((surface) => (
              <Card
                key={surface.id}
                className="group rounded-xl border border-border bg-card text-card-foreground p-8 hover:border-primary/50 transition-colors"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <surface.icon className="size-5" aria-hidden={true} />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{t(`surfaces.${surface.id}.name`)}</h3>
                <p className="text-sm text-muted-foreground mb-6">{t(`surfaces.${surface.id}.description`)}</p>
                <Link href={surface.href} className="text-primary font-medium text-sm hover:underline">
                  {common("open")} {t(`surfaces.${surface.id}.name`)} <span aria-hidden={true}>&rarr;</span>
                </Link>
              </Card>
            ))}
          </div>

          <div className="mt-16 border-t border-border pt-12">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground mb-8 text-center">
              {t("relationSurfaces")}
            </h3>
            <div className="grid gap-8 sm:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="rounded-xl border border-border bg-muted/30 p-6">
                  <p className="text-xs font-mono text-muted-foreground uppercase tracking-[0.18em] mb-3">
                    {common("relationSurface", { n })}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {common("relationSurfaceDesc")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </SidraLayout>
  );
}