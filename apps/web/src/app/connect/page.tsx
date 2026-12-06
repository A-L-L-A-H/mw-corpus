"use client";

import Link from "next/link";
import { WorkflowIcon } from "@moonwitness/ui/icons/workflow";
import { BookOpenIcon } from "@moonwitness/ui/icons/book-open";
import { SearchIcon } from "@moonwitness/ui/icons/search";
import { GridIcon } from "@moonwitness/ui/icons/grid";
import { SparkleIcon } from "@moonwitness/ui/icons/sparkle";
import { SidraLayout } from "@/components/sidra-layout";
import { Card } from "@moonwitness/ui/components/card";

type IconComponent = React.ComponentType<{ className?: string; "aria-hidden"?: boolean }>;

const SURFACES: { name: string; description: string; href: string; icon: IconComponent }[] = [
  {
    name: "Tradition atlas",
    description: "Browse each textual tradition's works, editions, and passages as a connected set.",
    href: "/explorer",
    icon: BookOpenIcon,
  },
  {
    name: "Textual alignments",
    description: "Compare parallel witnesses across editions and translations without collapsing identity.",
    href: "/explorer",
    icon: GridIcon,
  },
  {
    name: "Evidence trail",
    description: "Trace an assertion back to its passage, edition, artifact, and provenance.",
    href: "/research/key-witness",
    icon: WorkflowIcon,
  },
  {
    name: "Research viewer",
    description: "SRGBL v8 method view — source, reality, governing order, being, light — with rights gates.",
    href: "/research/srgbl",
    icon: SparkleIcon,
  },
];

export default function ConnectPage() {
  return (
    <SidraLayout>
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.24em] text-primary mb-4">
              Connect
            </h2>
            <h1 className="text-3xl sm:text-5xl font-medium leading-tight text-foreground">
              Connections stay scoped to their sources
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
              MoonWitness connects records only where an explicit, evidenced relationship exists. No
              universal graph, no implied equivalence, no cross-tradition scoring.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SURFACES.map((surface) => (
              <Card
                key={surface.name}
                className="group rounded-xl border border-border bg-card text-card-foreground p-8 hover:border-primary/50 transition-colors"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary mb-6 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <surface.icon className="size-5" aria-hidden={true} />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{surface.name}</h3>
                <p className="text-sm text-muted-foreground mb-6">{surface.description}</p>
                <Link href={surface.href} className="text-primary font-medium text-sm hover:underline">
                  Open {surface.name} <span aria-hidden={true}>&rarr;</span>
                </Link>
              </Card>
            ))}
          </div>

          <div className="mt-16 border-t border-border pt-12">
            <div className="grid gap-8 sm:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="rounded-xl border border-border bg-muted/30 p-6">
                  <p className="text-xs font-mono text-muted-foreground uppercase tracking-[0.18em] mb-3">
                    Relation surface {n}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Placeholder for a connection surface that resolves to real corpus edges only when
                    a reviewer-backed relation exists for the selected records.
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
