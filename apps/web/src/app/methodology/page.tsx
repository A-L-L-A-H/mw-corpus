"use client";

import { useEffect, useState } from "react";
import { SidraLayout } from "@/components/sidra-layout";
import { SectionHeading, SemanticRulesTable } from "@/components/corpus-panels";
import { Card } from "@moonwitness/ui/components/card";
import { Badge } from "@moonwitness/ui/components/badge";
import { Skeleton } from "@moonwitness/ui/components/skeleton";
import { loadSemanticRules } from "@/api";
import type { SemanticRuleRow } from "@/data";
import { useTranslations } from "@/components/use-translations";

export default function MethodologyPage() {
  const t = useTranslations("methodology");
  const [rules, setRules] = useState<SemanticRuleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void loadSemanticRules()
      .then((result) => {
        if (!active) return;
        setRules(result.data);
        setError(result.error ?? "");
      })
      .catch((cause: unknown) => {
        if (!active) return;
        setError(cause instanceof Error ? cause.message : t("loading"));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const principles = (t.raw("principles") as Array<{ term: string; detail: string }>) || [];

  return (
    <SidraLayout>
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.24em] text-primary mb-4">
              {t("kicker")}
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

          <Card className="p-6">
            {loading ? (
              <div className="space-y-3" aria-busy="true" aria-label={t("loading")}>
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-11/12" />
                <Skeleton className="h-6 w-9/12" />
              </div>
            ) : (
              <SemanticRulesTable rows={rules} />
            )}
          </Card>

          {error ? (
            <p className="mt-4 text-sm text-destructive" role="status">
              {error}
            </p>
          ) : null}

          <div className="mt-16 border-t border-border pt-12">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground mb-8 text-center">
              {t("principlesKicker")}
            </h3>
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
              {principles.map((principle) => (
                <div key={principle.term} className="rounded-xl border border-border bg-card text-card-foreground p-6">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-primary mb-2">
                    {principle.term}
                  </dt>
                  <dd className="text-sm leading-relaxed text-muted-foreground">{principle.detail}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-16 rounded-xl border border-border bg-muted/30 p-8 text-center">
            <Badge variant="cyan" className="mb-4">
              {t("sourceOfTruth.badge")}
            </Badge>
            <p className="max-w-3xl mx-auto text-sm leading-relaxed text-muted-foreground">
              {t("sourceOfTruth.description")}
            </p>
          </div>
        </div>
      </section>
    </SidraLayout>
  );
}