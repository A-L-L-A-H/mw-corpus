"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { SearchIcon } from "@moonwitness/ui/icons/search";
import { WorkflowIcon } from "@moonwitness/ui/icons/workflow";
import { BookOpenIcon } from "@moonwitness/ui/icons/book-open";
import { SparkleIcon } from "@moonwitness/ui/icons/sparkle";
import { ArrowRightIcon } from "@moonwitness/ui/icons/arrow-right";
import { GlobeIcon } from "@moonwitness/ui/icons/globe";
import { GridIcon } from "@moonwitness/ui/icons/grid";
import { BookmarkIcon } from "@moonwitness/ui/icons/bookmark";
import { CloseIcon } from "@moonwitness/ui/icons/close";
import { SidraLayout } from "@/components/sidra-layout";
import { cn } from "@/lib/utils";
import {
  loadTraditions,
  loadWorks,
  loadHealth,
  searchCorpus
} from "@/api";
import type { Tradition, Work } from "@/data";
import type { ApiHealth } from "@/api";
import { Button } from "@moonwitness/ui/components/button";
import { Badge } from "@moonwitness/ui/components/badge";
import { Input } from "@moonwitness/ui/components/input";

interface FeaturedPath {
  id: string;
  title: string;
  description: string;
  tradition: string;
  icon: React.ComponentType<{ className?: string; size?: number; "aria-hidden"?: boolean }>;
  href: string;
}

const featuredPaths: FeaturedPath[] = [
  {
    id: "quran",
    title: "Quran & Translations",
    description: "Explore the Quranic text across multiple translations and recensions with textual evidence.",
    tradition: "islam",
    icon: BookmarkIcon,
    href: "/explorer?tradition=islam",
  },
  {
    id: "bible",
    title: "Bible & Textual Witnesses",
    description: "Compare biblical manuscripts, translations, and textual variants across traditions.",
    tradition: "christianity",
    icon: BookOpenIcon,
    href: "/explorer?tradition=christianity",
  },
  {
    id: "hadith",
    title: "Hadith Collections",
    description: "Navigate authenticated hadith collections with isnad chains and variant readings.",
    tradition: "islam",
    icon: GridIcon,
    href: "/explorer?tradition=islam&genre=hadith",
  },
  {
    id: "buddhist",
    title: "Buddhist Suttas",
    description: "Read early Buddhist discourses in Pali with parallel translations and commentary.",
    tradition: "buddhism",
    icon: BookOpenIcon,
    href: "/explorer?tradition=buddhism",
  },
  {
    id: "hindu",
    title: "Hindu Philosophical Works",
    description: "Explore Upanishads, Bhagavad Gita, and other foundational texts with critical editions.",
    tradition: "hinduism",
    icon: SparkleIcon,
    href: "/explorer?tradition=hinduism",
  },
  {
    id: "daoist",
    title: "Daoist & Confucian Classics",
    description: "Study the Daodejing, Zhuangzi, and Confucian analects with textual variants.",
    tradition: "daoism",
    icon: BookOpenIcon,
    href: "/explorer?tradition=daoism",
  },
];

interface EntryPoint {
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string; size?: number; "aria-hidden"?: boolean }>;
  href: string;
  accent: string;
}

const entryPoints: EntryPoint[] = [
  {
    name: "Connect",
    description: "Follow textual relationships and alignments. Each connection keeps its evidence and its own source identity.",
    icon: WorkflowIcon,
    href: "/connect",
    accent: "cyan",
  },
  {
    name: "Explore",
    description: "Find a passage in its edition. Read the text, its rights, and the canonical ID that identifies it.",
    icon: BookOpenIcon,
    href: "/explorer",
    accent: "yellow",
  },
  {
    name: "Learn",
    description: "Use guided paths to compare traditions without collapsing their differences into a single verdict.",
    icon: SparkleIcon,
    href: "/learn",
    accent: "violet",
  },
];

const traceChain = [
  { label: "Source", note: "pinned artifact" },
  { label: "Edition", note: "exact expression" },
  { label: "Passage", note: "canonical ID" },
  { label: "Assertion", note: "scoped claim" },
  { label: "Evidence", note: "supporting record" },
  { label: "Provenance", note: "traceable path" },
];

