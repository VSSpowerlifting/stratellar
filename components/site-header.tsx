"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { EVIDENCE_JOURNEY_HREF, exploreJourneys, isActivePath as isActive, journeyFor, sectionFor, sections, site } from "@/lib/site";
import { formatDate } from "@/lib/format";
import { Container } from "@/components/ui/container";

/**
 * Disclosure state for the menus: closes on Escape (returning focus to the toggle), on a click or focus move
 * outside `container`, and on navigation. A disclosure, not an ARIA menu: the links stay ordinary links in tab
 * order.
 */
function useDisclosure<T extends HTMLElement>(pathname: string) {
  const [open, setOpen] = useState(false);
  const container = useRef<T>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  // Close on navigation: adjust state during render rather than in an effect.
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    const onOutside = (e: Event) => {
      if (container.current && !container.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("focusin", onOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("focusin", onOutside);
    };
  }, [open]);

  return [open, setOpen, container, toggle] as const;
}

function RecordAsOf({ className }: { className?: string }) {
  return (
    <span className={cn("whitespace-nowrap font-display text-xs text-faint", className)}>
      Revised <time dateTime={site.revisedOn} className="tnum text-muted">{formatDate(site.revisedOn)}</time>
    </span>
  );
}

/** `aria-current` for a link: "page" when it is this page, "true" when it is the section this page sits in. */
const ariaCurrent = (pathname: string, href: string, inSection: boolean) =>
  pathname === href ? ("page" as const) : inSection ? ("true" as const) : undefined;

