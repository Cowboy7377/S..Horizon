import React, { useMemo, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { ALL_MODS, ART_ASSETS, MOD_CATEGORIES } from '../data/mods';
import { ActivePage, ModCategory } from '../types';

interface ModsDirectoryProps {
  standalone?: boolean;
  onNavigate?: (page: ActivePage) => void;
}

export const ModsDirectory: React.FC<ModsDirectoryProps> = ({
  standalone = false,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<'All' | ModCategory>('All');

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: ALL_MODS.length };
    for (const mod of ALL_MODS) {
      counts[mod.category] = (counts[mod.category] || 0) + 1;
    }
    return counts;
  }, []);

  const filteredMods = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_MODS.filter((mod) => {
      const matchesCat = activeCategory === 'All' || mod.category === activeCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        mod.name.toLowerCase().includes(q) ||
        mod.description.toLowerCase().includes(q) ||
        mod.category.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className={standalone ? 'min-h-[80vh]' : ''}>
      {standalone && (
        <section className="relative overflow-hidden border-b border-red-500/18">
          <div className="absolute inset-0">
            <img
              src={ART_ASSETS.end}
              alt="ShatteredHorizon End void monoliths with bright crimson laser beams"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center opacity-68"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#050506]/70 via-[#050506]/60 to-[#050506]" />
          </div>
          <div className="relative mx-auto max-w-5xl px-4 pb-16 pt-20 text-center sm:px-6 sm:pt-24 lg:px-8">
            <p className="text-xs font-semibold tracking-wider text-red-400">
              Server Modpack · Fabric
            </p>
            <h1 className="text-crimson-gradient mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              All {ALL_MODS.length} Server Mods
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-zinc-200">
              Search and filter every worldgen, structure, enchanting, villager, and performance mod running server-side — no client downloads needed.
            </p>
          </div>
        </section>
      )}

      <section id="mods" className={`mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 ${standalone ? 'py-14 sm:py-18' : 'py-20'}`}>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-red-400">
              Complete Catalog
            </p>
            <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {standalone ? 'Search & Filter Mods' : `All ${ALL_MODS.length} Fabric mods`}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-zinc-400">
              Everything runs server-side — join on vanilla Minecraft Java Edition and explore right away.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center md:w-auto">
            <div className="relative w-full md:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-red-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search mods by name or effect..."
                aria-label="Search mods"
                className="h-11 w-full rounded-xl border border-red-500/25 bg-[#0a0809] pl-10 pr-9 text-sm text-white placeholder:text-zinc-500 focus:border-red-400 focus:outline-none focus:ring-2 focus:ring-red-500/25"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear mod search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {!standalone && onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('mods')}
                className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-red-500/35 bg-[#0c0a0b] px-4 text-xs font-semibold text-red-200 hover:border-red-400 hover:text-white"
              >
                <span>Open Mods Page</span>
                <ArrowRight className="h-3.5 w-3.5 text-red-400" />
              </button>
            )}
          </div>
        </div>

        <div
          className="mt-8 flex flex-wrap gap-2"
          role="tablist"
          aria-label="Filter mods by category"
        >
          {MOD_CATEGORIES.map((category) => {
            const isActive = activeCategory === category;
            const label = category === 'All' ? `All (${categoryCounts.All})` : category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`whitespace-nowrap shrink-0 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 ${
                  isActive
                    ? 'border-red-500/70 bg-red-950/90 text-red-100 shadow-[0_0_16px_rgba(239,68,68,0.22)]'
                    : 'border-zinc-800 bg-[#0a0809] text-zinc-400 hover:border-red-500/40 hover:text-white'
                }`}
              >
                <span>{label}</span>
                {category !== 'All' && (
                  <span className="ml-1.5 font-mono text-[11px] opacity-65 tabular-nums">
                    {categoryCounts[category]}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between text-xs text-zinc-500">
          <span className="tabular-nums">
            Showing {filteredMods.length} of {ALL_MODS.length} mods
          </span>
          {(searchQuery || activeCategory !== 'All') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('All');
              }}
              className="font-medium text-red-400 hover:text-red-200"
            >
              Reset filters
            </button>
          )}
        </div>

        {filteredMods.length > 0 ? (
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMods.map((mod) => (
              <article
                key={mod.id}
                className="sh-surface sh-surface-hover flex flex-col justify-between rounded-xl p-4 sm:p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-medium text-red-400">{mod.category}</span>
                    <span className="font-mono text-zinc-600 tabular-nums">
                      {String(mod.id).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-[17px] font-semibold leading-snug text-white">
                    {mod.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                    {mod.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="sh-surface mt-6 rounded-2xl p-10 text-center">
            <p className="font-display text-lg font-semibold text-white">
              No mods match &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="mt-1.5 text-sm text-zinc-400">
              Try a different keyword or switch back to All ({ALL_MODS.length}).
            </p>
          </div>
        )}
      </section>
    </div>
  );
};
