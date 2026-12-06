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
import { useTranslations } from "@/components/use-translations";

interface FeaturedPath {
  id: string;
  title: string;
  description: string;
  tradition: string;
  icon: React.ComponentType<{ className?: string; size?: number; "aria-hidden"?: boolean }>;
  href: string;
}

interface EntryPoint {
  name: string;
  description: string;
  icon: React.ComponentType<{ className?: string; size?: number; "aria-hidden"?: boolean }>;
  href: string;
  accent: string;
}

const featuredPathIcons: Record<string, React.ComponentType<{ className?: string; size?: number; "aria-hidden"?: boolean }>> = {
  quran: BookmarkIcon,
  bible: BookOpenIcon,
  hadith: GridIcon,
  buddhist: BookOpenIcon,
  hindu: SparkleIcon,
  daoist: BookOpenIcon,
};

const featuredPathHrefs: Record<string, string> = {
  quran: "/explorer?tradition=islam",
  bible: "/explorer?tradition=christianity",
  hadith: "/explorer?tradition=islam&genre=hadith",
  buddhist: "/explorer?tradition=buddhism",
  hindu: "/explorer?tradition=hinduism",
  daoist: "/explorer?tradition=daoism",
};

const entryPointsMeta = [
  { key: "connect", icon: WorkflowIcon, href: "/connect", accent: "cyan" },
  { key: "explore", icon: BookOpenIcon, href: "/explorer", accent: "yellow" },
  { key: "learn", icon: SparkleIcon, href: "/learn", accent: "violet" },
] as const;

const entryAccentClass: Record<string, string> = {
  cyan: "text-mw-cyan bg-mw-cyan/15 group-hover:bg-mw-cyan group-hover:text-mw-on-accent",
  yellow: "text-mw-yellow bg-mw-yellow/15 group-hover:bg-mw-yellow group-hover:text-mw-on-accent",
  violet: "text-mw-violet bg-mw-violet/15 group-hover:bg-mw-violet group-hover:text-mw-on-violet",
};

function EntryPointCard({ entry, index, enterLabel }: { entry: EntryPoint; index: number; enterLabel: string }) {
  return (
    <Link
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
          {enterLabel} {entry.name} <ArrowRightIcon className="size-4" aria-hidden={true} />
        </span>
      </div>
    </Link>
  );
}

function FeaturedPathCard({ path, index, exploreLabel }: { path: FeaturedPath; index: number; exploreLabel: string }) {
  return (
    <Link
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
            {exploreLabel} <ArrowRightIcon className="size-4" aria-hidden={true} />
          </div>
        </div>
      </div>
    </Link>
  );
}

function TraditionCard({ tradition }: { tradition: Tradition }) {
  const t = useTranslations("home");
  const common = useTranslations("common");
  return (
    <Link
      href={`/explorer?tradition=${tradition.id}`}
      className="group rounded-xl border border-border bg-card text-card-foreground p-5 transition-all duration-300 hover:border-mw-yellow/50 hover:shadow-md"
    >
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-semibold text-foreground group-hover:text-accent transition-colors">
          {tradition.name}
        </h4>
        <Badge variant="default" size="sm" className="text-[10px]">
          {tradition.totalRecords?.toLocaleString() ?? "—"} {t("traditions.records")}
        </Badge>
      </div>
      <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
        <GlobeIcon className="size-3.5" aria-hidden={true} />
        <span>{tradition.primaryLanguage ?? t("traditions.multipleLanguages")}</span>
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
          {tradition.datasetCount ?? 0} {t("traditions.datasets")}
        </Badge>
        <span className="text-primary group-hover:translate-x-1 transition-transform">
          {t("traditions.explore")} <ArrowRightIcon className="size-3.5" aria-hidden={true} />
        </span>
      </div>
    </Link>
  );
}