/** The three capabilities stay in the bar from 48rem; About moves to the menu. */
const primary = sections.filter((s) => s.href !== "/about");

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const isHome = pathname === "/";
  const [menuOpen, setMenuOpen, menuBox, menuToggle] = useDisclosure<HTMLDivElement>(pathname);
  const [switchOpen, setSwitchOpen, switchBox, switchToggle] = useDisclosure<HTMLDivElement>(pathname);
  const menuId = useId();
  const switchId = useId();
  const section = sectionFor(pathname);
  const journey = journeyFor(pathname);
  const inEvidence = journey?.href === EVIDENCE_JOURNEY_HREF;
  // The second row: a journey's own views, or the journeys themselves on the Explore entry page.
  const onExploreHub = isActive(pathname, "/explore");
  const hasViewsRow = (!!journey && journey.views.length > 1) || onExploreHub;
  const closeMenu = () => setMenuOpen(false);

  // "/" jumps to search from anywhere that is not a text field.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelector("dialog:modal")) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      router.push("/search");
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [router]);

  // The menu's layout changes at 48rem (panel above, full-width sheet below): close it rather than re-place it.
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 48rem)");
    const close = () => setMenuOpen(false);
    mq.addEventListener("change", close);
    return () => mq.removeEventListener("change", close);
  }, [setMenuOpen]);

  const menuLink = (href: string, label: string, current: boolean) => (
    <Link href={href} onClick={closeMenu} aria-current={ariaCurrent(pathname, href, current)}>
      {label}
    </Link>
  );

  return (
    <header data-home-header={isHome || undefined} className="site-header sticky top-0 z-40 bg-background">
      <div ref={menuBox} className="relative">
        <div className="site-bar">
          <Link href="/" aria-label={isHome ? `${site.name}, ${site.descriptor}, overview` : `${site.name}, overview`} aria-current={isHome ? "page" : undefined} className="site-brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/stratellar-lockup.svg" alt="" width={175} height={36} className="site-lockup" />
          </Link>

          <div className="site-nav">
            <nav aria-label="Main" className="site-nav-primary">
              {primary.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={ariaCurrent(pathname, item.href, section === item.href)}
                  className="site-nav-link"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <nav className="site-nav-utilities" aria-label="Records and information">
              <Link className="site-nav-link" href="/explore" aria-current={ariaCurrent(pathname, "/explore", section === "/explore")}>Records</Link>
              <Link className="site-nav-link" href="/intelligence/explorer" aria-current={ariaCurrent(pathname, "/intelligence/explorer", isActive(pathname, "/intelligence/explorer"))}>Atlas</Link>
              <Link className="site-nav-link" href="/markets" aria-current={ariaCurrent(pathname, "/markets", section === "/markets")}>Markets</Link>
              <Link className="site-nav-link" href="/about" aria-current={ariaCurrent(pathname, "/about", section === "/about")}>About</Link>
              <Link className="site-nav-link" href="/search" aria-current={pathname === "/search" ? "page" : undefined}>Search</Link>
            </nav>
            <Link href="/contact" aria-current={pathname === "/contact" ? "page" : undefined} className="site-nav-link site-contact">
              Contact
            </Link>
            <button
              ref={menuToggle}
              type="button"
              aria-label="Menu"
              aria-expanded={menuOpen}
              aria-controls={menuId}
              onClick={() => setMenuOpen((o) => !o)}
              className="site-menu-btn"
            >
              <span aria-hidden className="site-menu-bars"><i /><i /><i /></span>
            </button>
          </div>
        </div>

        {/* Inside a record journey: a switch between journeys, then the current journey's own views. On the
            Explore entry page the row lists the journeys. On narrow screens the views scroll inside the row; the
            scroller clips anything outside it, so the focus ring is drawn inset and a focused view is scrolled
            fully into sight. */}
        {hasViewsRow ? (
          <div className="border-t border-border">
            <Container width="wide" className="flex h-10 items-center gap-4">
              {journey && !inEvidence ? (
                <div ref={switchBox} className="relative shrink-0">
                  <button
                    ref={switchToggle}
                    type="button"
                    aria-expanded={switchOpen}
                    aria-controls={switchId}
                    onClick={() => setSwitchOpen((o) => !o)}
                    className="inline-flex h-10 items-center gap-1.5 font-display text-[0.8125rem] font-medium text-foreground"
                  >
                    {journey.label}
                    <svg viewBox="0 0 10 6" aria-hidden className={cn("h-1.5 w-2.5 transition-transform motion-reduce:transition-none", switchOpen && "rotate-180")}>
                      <path d="m1 1 4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <nav
                    id={switchId}
                    aria-label="Explore"
                    hidden={!switchOpen}
                    className="absolute left-0 top-full z-50 w-[min(22rem,calc(100vw-2rem))] border border-border-strong bg-plate py-1 shadow-[0_12px_32px_-12px_rgb(27_30_33/0.28)]"
                  >
                    {exploreJourneys.map((j) => (
                      <Link
                        key={j.href}
                        href={j.href}
                        aria-current={j.href === journey.href ? "true" : undefined}
                        className={cn("block px-4 py-2.5 hover:bg-elevated", j.href === journey.href && "bg-elevated")}
                      >
                        <span className="block font-display text-sm font-medium text-foreground">{j.label}</span>
                        <span className="mt-0.5 block font-display text-xs leading-5 text-muted">{j.question}</span>
                      </Link>
                    ))}
                    <Link href="/explore" className="block border-t border-border px-4 py-2.5 font-display text-sm text-muted hover:bg-elevated hover:text-foreground">
                      All of Explore
                    </Link>
                  </nav>
                </div>
              ) : null}
              {journey && !inEvidence ? <span aria-hidden className="h-4 w-px shrink-0 bg-border-strong" /> : null}
              {journey ? (
                <nav aria-label={`${journey.label} views`} className="-mx-2 flex min-w-0 flex-1 items-stretch self-stretch overflow-x-auto [scrollbar-width:none]">
                  {inEvidence ? (
                    <Link href="/about" className="flex shrink-0 items-center whitespace-nowrap px-2 font-display text-[0.8125rem] text-muted transition-colors hover:text-foreground focus-visible:outline-offset-[-2px]">
                      About
                    </Link>
                  ) : null}
                  {journey.views.map((view) => {
                    const current = isActive(pathname, view.href);
                    return (
                      <Link
                        key={view.href}
                        href={view.href}
                        aria-current={ariaCurrent(pathname, view.href, current)}
                        onFocus={(e) => e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })}
                        className={cn(
                          "flex shrink-0 items-center whitespace-nowrap px-2 font-display text-[0.8125rem] text-muted transition-colors hover:text-foreground focus-visible:outline-offset-[-2px]",
                          current && "text-foreground underline decoration-foreground decoration-1 underline-offset-[11px]",
                        )}
                      >
                        {view.label}
                      </Link>
                    );
                  })}
                </nav>
              ) : (
                <nav aria-label="Explore" className="-mx-2 flex min-w-0 flex-1 items-stretch self-stretch overflow-x-auto [scrollbar-width:none]">
                  {exploreJourneys.map((j) => (
                    <Link
                      key={j.href}
                      href={j.href}
                      onFocus={(e) => e.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" })}
                      className="flex shrink-0 items-center whitespace-nowrap px-2 font-display text-[0.8125rem] text-muted transition-colors hover:text-foreground focus-visible:outline-offset-[-2px]"
                    >
                      {j.label}
                    </Link>
                  ))}
                </nav>
              )}
              <RecordAsOf className="hidden lg:inline" />
            </Container>
          </div>
        ) : null}

        {/* The menu: a plain list of links under the bar and seam. Below 48rem the three capabilities join it. Records, Atlas
            and Markets are the working tools. */}
        <nav id={menuId} aria-label="Menu" hidden={!menuOpen} className="site-menu">
          <ul>
            <li className="site-menu-narrow">{menuLink("/intelligence", "Intelligence", section === "/intelligence")}</li>
            <li className="site-menu-narrow">
              <Link href="/research" onClick={closeMenu} aria-current={ariaCurrent(pathname, "/research", section === "/research")}>
                Research
              </Link>
            </li>
            <li className="site-menu-narrow">{menuLink("/advisory", "Advisory", section === "/advisory")}</li>
            <li>{menuLink("/about", "About", section === "/about")}</li>
            <li>{menuLink("/explore", "Records", section === "/explore")}</li>
            <li>{menuLink("/intelligence/explorer", "Atlas", isActive(pathname, "/intelligence/explorer"))}</li>
            <li>{menuLink("/markets", "Markets", section === "/markets")}</li>
            <li>{menuLink("/search", "Search", false)}</li>
          </ul>
        </nav>
      </div>
      <div aria-hidden className="site-seam" />
    </header>
  );
}
