import React, { useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';
import { ALL_MODS, ART_ASSETS, BRAND_NAME, DIMENSION_SHOWCASES } from '../data/mods';
import { ActivePage } from '../types';

interface WorldShowcaseProps {
  standalone?: boolean;
  onNavigate?: (page: ActivePage) => void;
}

export const WorldShowcase: React.FC<WorldShowcaseProps> = ({
  standalone = false,
  onNavigate,
}) => {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    overworld: standalone,
    nether: true,
    end: true,
  });

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className={standalone ? 'min-h-[80vh]' : ''}>
      {standalone && (
        <section className="relative overflow-hidden border-b border-red-500/18">
          <div className="absolute inset-0">
            <img
              src={ART_ASSETS.overworld}
              alt={`${BRAND_NAME} Overworld floating sky islands and dark castle`}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center opacity-75"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#050506]/68 via-[#050506]/52 to-[#050506]" />
          </div>
          <div className="relative mx-auto max-w-5xl px-4 pb-16 pt-20 text-center sm:px-6 sm:pt-24 lg:px-8">
            <p className="text-xs font-semibold tracking-wider text-red-400">
              World Atlas · 14 Structure &amp; Worldgen Mods
            </p>
            <h1 className="text-crimson-gradient mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              All three dimensions, expanded
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-zinc-200">
              Overhauled terrain, towering castles, volcanic citadels, and shattered void monoliths built cleanly with vanilla blocks and server-side worldgen.
            </p>
          </div>
        </section>
      )}

      <section id="world" className={`mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 ${standalone ? 'py-16 sm:py-20' : 'py-20'}`}>
        {!standalone && (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-red-400">
                World Generation
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                All three dimensions, expanded
              </h2>
              <p className="mt-3 text-base leading-relaxed text-zinc-400">
                Every realm is rebuilt with towering structures, reworked dungeons, and deeper loot tables.
              </p>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('world')}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-red-500/35 bg-[#0c0a0b] px-4 py-2 text-xs font-semibold text-red-200 hover:border-red-400 hover:text-white"
              >
                <span>Open World Page</span>
                <ArrowRight className="h-3.5 w-3.5 text-red-400" />
              </button>
            )}
          </div>
        )}

        <div className={`${standalone ? '' : 'mt-10'} space-y-10`}>
          {DIMENSION_SHOWCASES.map((dim, idx) => {
            const isExpanded = Boolean(expandedIds[dim.id]);
            const visibleMods = isExpanded || dim.mods.length <= 6 ? dim.mods : dim.mods.slice(0, 6);
            const hiddenCount = dim.mods.length - visibleMods.length;
            const reverse = standalone && idx % 2 === 1;

            return (
              <article
                key={dim.id}
                className="sh-surface sh-surface-hover overflow-hidden rounded-2xl"
              >
                <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
                  <div
                    className={`relative min-h-[250px] overflow-hidden bg-[#080708] lg:col-span-6 lg:min-h-[340px] ${
                      reverse ? 'lg:order-2' : ''
                    }`}
                  >
                    <img
                      src={dim.imageUrl}
                      alt={`${dim.dimension} landscape in ${BRAND_NAME}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050506]/90 via-transparent to-transparent" />
                    <div className="absolute bottom-4 left-4 flex items-center gap-2 font-mono text-xs font-semibold text-white">
                      <span className="text-red-400">{dim.index}</span>
                      <span>·</span>
                      <span>{dim.dimension}</span>
                    </div>
                  </div>

                  <div className={`flex flex-col justify-between p-6 sm:p-8 lg:col-span-6 ${reverse ? 'lg:order-1' : ''}`}>
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-red-400">
                        <span className="font-mono font-medium">
                          {dim.index} · {dim.dimension}
                        </span>
                        <span aria-hidden="true" className="text-red-800">
                          /
                        </span>
                        <span>{dim.mods.length} highlighted mods</span>
                      </div>

                      <h3 className="mt-3 font-display text-2xl font-bold tracking-tight text-white">
                        {dim.title}
                      </h3>

                      <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-[15px]">
                        {dim.description}
                      </p>

                      {standalone && (
                        <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                          {dim.deepLore}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-red-300/90">
                        {dim.highlights.map((item, i) => (
                          <React.Fragment key={item}>
                            <span>{item}</span>
                            {i < dim.highlights.length - 1 && (
                              <span aria-hidden="true" className="text-red-800">
                                ·
                              </span>
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 border-t border-red-500/15 pt-5">
                      <div className="flex flex-wrap gap-2">
                        {visibleMods.map((modName) => (
                          <span
                            key={modName}
                            className="rounded-md border border-red-500/22 bg-red-950/30 px-2.5 py-1 text-xs font-medium text-zinc-200"
                          >
                            {modName}
                          </span>
                        ))}

                        {dim.mods.length > 6 && (
                          <button
                            type="button"
                            onClick={() => toggleExpand(dim.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-red-500/45 bg-red-950/65 px-2.5 py-1 text-xs font-semibold text-red-200 hover:border-red-300"
                          >
                            {isExpanded ? (
                              <>
                                <span>Show fewer</span>
                                <ChevronUp className="h-3.5 w-3.5" />
                              </>
                            ) : (
                              <>
                                <span>+{hiddenCount} more mods</span>
                                <ChevronDown className="h-3.5 w-3.5" />
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {standalone && onNavigate && (
          <div className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-500/20 bg-[#090809] p-6">
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Inspect every mod running across these dimensions
              </h3>
              <p className="mt-1 text-xs text-zinc-400">
                Browse all {ALL_MODS.length} Fabric mods with live search and category filters.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('mods')}
              className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-500"
            >
              <span>Browse All {ALL_MODS.length} Mods</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