function WorkCard({ work }: { work: Work }) {
  const t = useTranslations("home");
  const common = useTranslations("common");
  return (
    <Link
      href={`/explorer?work=${work.id}`}
      className="group rounded-xl border border-border bg-card text-card-foreground p-5 transition-all duration-300 hover:border-primary/50 hover:shadow-md"
    >
      <div className="flex items-center gap-2 mb-3">
        <Badge variant="default" size="sm" className="text-[10px]">{work.tradition}</Badge>
        {work.language && <Badge variant="cyan" size="sm" className="text-[10px]">{work.language}</Badge>}
      </div>
      <h4 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2 mb-2">
        {work.title}
      </h4>
      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
        {work.description ?? t("works.placeholder")}
      </p>
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-mono text-muted-foreground">
          {work.datasetId ?? t("works.dataset")}
        </span>
        <span className="text-primary group-hover:translate-x-1 transition-transform text-sm">
          {common("open")} <ArrowRightIcon className="size-3.5" aria-hidden={true} />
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
  const t = useTranslations("home");
  const common = useTranslations("common");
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

  const entryPoints: EntryPoint[] = entryPointsMeta.map((meta) => ({
    name: t(`entryPoints.${meta.key}.name`),
    description: t(`entryPoints.${meta.key}.description`),
    icon: meta.icon,
    href: meta.href,
    accent: meta.accent,
  }));

  const featuredPaths: FeaturedPath[] = (
    t.raw<Array<{ id: string; title: string; description: string; tradition: string }>>("featuredPaths.paths") ?? []
  ).map((path) => ({
    ...path,
    icon: featuredPathIcons[path.id] ?? BookOpenIcon,
    href: featuredPathHrefs[path.id] ?? "/explorer",
  }));

  const principleItems = t.raw<Array<{ term: string; detail: string }>>("principles.items") ?? [];
  const traceChain = t.raw<Array<{ label: string; note: string }>>("traceChain.steps") ?? [];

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
          <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-sm font-medium text-primary animate-in fade-in">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-primary" />
            </span>
            {t("badge")}
          </div>

          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground animate-in fade-in">
            {t("traceChain.label")}
          </p>

          {/* Main headline */}
          <h1 className="mt-6 max-w-4xl text-4xl sm:text-6xl font-medium leading-[1.08] text-balance animate-in slide-in-from-bottom">
            {t("thesis")}
          </h1>

          <p className="mt-6 max-w-2xl text-lg sm:text-xl leading-relaxed text-muted-foreground animate-in slide-in-from-bottom" style={{ animationDelay: "100ms" }}>
            {t("subtitle")}
          </p>

          {/* The trace chain: one deliberate visual moment, a real sequence */}
          <ol
            className="mt-10 flex flex-wrap items-stretch gap-2 sm:gap-3 animate-in slide-in-from-bottom"
            style={{ animationDelay: "150ms" }}
            aria-label={t("traceChain.label")}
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
                placeholder={t("searchPlaceholder")}
                className="pl-12 pr-12"
                aria-label={common("searchAria")}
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
                  aria-label={common("clearSearch")}
                >
                  <CloseIcon className="size-4" aria-hidden={true} />
                </Button>
              )}
            </div>
            <p className="mt-3 text-center text-sm text-muted-foreground">
              {common("pressCmdK", { kbd: "⌘K" })}
            </p>
          </form>

          {/* Entry Points */}
          <div className="mt-16 grid gap-4 sm:grid-cols-3 animate-in slide-in-from-bottom" style={{ animationDelay: "300ms" }}>
            {entryPoints.map((entry, index) => (
              <EntryPointCard key={entry.name} entry={entry} index={index} enterLabel={common("enter")} />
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
                <h3 className="font-semibold">{common("searchResults")}</h3>
                <button
                  onClick={() => setShowSearchResults(false)}
                  className="p-1 rounded text-muted-foreground hover:text-foreground"
                  aria-label={common("closeSearch")}
                >
                  <svg className="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                {common("foundResults", { count: searchResults.total, query: searchQuery })}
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
                  <p className="text-center text-muted-foreground py-8">{common("noResults")}</p>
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
                {common("viewAllResults")}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Corpus Statistics */}
      <section className="border-y border-border/30 bg-muted/20" aria-labelledby="statistics">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <h2 id="statistics" className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground text-center mb-12">
            {t("statistics.title")}
          </h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
            <div className="rounded-xl border border-border bg-card text-card-foreground p-6 text-center">
              <p className="font-mono text-4xl sm:text-5xl tabular-nums text-primary">{totalRecords.toLocaleString()}</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{t("statistics.totalRecords")}</p>
            </div>
            <div className="rounded-xl border border-border bg-card text-card-foreground p-6 text-center">
              <p className="font-mono text-4xl sm:text-5xl tabular-nums text-accent">{totalWorks}</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{t("statistics.canonicalWorks")}</p>
            </div>
            <div className="rounded-xl border border-border bg-card text-card-foreground p-6 text-center">
              <p className="font-mono text-4xl sm:text-5xl tabular-nums text-accent">{activeTraditions.length}</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{t("statistics.activeTraditions")}</p>
            </div>
            <div className="rounded-xl border border-border bg-card text-card-foreground p-6 text-center">
              <p className="font-mono text-4xl sm:text-5xl tabular-nums text-primary">{totalDatasets}</p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{t("statistics.datasets")}</p>
            </div>
            <div className="rounded-xl border border-border bg-card text-card-foreground p-6 text-center">
              <p className="font-mono text-4xl sm:text-5xl tabular-nums text-accent">
                {health?.passageCount?.toLocaleString() ?? "—"}
              </p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{t("statistics.passages")}</p>
            </div>
            <div className="rounded-xl border border-border bg-card text-card-foreground p-6 text-center">
              <p className="font-mono text-4xl sm:text-5xl tabular-nums text-accent">
                {health?.relationCount?.toLocaleString() ?? "—"}
              </p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">{t("statistics.relations")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Research Paths */}
      <section className="py-20" aria-labelledby="featured-paths">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 id="featured-paths" className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground mb-4">
              {t("featuredPaths.kicker")}
            </h2>
            <h3 className="text-3xl sm:text-4xl font-medium leading-tight max-w-2xl mx-auto">
              {t("featuredPaths.title")}
            </h3>
            <p className="mt-4 max-w-xl mx-auto text-muted-foreground">
              {t("featuredPaths.subtitle")}
            </p>
          </div>
          
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredPaths.map((path, index) => (
              <FeaturedPathCard key={path.id} path={path} index={index} exploreLabel={common("explore")} />
            ))}
          </div>
        </div>
      </section>

      {/* Traditions Overview */}
      <section className="py-20 bg-muted/20 border-y border-border/30" aria-labelledby="traditions">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 id="traditions" className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground mb-4">
              {t("traditions.kicker")}
            </h2>
            <h3 className="text-3xl sm:text-4xl font-medium leading-tight max-w-2xl mx-auto">
              {t("traditions.title")}
            </h3>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {activeTraditions.map((tradition) => (
              <TraditionCard key={tradition.id} tradition={tradition} />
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
                {t("works.kicker")}
              </h2>
              <h3 className="text-3xl sm:text-4xl font-medium leading-tight">
                {t("works.title")}
              </h3>
            </div>
            <Button asChild variant="secondary" size="sm">
              <Link href="/explorer">
                {t("works.browseAll")} <ArrowRightIcon className="size-4 ml-2" aria-hidden={true} />
              </Link>
            </Button>
          </div>
          
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {works.slice(0, 12).map((work) => (
              <WorkCard key={work.id} work={work} />
            ))}
          </div>
        </div>
      </section>

      {/* Principles */}
      <section className="py-20 bg-muted/20 border-y border-border/30" aria-labelledby="principles">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 id="principles" className="font-mono text-[11px] uppercase tracking-[0.24em] text-muted-foreground mb-4">
              {t("principles.kicker")}
            </h2>
            <h3 className="text-3xl sm:text-4xl font-medium leading-tight max-w-2xl mx-auto">
              {t("principles.title")}
            </h3>
            <p className="mt-4 max-w-2xl mx-auto text-sm leading-relaxed text-muted-foreground">
              {t("principles.subtitle")}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-sm">
              <Link href="/admin" className="text-primary hover:underline">{t("principles.console")}</Link>
              <Link href="/research/key-witness" className="text-primary hover:underline">{t("principles.keyWitness")}</Link>
            </div>
          </div>
          
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 max-w-5xl mx-auto">
            {principleItems.map((item) => (
              <PrincipleCard key={item.term} term={item.term} detail={item.detail} />
            ))}
          </dl>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20" aria-labelledby="cta">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <div className="rounded-xl border border-border bg-card text-card-foreground rounded-2xl p-10 sm:p-16 border-primary/30 bg-gradient-to-br from-muted/50 to-background">
            <h2 id="cta" className="text-3xl sm:text-4xl font-medium leading-tight mb-4">
              {t("cta.title")}
            </h2>
            <p className="max-w-xl mx-auto text-muted-foreground mb-8">
              {t("cta.subtitle")}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button asChild size="lg">
                <Link href="/connect">
                  <WorkflowIcon className="size-4 mr-2" aria-hidden={true} />
                  {t("cta.connect")}
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/explorer">
                  <BookOpenIcon className="size-4 mr-2" aria-hidden={true} />
                  {t("cta.explore")}
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link href="/learn">
                  <SparkleIcon className="size-4 mr-2" aria-hidden={true} />
                  {t("cta.learn")}
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </SidraLayout>
  );
}
