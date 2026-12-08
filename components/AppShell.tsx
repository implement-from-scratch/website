'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ReactNode, useCallback, useEffect, useState } from 'react';
import { PILLARS, Pillar } from '@/config/repos';
import type { GuideSummary } from '@/lib/site';
import { useTheme } from '@/components/ThemeProvider';
import CommandPalette from '@/components/CommandPalette';
import InlineText from '@/components/InlineText';

interface AppShellProps {
  guides: GuideSummary[];
  children: ReactNode;
}

function Wordmark() {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-md" aria-label="Implement From Scratch home">
      <span
        className="flex size-9 items-center justify-center rounded-[8px] border-[1.5px] border-ink bg-[var(--accent)] font-mono text-[14px] font-bold text-white shadow-[2px_2px_0_var(--ink)]"
        aria-hidden="true"
      >
        {'{}'}
      </span>
      <span className="font-display text-[17px] font-bold leading-[1.02] tracking-[-0.02em]">
        implement
        <br />
        <span className="text-ink-3">from scratch</span>
      </span>
    </Link>
  );
}

function NavLink({ href, active, children }: { href: string; active: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={`flex h-9 items-center gap-2.5 rounded-md border-2 px-2 text-[13.5px] font-bold transition-colors ${
        active ? 'border-edge bg-surface shadow-sm' : 'border-transparent hover:bg-[var(--hover)]'
      }`}
    >
      {children}
    </Link>
  );
}

interface SidebarProps {
  guides: GuideSummary[];
  onSearch: () => void;
  onNavigate: () => void;
  /** Hides the sidebar (desktop) or closes the drawer (mobile). */
  onClose: () => void;
  closeLabel: string;
  closeTestId: string;
}