const entryAccentClass: Record<string, string> = {
  cyan: "text-mw-cyan bg-mw-cyan/15 group-hover:bg-mw-cyan group-hover:text-mw-on-accent",
  yellow: "text-mw-yellow bg-mw-yellow/15 group-hover:bg-mw-yellow group-hover:text-mw-on-accent",
  violet: "text-mw-violet bg-mw-violet/15 group-hover:bg-mw-violet group-hover:text-mw-on-violet",
};

function EntryPointCard({ entry, index }: { entry: typeof entryPoints[0]; index: number }) {
  return (
    <Link
      key={entry.name}
      href={entry.href}
      className={cn(
        "group relative rounded-xl border border-border/50 bg-muted/30 p-6 transition-all duration-300",
        "hover:border-primary/50 hover:bg-muted/50"
      )}
      style={{ animationDelay: `${400 + index * 100}ms` }}
    >
      <div className="relative flex flex-col h-full">
        <div
          className={cn(
            "mb-4 flex h-12 w-12 items-center justify-center rounded-lg transition-colors",
            entryAccentClass[entry.accent]
          )}
        >
          <entry.icon className="size-6" aria-hidden={true} />
        </div>
        <h3 className="text-xl font-semibold text-foreground transition-colors">
          {entry.name}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
          {entry.description}
        </p>
        <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-all">
          Enter {entry.name} <ArrowRightIcon className="size-4" aria-hidden={true} />
        </span>
      </div>
    </Link>
  );
}

function FeaturedPathCard({ path, index }: { path: typeof featuredPaths[0]; index: number }) {
  return (
    <Link
      key={path.id}
      href={path.href}
      className="group rounded-xl border border-border bg-card text-card-foreground p-6 transition-all duration-300 hover:border-primary/50 hover:shadow-lg"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <div className="flex items-start gap-4">
        <div className="shrink-0 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/20 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
          <path.icon className="size-6" aria-hidden={true} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
            {path.title}
          </h4>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {path.description}
          </p>
          <div className="mt-4 flex items-center gap-2 text-sm font-medium text-primary group-hover:gap-3 transition-all">
            Explore <ArrowRightIcon className="size-4" aria-hidden={true} />
          </div>
        </div>
      </div>
    </Link>
  );
}

function TraditionCard({ tradition, index }: { tradition: Tradition; index: number }) {
  return (
    <Link
      key={tradition.id}
      href={`/explorer?tradition=${tradition.id}`}
      className="group rounded-xl border border-border bg-card text-card-foreground p-5 transition-all duration-300 hover:border-mw-yellow/50 hover:shadow-md"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold text-foreground group-hover:text-accent transition-colors">
          {tradition.name}
        </h4>
        <Badge variant="default" size="sm" className="text-[10px]">
          {tradition.totalRecords?.toLocaleString() ?? "—"} records
        </Badge>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
        <GlobeIcon className="size-3.5" aria-hidden={true} />
        <span>{tradition.primaryLanguage ?? "Multiple languages"}</span>
        {tradition.scripts && tradition.scripts.length > 0 && (
          <>
            <span>·</span>
            <GridIcon className="size-3.5" aria-hidden={true} />
            <span>{tradition.scripts.join(", ")}</span>
          </>
        )}
      </div>
      <div className="flex items-center justify-between">
        <Badge variant="cyan" size="sm" className="text-[10px]">
          {tradition.datasetCount ?? 0} datasets
        </Badge>
        <span className="text-primary group-hover:translate-x-1 transition-transform">
          Explore <ArrowRightIcon className="size-3.5" aria-hidden={true} />
        </span>
      </div>
    </Link>
  );
}

function WorkCard({ work, index }: { work: Work; index: number }) {
  return (
    <Link
      key={work.id}
      href={`/explorer?work=${work.id}`}
      className="group rounded-xl border border-border bg-card text-card-foreground p-5 transition-all duration-300 hover:border-primary/50 hover:shadow-md"
      style={{ animationDelay: `${index * 50}ms` }}
    >
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default" size="sm" className="text-[10px]">{work.tradition}</Badge>
        {work.language && <Badge variant="cyan" size="sm" className="text-[10px]">{work.language}</Badge>}
      </div>
      <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">
        {work.title}
      </h4>
      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
        {work.description ?? "Canonical textual work record."}
      </p>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono text-muted-foreground">
          {work.datasetId ?? "MoonWitness corpus"}
        </span>
        <span className="text-primary group-hover:translate-x-1 transition-transform text-sm">
          Open <ArrowRightIcon className="size-3.5" aria-hidden={true} />
        </span>
      </div>
    </Link>
  );
}

