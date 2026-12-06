"use client";

import Link from "next/link";
import { SparkleIcon } from "@moonwitness/ui/icons/sparkle";
import { BookOpenIcon } from "@moonwitness/ui/icons/book-open";
import { GridIcon } from "@moonwitness/ui/icons/grid";
import { WorkflowIcon } from "@moonwitness/ui/icons/workflow";
import { SidraLayout } from "@/components/sidra-layout";
import { Card } from "@moonwitness/ui/components/card";
import { SectionHeading } from "@/components/corpus-panels";
import { useTranslations } from "@/components/use-translations";

export default function LearnPage() {
  const t = useTranslations("learn");
  const common = useTranslations("common");

  const guidedPaths = [
    { id: "islam", icon: BookOpenIcon, href: "/explorer?tradition=islam" },
    { id: "christianity", icon: BookOpenIcon, href: "/explorer?tradition=christianity" },
    { id: "buddhism", icon: BookOpenIcon, href: "/explorer?tradition=buddhism" },
    { id: "hinduism", icon: SparkleIcon, href: "/explorer?tradition=hinduism" },
    { id: "daoism", icon: BookOpenIcon, href: "/explorer?tradition=daoism" },
    { id: "judaism", icon: GridIcon, href: "/explorer?tradition=judaism" },
  ];

  const crossTools = [
    { id: "keyWitness", icon: WorkflowIcon, href: "/research/key-witness" },
    { id: "srgbl", icon: SparkleIcon, href: "/research/srgbl" },
  ];

  return (
    <SidraLayout>
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.24em] text-primary mb-4">
              {common("learn")}
            </h2>
            <h1 className="text-3xl sm:text-5xl font-medium leading-tight text-foreground">
              {t("titleTradition")}
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
              {t("subtitleTradition")}
            </p>
          </div>

          <SectionHeading
            kicker={t("kickerTradition")}
            title={t("titleTradition")}
            description={t("subtitleTradition")}
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {guidedPaths.map((path) => (
              <Card
                key={path.id}
                className="group rounded-xl border border-border bg-card text-card-foreground p-6 hover:border-primary/50 transition-colors"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <path.icon className="size-4" aria-hidden={true} />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{t(`guidedPaths.${path.id}.title`)}</h3>
                <p className="text-sm text-muted-foreground mb-4">{t(`guidedPaths.${path.id}.description`)}</p>
                <Link href={path.href} className="text-primary font-medium text-sm hover:underline">
                  {common("open")} {t(`guidedPaths.${path.id}.title`)} <span aria-hidden={true}>&rarr;</span>
                </Link>
              </Card>
            ))}
          </div>

          <div className="mt-16 border-t border-border pt-12">
            <SectionHeading
              kicker={t("kickerCross")}
              title={t("titleCross")}
              description={t("subtitleCross")}
            />

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {crossTools.map((tool) => (
                <Card
                  key={tool.id}
                  className="group rounded-xl border border-border bg-card text-card-foreground p-6 hover:border-primary/50 transition-colors"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                    <tool.icon className="size-4" aria-hidden={true} />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">{t(`crossTools.${tool.id}.title`)}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{t(`crossTools.${tool.id}.description`)}</p>
                  <Link href={tool.href} className="text-primary font-medium text-sm hover:underline">
                    {common("open")} {t(`crossTools.${tool.id}.title`)} <span aria-hidden={true}>&rarr;</span>
                  </Link>
                </Card>
              ))}
            </div>
          </div>

          <div className="mt-16 border-t border-border pt-12">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground mb-8 text-center">
              {t("placeholderPaths")}
            </h3>
            <div className="grid gap-8 sm:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="rounded-xl border border-border bg-muted/30 p-6">
                  <p className="text-xs font-mono text-muted-foreground uppercase tracking-[0.18em] mb-3">
                    {common("guidedPath", { n })}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {common("guidedPathDesc")}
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