function Sidebar({ guides, onSearch, onNavigate, onClose, closeLabel, closeTestId }: SidebarProps) {
  const pathname = usePathname();
  // Ports to other languages are reached from their original's pages, so
  // the sidebar lists originals only.
  const byPillar = (Object.keys(PILLARS) as Pillar[])
    .map((pillar) => ({ pillar, guides: guides.filter((g) => g.pillar === pillar && !g.variantOf) }))
    .filter((group) => group.guides.length > 0);

  return (
    <div className="flex h-full flex-col" onClick={(e) => (e.target as HTMLElement).closest('a') && onNavigate()}>
      <div className="flex items-start justify-between gap-2 px-4 pb-3 pt-5">
        <Wordmark />
        <button
          type="button"
          onClick={onClose}
          data-testid={closeTestId}
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-ink-3 transition-colors hover:bg-[var(--hover)] hover:text-ink"
          aria-label={closeLabel}
          title={closeLabel}
        >
          <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.1} aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2.5" />
            <path d="M9 4v16" />
            <path d="m15 10-2 2 2 2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
      <div className="px-3 pb-3">
        <button
          type="button"
          onClick={onSearch}
          className="flex h-10 w-full items-center gap-2 rounded-md border border-edge bg-field px-2.5 text-[13.5px] font-semibold text-ink-3 shadow-sm transition-shadow hover:shadow"
        >
          <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          Search chapters
          <span className="ms-auto flex gap-1">
            <kbd className="kbd">⌘</kbd>
            <kbd className="kbd">K</kbd>
          </span>
        </button>
      </div>
      <nav className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 pb-4" aria-label="Main">
        <NavLink href="/" active={pathname === '/'}>
          <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
            <path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" strokeLinejoin="round" />
          </svg>
          Home
        </NavLink>
        <NavLink href="/#path" active={false}>
          <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
            <path d="M5 19c4-1 3-6 7-7s4-6 7-7" strokeLinecap="round" />
            <circle cx="5" cy="19" r="2" />
            <circle cx="19" cy="5" r="2" />
          </svg>
          Learning path
        </NavLink>
        <NavLink href="/roadmap" active={pathname === '/roadmap'}>
          <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
            <rect x="3" y="4" width="6" height="5" rx="1.2" />
            <rect x="15" y="4" width="6" height="5" rx="1.2" />
            <rect x="9" y="15" width="6" height="5" rx="1.2" />
            <path d="M6 9v2.5a1.5 1.5 0 0 0 1.5 1.5h9a1.5 1.5 0 0 0 1.5-1.5V9M12 13v2" strokeLinecap="round" />
          </svg>
          Roadmap
        </NavLink>

        {byPillar.map(({ pillar, guides: group }) => (
          <div key={pillar}>
            <p className="label mb-1.5 mt-5 px-2">{PILLARS[pillar].label}</p>
            {group.map((guide) => {
              const active = guide.variants.some(
                (v) => pathname === `/${v.name}` || pathname.startsWith(`/${v.name}/`)
              );
              return (
                <Link
                  key={guide.name}
                  href={`/${guide.name}`}
                  className={`flex h-9 items-center gap-2.5 rounded-md border-2 px-2 text-[13.5px] font-bold transition-colors ${
                    active ? 'border-edge bg-surface shadow-sm' : 'border-transparent hover:bg-[var(--hover)]'
                  }`}
                >
                  <span className="swatch" style={{ background: PILLARS[pillar].color }} aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate"><InlineText text={guide.title} /></span>
                  <span className="font-mono text-[11px] font-bold opacity-60" aria-label={`${guide.chapters.length} chapters`}>
                    {guide.chapters.length}
                  </span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
      <div className="border-t border-edge px-4 py-3 text-[12px] font-semibold text-ink-3">
        Educational code. Not for production.
      </div>
    </div>
  );
}

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex size-9 items-center justify-center rounded-md border border-edge bg-surface shadow-sm transition-transform hover:-translate-y-px"
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {theme === 'dark' ? (
        <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" strokeLinecap="round" />
        </svg>
      ) : (
        <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  );
}

export default function AppShell({ guides, children }: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  // Desktop only: the sidebar can be folded away to give the page more room.
  // The <head> script applies the saved choice as a class before first paint,
  // and the layout reads that class (globals.css), so there is no flash.
  const toggleSidebar = useCallback(() => {
    const next = !document.documentElement.classList.contains('sidebar-collapsed');
    document.documentElement.classList.toggle('sidebar-collapsed', next);
    try {
      localStorage.setItem('sidebar', next ? 'collapsed' : 'open');
    } catch {
      /* Storage unavailable; the choice lasts for this page. */
    }
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen(true);
      }
      if ((event.metaKey || event.ctrlKey) && event.key === '\\') {
        event.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleSidebar]);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
  }, [drawerOpen]);

  return (
    <div className="app-grid min-h-screen">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[300] focus:rounded-md focus:border-2 focus:border-ink focus:bg-surface focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="app-sidebar sticky top-0 h-screen border-r border-edge bg-paper-2">
        <Sidebar
          guides={guides}
          onSearch={() => setSearchOpen(true)}
          onNavigate={() => undefined}
          onClose={toggleSidebar}
          closeLabel="Hide sidebar (Ctrl+\\)"
          closeTestId="sidebar-hide"
        />
      </aside>

      {/* Mobile drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-[288px] max-w-[85vw] border-r border-edge bg-paper-2 shadow-lg">
            <Sidebar
              guides={guides}
              onSearch={() => {
                setDrawerOpen(false);
                setSearchOpen(true);
              }}
              onNavigate={() => setDrawerOpen(false)}
              onClose={() => setDrawerOpen(false)}
              closeLabel="Close navigation"
              closeTestId="drawer-close"
            />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-edge bg-[color-mix(in_srgb,var(--paper)_88%,transparent)] px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex size-9 items-center justify-center rounded-md border border-edge bg-surface shadow-sm lg:hidden"
            aria-label="Open navigation"
          >
            <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
            </svg>
          </button>
          {/* Only while the sidebar is hidden (desktop): the way back. */}
          <button
            type="button"
            onClick={toggleSidebar}
            data-testid="sidebar-show"
            className="sidebar-show size-9 items-center justify-center rounded-md border border-edge bg-surface shadow-sm transition-transform hover:-translate-y-px"
            aria-label="Show sidebar (Ctrl+\\)"
            title="Show sidebar (Ctrl+\\)"
          >
            <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.1} aria-hidden="true">
              <rect x="3" y="4" width="18" height="16" rx="2.5" />
              <path d="M9 4v16" />
              <path d="m13 10 2 2-2 2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <div className="topbar-wordmark">
            <Link href="/" className="whitespace-nowrap font-display text-[15px] font-bold tracking-[-0.02em] sm:text-[16px]">
              implement <span className="text-ink-3">from scratch</span>
            </Link>
          </div>
          <p className="topbar-tagline label">Build it to understand it</p>
          <div className="ms-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex size-9 items-center justify-center rounded-md border border-edge bg-surface shadow-sm lg:hidden"
              aria-label="Search"
            >
              <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden="true">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" strokeLinecap="round" />
              </svg>
            </button>
            <ThemeToggle />
            <a
              href="https://buymeacoffee.com/mohitmishra7"
              className="flex h-9 items-center gap-2 rounded-md border border-edge bg-surface px-3 text-[13px] font-bold shadow-sm transition-transform hover:-translate-y-px"
              aria-label="Support the project on Buy Me a Coffee"
            >
              <svg
                className="size-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8z" />
                <path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16" />
                <path d="M8 2.5v2.5M12 2.5v2.5" />
              </svg>
              <span className="hidden sm:inline">Support</span>
            </a>
            <a
              href="https://github.com/implement-from-scratch"
              className="flex h-9 items-center gap-2 rounded-md border border-edge bg-surface px-3 text-[13px] font-bold shadow-sm transition-transform hover:-translate-y-px"
            >
              <svg className="size-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
              </svg>
              <span className="hidden sm:inline">GitHub</span>
            </a>
          </div>
        </header>

        <main id="main-content" className="min-w-0 flex-1 overflow-x-clip px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          {children}
        </main>

        <footer className="border-t border-edge px-4 py-6 text-[13px] text-ink-3 sm:px-6 lg:px-10">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="font-bold text-ink">Implement From Scratch</span>
            <span>Open-source guides to how systems software works, written as code you can run.</span>
            <span>
              Code and text are{' '}
              <a href="https://opensource.org/license/mit" className="underline decoration-2 underline-offset-4">
                MIT licensed
              </a>
              .
            </span>
            <a href="https://buymeacoffee.com/mohitmishra7" className="ms-auto font-semibold underline decoration-2 underline-offset-4">
              Support the project
            </a>
            <a href="https://github.com/implement-from-scratch" className="font-semibold underline decoration-accent decoration-2 underline-offset-4">
              github.com/implement-from-scratch
            </a>
          </div>
        </footer>
      </div>

      <CommandPalette guides={guides} open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
