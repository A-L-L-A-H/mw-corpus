"use client";

import Link from "next/link";
import { SparkleIcon } from "@moonwitness/ui/icons/sparkle";
import { BookOpenIcon } from "@moonwitness/ui/icons/book-open";
import { SidraLayout } from "@/components/sidra-layout";
import { Card } from "@moonwitness/ui/components/card";
import { SectionHeading } from "@/components/corpus-panels";

const GUIDED_PATHS = [
  {
    id: "islam-tradition",
    title: "Islamic Tradition",
    description: "Explore the Quranic text across translations, hadith collections, and exegetical works with full provenance and rights tracking.",
    icon: BookOpenIcon,
    href: "/explorer?tradition=islam",
  },
  {
    id: "christianity-tradition",
    title: "Christianity Tradition",
    description: "Compare biblical manuscripts, translations, and textual variants across traditions with scoped analysis and variant tracking.",
    icon: BookOpenIcon,
    href: "/explorer?tradition=christianity",
  },
  {
    id: "buddhism-tradition",
    title: "Buddhist Tradition",
    description: "Read early Buddhist discourses in Pali with parallel translations and commentary, indexed with exact source metadata.",
    icon: BookOpenIcon,
    href: "/explorer?tradition=buddhism",
  },
  {
    id: "hinduism-tradition",
    title: "Hindu Tradition",
    description: "Explore Upanishads, Bhagavad Gita, and other foundational texts with critical editions and variant readings.",
    icon: SparkleIcon,
    href: "/explorer?tradition=hinduism",
  },
];

export default function LearnPage() {
  return (
    <SidraLayout>
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.24em] text-primary mb-4">
              Learn
            </h2>
            <h1 className="text-3xl sm:text-5xl font-medium leading-tight text-foreground">
              Structured exploration across traditions
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-muted-foreground">
              Guided paths through the corpus, organized by tradition. Each path connects to
              canonical works, indexed passages, and evidence trails with full provenance.
            </p>
          </div>

          <SectionHeading
            kicker="Guided paths"
            title="Explore traditions"
            description="Begin your journey through a textual tradition. Each entry below opens the MoonWitness explorer filtered to that tradition."
          />

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GUIDED_PATHS.map((path) => (
              <Card
                key={path.id}
                className="group rounded-xl border border-border bg-card text-card-foreground p-6 hover:border-primary/50 transition-colors"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary mb-4 group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <path.icon className="size-4" aria-hidden={true} />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{path.title}</h3>
                <p className="text-sm text-muted-foreground mb-4">{path.description}</p>
                <Link href={path.href} className="text-primary font-medium text-sm hover:underline">
                  Enter {path.title} <span aria-hidden={true}>&rarr;</span>
                </Link>
              </Card>
            ))}
          </div>

          <div className="mt-16 border-t border-border pt-12">
            <div className="grid gap-8 sm:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="rounded-xl border border-border bg-muted/30 p-6">
                  <p className="text-xs font-mono text-muted-foreground uppercase tracking-[0.18em] mb-3">
                    Guided path {n}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Structured exploration of a tradition with evidence traces, variant readings, and
                    provenance tracking through the canonical corpus.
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
