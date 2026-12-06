"use client";

import { useEffect, useState } from "react";
import { SidraLayout } from "@/components/sidra-layout";
import { SectionHeading, SemanticRulesTable } from "@/components/corpus-panels";
import { Card } from "@moonwitness/ui/components/card";
import { Badge } from "@moonwitness/ui/components/badge";
import { Skeleton } from "@moonwitness/ui/components/skeleton";
import { loadSemanticRules } from "@/api";
import type { SemanticRuleRow } from "@/data";

const PRINCIPLES: { term: string; detail: string }[] = [
  {
    term: "Text is canonical",
    detail:
      "Exact source text, edition, artifact, and provenance stay owned by the corpus. Downstream analysis never overwrites them.",
  },
  {
    term: "Claims stay scoped",
    detail:
      "An assertion carries its class, scope, evidence, and review state. It is never promoted into a universal fact.",
  },
  {
    term: "Missing stays missing",
    detail:
      "Unavailable or unindexed values remain UNKNOWN. The interface never synthesizes a negative fact to fill a gap.",
  },
  {
    term: "Similarity is not identity",
    detail:
      "Alignment may create a scoped relation or review candidate. It never establishes canonical equivalence on its own.",
  },
  {
    term: "Provenance is required",
    detail:
      "Pinned source, revision, checksum, rights, and acquisition activity stay inspectable wherever they were supplied.",
  },
  {
    term: "No global score",
    detail:
      "MoonWitness publishes no cross-tradition ranking, verdict, or leaderboard. Reviewer decisions remain human-owned.",
  },
];

export default function MethodologyPage() {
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
        setError(cause instanceof Error ? cause.message : "Unable to load the semantic rule contract");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <SidraLayout>
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.24em] text-primary mb-4">
              Methodology
            </h2>
            <h1 className="text-3xl sm:text-5xl font-medium leading-tight text-foreground">
              The contract the interface is bound to
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
              These rules are part of the canonical corpus contract, not decoration. They decide what
              the interface may assert, when it must say UNKNOWN, and where a reviewer stays in charge.
            </p>
          </div>

          <SectionHeading
            kicker="Semantic rule contract"
            title="What the interface must never collapse"
            description="Each rule names a distinction the corpus preserves and the product refuses to flatten."
          />

          <Card className="p-6">
            {loading ? (
              <div className="space-y-3" aria-busy="true" aria-label="Loading semantic rules">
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
              Operating principles
            </h3>
            <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 max-w-5xl mx-auto">
              {PRINCIPLES.map((principle) => (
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
              Source of truth
            </Badge>
            <p className="max-w-3xl mx-auto text-sm leading-relaxed text-muted-foreground">
              The full contract, source crosswalk, and release gates live in the repository under{" "}
              <code className="font-mono text-xs text-foreground">docs/</code> and{" "}
              <code className="font-mono text-xs text-foreground">release/</code>. This page summarizes the
              user-visible guarantees only — it does not replace them.
            </p>
          </div>
        </div>
      </section>
    </SidraLayout>
  );
}
