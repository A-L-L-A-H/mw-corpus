"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchIcon } from "@moonwitness/ui/icons/search";
import { MenuIcon } from "@moonwitness/ui/icons/menu";
import { CloseIcon } from "@moonwitness/ui/icons/close";
import { BookOpenIcon } from "@moonwitness/ui/icons/book-open";
import { WorkflowIcon } from "@moonwitness/ui/icons/workflow";
import { HomeIcon } from "@moonwitness/ui/icons/home";
import { SparkleIcon } from "@moonwitness/ui/icons/sparkle";
import { SettingsIcon } from "@moonwitness/ui/icons/settings";
import { ExternalLinkIcon } from "@moonwitness/ui/icons/external-link";
import { MoonIcon } from "@moonwitness/ui/icons/moon";
import { SunIcon } from "@moonwitness/ui/icons/sun";
import { Button } from "@moonwitness/ui/components/button";
import { Input } from "@moonwitness/ui/components/input";
import { useTheme } from "@moonwitness/ui/themes";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/components/use-translations";
import { useLocale, locales, type Locale } from "@/components/locale-provider";

export function SidraNavigation() {
  const t = useTranslations("nav");
  const common = useTranslations("common");
  const { locale, setLocale } = useLocale();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const { mode, toggleDark } = useTheme();
  const dark = mode === "dark";

  const navigation = [
    { name: t("discover"), href: "/", icon: HomeIcon },
    { name: t("connect"), href: "/connect", icon: WorkflowIcon },
    { name: t("explore"), href: "/explorer", icon: BookOpenIcon },
    { name: t("learn"), href: "/learn", icon: SparkleIcon },
  ] as const;

  interface SecondaryNavItem {
    name: string;
    href: string;
    icon: React.ComponentType<{ className?: string; size?: number; "aria-hidden"?: boolean }>;
    external?: boolean;
  }

  const secondaryNavigation: SecondaryNavItem[] = [
    { name: t("research"), href: "/research", icon: BookOpenIcon },
    { name: t("methodology"), href: "/methodology", icon: SettingsIcon },
    { name: t("repository"), href: "https://github.com/A-L-L-A-H/mw-corpus", icon: ExternalLinkIcon, external: true },
  ];

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const params = new URLSearchParams(window.location.search);
      params.set("q", searchQuery.trim());
      window.location.href = `/explorer?${params.toString()}`;
    }
  };

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          scrolled
            ? "bg-background/95 backdrop-blur-md border-b border-border"
            : "bg-transparent"
        )}
        role="banner"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between gap-4">
            <Link
              href="/"
              className="flex items-center gap-3 shrink-0"
              aria-label={t("moonwitness") + " — " + t("tagline")}
            >
              <span className="grid size-9 place-items-center rounded-sm border border-border/80 font-mono text-[11px] tracking-[0.2em] text-primary">
                MW
              </span>
              <span className="hidden sm:block space-y-0.5">
                <span className="block text-sm font-medium text-foreground">{t("moonwitness")}</span>
                <span className="block font-mono text-[10px] uppercase tracking-[0.22em] text-muted-foreground">
                  {t("tagline")}
                </span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1" aria-label="Primary navigation">
              {navigation.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "text-primary bg-muted/50"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    <item.icon className="size-4" aria-hidden={true} />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="hidden md:flex items-center gap-2">
              <form onSubmit={handleSearch} className="relative" role="search">
                <SearchIcon
                  className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden={true}
                />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={common("search")}
                  size="sm"
                  className="w-64 pl-9 sm:w-80"
                  aria-label={common("searchAria")}
                  autoComplete="off"
                />
              </form>
            </div>

            <div className="flex items-center gap-2">
              <label className="sr-only" htmlFor="mw-locale-switcher">{common("language")}</label>
              <select
                id="mw-locale-switcher"
                value={locale}
                onChange={(e) => setLocale(e.target.value as Locale)}
                className="h-9 rounded-md border border-border bg-background px-2 text-sm text-foreground"
                aria-label={common("language")}
              >
                {locales.map((code) => (
                  <option key={code} value={code}>
                    {code === "en" ? "English" : "Bahasa Indonesia"}
                  </option>
                ))}
              </select>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={toggleDark}
                aria-label={dark ? common("lightTheme") : common("darkTheme")}
              >
                {dark ? <MoonIcon className="size-4" /> : <SunIcon className="size-4" />}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="md:hidden"
                onClick={() => setSearchOpen(true)}
                aria-label={common("openSearch")}
              >
                <SearchIcon className="size-5" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="md:hidden"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? common("closeMenu") : common("openMenu")}
                aria-expanded={mobileMenuOpen}
              >
                {mobileMenuOpen ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
              </Button>
            </div>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-md animate-in slide-in-from-bottom">
            <div className="px-4 py-4 space-y-2">
              <form onSubmit={handleSearch} className="relative" role="search">
                <SearchIcon
                  className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden={true}
                />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={common("search")}
                  size="sm"
                  className="w-full pl-9"
                  aria-label={common("searchAria")}
                  autoComplete="off"
                />
              </form>
              <nav aria-label="Primary navigation" className="space-y-1">
                {navigation.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "text-primary bg-muted/50"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                      )}
                      aria-current={active ? "page" : undefined}
                    >
                      <item.icon className="size-5" aria-hidden={true} />
                      {item.name}
                    </Link>
                  );
                })}
              </nav>
              <div className="pt-2 border-t border-border space-y-1">
                {secondaryNavigation.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noreferrer" : undefined}
                    className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground hover:bg-muted/30"
                  >
                    <item.icon className="size-5" aria-hidden={true} />
                    {item.name}
                  </a>
                ))}
                <label className="sr-only" htmlFor="mw-locale-switcher-mobile">{common("language")}</label>
                <select
                  id="mw-locale-switcher-mobile"
                  value={locale}
                  onChange={(e) => setLocale(e.target.value as Locale)}
                  className="mt-2 w-full rounded-md border border-border bg-background px-3 py-2.5 text-sm text-foreground"
                  aria-label={common("language")}
                >
                  {locales.map((code) => (
                    <option key={code} value={code}>
                      {code === "en" ? "English" : "Bahasa Indonesia"}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {searchOpen && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-background/95 backdrop-blur-sm animate-in fade-in md:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={common("searchAria")}
          >
            <div className="w-full max-w-md mx-4 animate-in slide-in-from-bottom">
              <form onSubmit={handleSearch} className="relative">
                <SearchIcon
                  className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
                  aria-hidden={true}
                />
                <Input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={common("search")}
                  size="lg"
                  className="w-full pl-12 pr-12"
                  aria-label={common("searchAria")}
                  autoComplete="off"
                  autoFocus
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setSearchOpen(false)}
                  className="absolute right-3 top-1/2 -translate-y-1/2"
                  aria-label={common("closeSearch")}
                >
                  <CloseIcon className="size-5" />
                </Button>
              </form>
              <p className="mt-4 text-center text-sm text-muted-foreground">
                Press <kbd className="px-2 py-0.5 rounded bg-muted border border-border font-mono text-xs">Esc</kbd> to close
              </p>
            </div>
          </div>
        )}
      </header>

      <script
        dangerouslySetInnerHTML={{
          __html: `
            (function() {
              document.addEventListener('keydown', function(e) {
                if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                  e.preventDefault();
                  var searchButton = document.querySelector('[aria-label="Open search"]');
                  if (searchButton) searchButton.click();
                }
                if (e.key === 'Escape') {
                  var closeButton = document.querySelector('[aria-label="Close search"]');
                  if (closeButton) closeButton.click();
                  var mobileMenuButton = document.querySelector('[aria-label="Close menu"]');
                  if (mobileMenuButton) mobileMenuButton.click();
                }
              });
            })();
          `,
        }}
      />
    </>
  );
}