function PrincipleCard({ term, detail }: { term: string; detail: string }) {
  return (
    <div key={term} className="rounded-xl border border-border bg-card text-card-foreground p-6">
      <dt className="font-mono text-[11px] uppercase tracking-[0.18em] text-primary mb-2">{term}</dt>
      <dd className="text-sm leading-relaxed text-muted-foreground">{detail}</dd>
    </div>
  );
}

export default function DiscoverPage() {
  const [traditions, setTraditions] = useState<Tradition[]>([]);
  const [works, setWorks] = useState<Work[]>([]);
  const [health, setHealth] = useState<ApiHealth | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<{ data: any[]; total: number } | null>(null);
  const [showSearchResults, setShowSearchResults] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [traditionsResult, worksResult, healthResult] = await Promise.all([
          loadTraditions(),
          loadWorks(),
          loadHealth(),
        ]);
        setTraditions(traditionsResult.data);
        setWorks(worksResult.data);
        setHealth(healthResult.data);
      } catch (error) {
        console.error("Failed to load discovery data:", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    
    try {
      const results = await searchCorpus(searchQuery.trim(), undefined, 0, 5);
      setSearchResults({ data: results.data, total: results.total ?? results.data.length });
      setShowSearchResults(true);
    } catch (error) {
      console.error("Search failed:", error);
    }
  };

  const activeTraditions = traditions.filter(t => t.totalRecords && t.totalRecords > 0);
  const totalWorks = works.length;
  const totalRecords = health?.totalRecords ?? traditions.reduce((sum, t) => sum + (t.totalRecords ?? 0), 0);
  const totalDatasets = health?.datasetCount ?? traditions.reduce((sum, t) => sum + (t.datasetCount ?? 0), 0);

  return (
    <SidraLayout>
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden">
        {/* Background atmosphere */}
        <div className="absolute inset-0" aria-hidden={true} />
        <div 
          className="absolute inset-0"
          style={{
            background: "(ellipse 80% 50% at 50% 20%, rgba(66, 184, 186, 0.08) 0%, transparent 70%), (ellipse 60% 40% at 80% 80%, rgba(217, 185, 111, 0.06) 0%, transparent 70%)"
          }}
          aria-hidden={true}
        />
        
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
          {/* Brand promise */}
          <p className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground animate-in fade-in">
            SOURCE → EDITION → PASSAGE → ASSERTION → EVIDENCE → PROVENANCE
          </p>

          {/* Main headline */}
          <h1 className="mt-6 max-w-4xl text-4xl sm:text-6xl font-medium leading-[1.08] text-balance animate-in slide-in-from-bottom">
            Trace the text. Preserve the difference.
          </h1>

          <p className="mt-6 max-w-2xl text-lg sm:text-xl leading-relaxed text-muted-foreground animate-in slide-in-from-bottom" style={{ animationDelay: "100ms" }}>
            Examine the witness. A quote without its edition is only a memory; MoonWitness keeps the path from source text to claim inspectable.
          </p>

          {/* The trace chain: one deliberate visual moment, a real sequence */}
          <ol
            className="mt-10 flex flex-wrap items-stretch gap-2 sm:gap-3 animate-in slide-in-from-bottom"
            style={{ animationDelay: "150ms" }}
            aria-label="The path from source to provenance"
          >
            {traceChain.map((step, index) => (
              <li key={step.label} className="flex items-center gap-2 sm:gap-3">
                <div className="min-w-0 rounded-lg border border-border/70 bg-muted/30 px-3 py-2.5">
                  <span className="block font-mono text-[10px] text-muted-foreground">{String(index + 1).padStart(2, "0")}</span>
                  <span className="block text-sm font-medium text-foreground">{step.label}</span>
                  <span className="block text-xs text-muted-foreground">{step.note}</span>
                </div>
                {index < traceChain.length - 1 && (
                  <span className="text-muted-foreground/60" aria-hidden={true}>/</span>
                )}
              </li>
            ))}
          </ol>

          {/* Global Search */}
          <form onSubmit={handleSearch} className="mt-10 max-w-2xl animate-in slide-in-from-bottom" style={{ animationDelay: "200ms" }} role="search">
            <div className="relative">
              <SearchIcon className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden={true} />
              <Input
                type="search"
                size="lg"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search works, passages, or concepts across all traditions…"
                className="pl-12 pr-12"
                aria-label="Global corpus search"
                autoComplete="off"
                autoFocus
              />
              {searchQuery && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  aria-label="Clear search"
                >
                  <CloseIcon className="size-4" aria-hidden={true} />
                </Button>
              )}
            </div>
            <p className="mt-3 text-center text-sm text-muted-foreground">
              Press <kbd className="px-2 py-0.5 rounded bg-muted border border-border font-mono text-xs">⌘K</kbd> to focus search · Results open in Explore
            </p>
          </form>

          {/* Entry Points */}
          <div className="mt-16 grid gap-4 sm:grid-cols-3 animate-in slide-in-from-bottom" style={{ animationDelay: "300ms" }}>
            {entryPoints.map((entry, index) => (
              <EntryPointCard entry={entry} index={index} />
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce" aria-hidden={true}>
          <svg className="size-6 text-muted-foreground/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 5v14M19 12l-7 7-7-7" />
          </svg>
        </div>
      </section>

      {/* Search Results Modal */}
      {showSearchResults && searchResults && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-background/95 backdrop-blur-sm animate-in fade-in" role="dialog" aria-modal="true" aria-label="Search results">
          <div className="w-full max-w-2xl mx-4 max-h-[70vh] overflow-y-auto animate-in slide-in-from-bottom">
            <div className="bg-muted border border-border rounded-xl p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Search Results</h3>
                <button
                  onClick={() => setShowSearchResults(false)}
                  className="p-1 rounded text-muted-foreground hover:text-foreground"
                  aria-label="Close search results"
                >
                  <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Found {searchResults.total} result{searchResults.total !== 1 ? "s" : ""} for "{searchQuery}"
              </p>
              <div className="space-y-2">
                {searchResults.data.map((result) => (
                  <Link
                    key={result.id}
                    href={`/explorer?work=${result.workId}&q=${encodeURIComponent(searchQuery)}`}
                    onClick={() => setShowSearchResults(false)}
                    className="block rounded-lg border border-border p-3 hover:bg-muted/50 hover:border-primary/30 transition-colors"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant="default" size="sm" className="text-[10px]">{result.kind}</Badge>
                      {result.tradition && <Badge variant="cyan" size="sm" className="text-[10px]">{result.tradition}</Badge>}
                    </div>
                    <h4 className="text-sm font-medium truncate">{result.title}</h4>
                    {result.snippet && <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{result.snippet}</p>}
                  </Link>
                ))}
                {searchResults.data.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No results found</p>
                )}
              </div>
              <Button
                variant="secondary"
                onClick={() => {
                  const params = new URLSearchParams();
                  params.set("q", searchQuery);
                  window.location.href = `/explorer?${params.toString()}`;
                }}
                className="mt-4 w-full"
              >
                View all results in Explore
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Corpus Statistics */}
      <section className="border-y border-border/30 bg-muted/20" aria-labelledby="statistics">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <h2 id="statistics" className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground text-center mb-12">
            Corpus at a Glance
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            <div className="rounded-xl border border-border bg-card text-card-foreground p-6 text-center">
              <p className="font-mono text-4xl sm:text-5xl tabular-nums text-primary">{totalRecords.toLocaleString()}</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Total Records</p>
            </div>
            <div className="rounded-xl border border-border bg-card text-card-foreground p-6 text-center">
              <p className="font-mono text-4xl sm:text-5xl tabular-nums text-accent">{totalWorks}</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Canonical Works</p>
            </div>
            <div className="rounded-xl border border-border bg-card text-card-foreground p-6 text-center">
              <p className="font-mono text-4xl sm:text-5xl tabular-nums text-accent">{activeTraditions.length}</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Active Traditions</p>
            </div>
            <div className="rounded-xl border border-border bg-card text-card-foreground p-6 text-center">
              <p className="font-mono text-4xl sm:text-5xl tabular-nums text-primary">{totalDatasets}</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Datasets</p>
            </div>
            <div className="rounded-xl border border-border bg-card text-card-foreground p-6 text-center">
              <p className="font-mono text-4xl sm:text-5xl tabular-nums text-accent">
                {health?.passageCount?.toLocaleString() ?? "—"}
              </p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Passages</p>
            </div>
            <div className="rounded-xl border border-border bg-card text-card-foreground p-6 text-center">
              <p className="font-mono text-4xl sm:text-5xl tabular-nums text-accent">
                {health?.relationCount?.toLocaleString() ?? "—"}
              </p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">Relations</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Research Paths */}
      <section className="py-20" aria-labelledby="featured-paths">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 id="featured-paths" className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground mb-4">
              Guided Exploration
            </h2>
            <h3 className="text-3xl sm:text-4xl font-medium leading-tight max-w-2xl mx-auto">
              Begin your journey through the textual traditions
            </h3>
            <p className="mt-4 max-w-xl mx-auto text-muted-foreground">
              Each path connects you to real corpus collections with source texts, translations, and textual evidence.
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredPaths.map((path, index) => (
              <FeaturedPathCard path={path} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Traditions Overview */}
      <section className="py-20 bg-muted/20 border-y border-border/30" aria-labelledby="traditions">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 id="traditions" className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground mb-4">
              Traditions in the Corpus
            </h2>
            <h3 className="text-3xl sm:text-4xl font-medium leading-tight max-w-2xl mx-auto">
              {activeTraditions.length} textual traditions with canonical records
            </h3>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {activeTraditions.map((tradition, index) => (
              <TraditionCard tradition={tradition} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Recent Works */}
      <section className="py-20" aria-labelledby="recent-works">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-12">
            <div>
              <h2 id="recent-works" className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground mb-4">
                Recently Added Works
              </h2>
              <h3 className="text-3xl sm:text-4xl font-medium leading-tight">
                {works.length} canonical works available
              </h3>
            </div>
            <Button asChild variant="secondary" size="sm">
              <Link href="/explorer">
                Browse all works <ArrowRightIcon className="size-4 ml-2" aria-hidden={true} />
              </Link>
            </Button>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {works.slice(0, 12).map((work, index) => (
              <WorkCard work={work} index={index} />
            ))}
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="py-20 bg-muted/20 border-y border-border/30" aria-labelledby="principles">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 id="principles" className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground mb-4">
              Foundational Principles
            </h2>
            <h3 className="text-3xl sm:text-4xl font-medium leading-tight max-w-2xl mx-auto">
              What stays separate in MoonWitness
            </h3>
            <p className="mt-4 max-w-2xl mx-auto text-sm leading-relaxed text-muted-foreground">
              No global score is computed and no tradition ranking is published. Text, claims,
              interpretation and judgment stay distinct.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm">
              <Link href="/admin" className="text-primary hover:underline">Open the console</Link>
              <Link href="/research/key-witness" className="text-primary hover:underline">View the key witness card</Link>
            </div>
          </div>
          
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 max-w-5xl mx-auto">
            {[
              ["Text", "What a witness actually says, under its own licence"],
              ["Claim", "What an analysis asserts, with method and evidence"],
              ["Interpretation", "What a frame reads into it — named, scoped, never universal"],
              ["Judgment", "What no surface here issues: no score, no rank, no verdict"],
            ].map(([term, detail]) => (
              <PrincipleCard key={term} term={term} detail={detail} />
            ))}
          </dl>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20" aria-labelledby="cta">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="rounded-xl border border-border bg-card text-card-foreground rounded-2xl p-10 sm:p-16 border-primary/30 bg-gradient-to-br from-muted/50 to-background">
            <h2 id="cta" className="text-3xl sm:text-4xl font-medium leading-tight mb-4">
              Start with the source
            </h2>
            <p className="max-w-xl mx-auto text-muted-foreground mb-8">
              Follow a relationship to its evidence, open a passage in its edition, or learn the method behind the corpus. Read, trace, then cite.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild size="lg">
                <Link href="/connect">
                  <WorkflowIcon className="size-4 mr-2" aria-hidden={true} />
                  Enter Connect
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/explorer">
                  <BookOpenIcon className="size-4 mr-2" aria-hidden={true} />
                  Browse Collections
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/learn">
                  <SparkleIcon className="size-4 mr-2" aria-hidden={true} />
                  Start Learning
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </SidraLayout>
  );
}
