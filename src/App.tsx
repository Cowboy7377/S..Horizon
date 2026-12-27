import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Server,
} from 'lucide-react';
import {
  ALL_MODS,
  ART_ASSETS,
  BRAND_NAME,
  SERVER_IP,
  SERVER_PORT,
  SISTER_SERVER_URL,
} from './data/mods';
import { ActivePage } from './types';
import { Navbar } from './components/Navbar';
import { JoinPage } from './components/JoinPage';
import { WorldShowcase } from './components/WorldShowcase';
import { RulesSection } from './components/RulesSection';
import { ModsDirectory } from './components/ModsDirectory';
import { Footer } from './components/Footer';
import { CommunityPage } from './components/CommunityPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  MaceSpearLogo,
  VoxelJavaIcon,
} from './components/VoxelArt';

const PAGE_CARDS: Array<{
  page: ActivePage;
  kicker: string;
  title: string;
  desc: string;
  image: string;
  cta: string;
}> = [
  {
    page: 'world',
    kicker: 'World Atlas',
    title: 'Explore all 3 dimensions',
    desc: 'Inspect custom landscapes, Overworld keeps, Incendium citadels, and Nullscape void spires.',
    image: ART_ASSETS.overworld,
    cta: 'Open World Page',
  },
  {
    page: 'join',
    kicker: 'Connection Guide',
    title: 'Join in seconds',
    desc: '24/7 Java Edition server details, port info, and instant setup instructions.',
    image: ART_ASSETS.join,
    cta: 'Open Join Page',
  },
  {
    page: 'rules',
    kicker: 'Server Policy',
    title: 'Short and simple rules',
    desc: 'Dupers and combat swaps stay in. Cheat clients and X-ray stay out.',
    image: ART_ASSETS.nether,
    cta: 'Open Rules Page',
  },
];

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleCopyIp = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(SERVER_IP);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = SERVER_IP;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    showToast(`Copied! ${SERVER_IP}`);
    window.setTimeout(() => setCopied(false), 2000);
  }, [showToast]);

  const handleNavigate = useCallback((page: ActivePage) => {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  return (
    <div className="min-h-screen bg-[#050506] text-zinc-100">
      <Navbar
        activePage={activePage}
        onNavigate={handleNavigate}
        onCopyIp={handleCopyIp}
        copied={copied}
      />

      <main>
        {activePage === 'home' && (
          <>
            <section className="relative overflow-hidden border-b border-red-500/18">
              <div className="absolute inset-0">
                <img
                  src={ART_ASSETS.hero}
                  alt="ShatteredHorizon citadel cliff arch with glowing bright crimson waterfalls and embers"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center opacity-82"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-[#050506]/68 via-[#050506]/48 to-[#050506]" />
              </div>

              <div className="relative mx-auto flex max-w-6xl flex-col items-center px-4 pb-16 pt-20 text-center sm:px-6 sm:pb-24 sm:pt-28 lg:px-8">
                <div className="mb-6 rounded-2xl border border-red-500/45 bg-[#0a0607]/85 p-1.5 shadow-[0_0_52px_rgba(239,68,68,0.34)] backdrop-blur-md">
                  <MaceSpearLogo className="h-24 w-24 rounded-xl border-0 sm:h-28 sm:w-28" />
                </div>

                <p className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-red-500/35 bg-[#0b0708]/88 px-4 py-1.5 text-xs font-medium text-red-200 backdrop-blur-md">
                  <span>Fabric</span>
                  <span aria-hidden="true" className="text-red-500">·</span>
                  <span>Java Edition</span>
                  <span aria-hidden="true" className="text-red-500">·</span>
                  <span>24/7 Online</span>
                  <span aria-hidden="true" className="text-red-500">·</span>
                  <span>Lightly Modded</span>
                </p>

                <h1 className="text-crimson-gradient mt-6 font-display text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl">
                  {BRAND_NAME}
                </h1>

                <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-200 sm:text-lg">
                  A 24/7 Java survival server with overhauled terrain, massive structures, and expanded loot across all three dimensions. Dupers and glitches are allowed. Hacks are not.
                </p>

                <div className="mt-9 flex flex-col items-center gap-3.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleCopyIp}
                    className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-red-600 px-6 text-sm font-semibold text-white shadow-[0_0_32px_rgba(239,68,68,0.38)] transition-all duration-150 hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Copied! {SERVER_IP}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
                        <span className="font-mono text-xs sm:text-sm">
                          Copy IP: {SERVER_IP}
                        </span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleNavigate('join')}
                    className="inline-flex h-12 items-center gap-2 rounded-xl border border-red-500/40 bg-[#0b0708]/85 px-6 text-sm font-semibold text-zinc-100 backdrop-blur-md transition-colors hover:border-red-400 hover:bg-red-950/60"
                  >
                    <span>How to Join</span>
                    <ArrowRight className="h-4 w-4 text-red-400" />
                  </button>

                  <a
                    href={SISTER_SERVER_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-xl border border-zinc-700 bg-[#0b0708]/75 px-5 text-sm font-semibold text-red-200 backdrop-blur-md transition-colors hover:border-red-400 hover:text-white"
                  >
                    <span>Visit Our Other Server</span>
                    <ExternalLink className="h-4 w-4 text-red-400" />
                  </a>
                </div>

                <div className="sh-surface mt-14 grid w-full max-w-3xl grid-cols-1 divide-y divide-red-500/15 rounded-2xl sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                  <div className="px-6 py-5">
                    <div className="font-display text-3xl font-bold text-red-400 tabular-nums">
                      {ALL_MODS.length}
                    </div>
                    <div className="mt-1 text-xs font-medium text-zinc-400">
                      Mods
                    </div>
                  </div>
                  <div className="px-6 py-5">
                    <div className="font-display text-3xl font-bold text-white tabular-nums">
                      14
                    </div>
                    <div className="mt-1 text-xs font-medium text-zinc-400">
                      Structure &amp; Worldgen Mods
                    </div>
                  </div>
                  <div className="px-6 py-5">
                    <div className="font-display text-3xl font-bold text-red-400 tabular-nums">
                      3
                    </div>
                    <div className="mt-1 text-xs font-medium text-zinc-400">
                      Expanded Dimensions
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="mx-auto max-w-6xl px-4 pb-8 pt-16 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                {PAGE_CARDS.map((card) => (
                  <button
                    key={card.page}
                    type="button"
                    onClick={() => handleNavigate(card.page)}
                    className="sh-surface sh-surface-hover group overflow-hidden rounded-2xl text-left"
                  >
                    <div className="relative h-44 overflow-hidden bg-[#080708]">
                      <img
                        src={card.image}
                        alt={card.title}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#070709] via-transparent to-transparent" />
                    </div>
                    <div className="p-5">
                      <div className="text-xs font-semibold text-red-400">
                        {card.kicker}
                      </div>
                      <h2 className="mt-1.5 font-display text-xl font-bold text-white">
                        {card.title}
                      </h2>
                      <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                        {card.desc}
                      </p>
                      <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-red-300 group-hover:text-white">
                        <span>{card.cta}</span>
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            <section id="join" className="voxel-grid-bg py-16">
              <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
                <div className="sh-surface rounded-2xl border-red-500/25 p-6 shadow-[0_0_50px_rgba(127,29,29,0.22)] sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-red-500/15 pb-5">
                    <div>
                      <h2 className="font-display text-xl font-bold text-white">
                        How to Join
                      </h2>
                      <p className="text-xs text-zinc-400">
                        Minecraft Java Edition · No client mods required
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-2 rounded-full border border-red-400/45 bg-red-950/75 px-3.5 py-1.5 text-xs font-semibold text-red-200">
                      <span className="relative flex h-2.5 w-2.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-80" />
                        <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
                      </span>
                      <span>24/7 Online · Always Ready</span>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-red-500/20 bg-[#050506]/90 p-4 sm:col-span-2">
                      <div className="text-xs font-medium text-red-400">
                        Server Address
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
                        <code className="break-all font-mono text-base font-semibold text-white sm:text-xl">
                          {SERVER_IP}
                        </code>
                        <button
                          type="button"
                          onClick={handleCopyIp}
                          className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
                        >
                          {copied ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Copy Address</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    <div className="rounded-xl border border-red-500/20 bg-[#050506]/90 p-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-red-400">
                        <Server className="h-3.5 w-3.5" />
                        <span>Port</span>
                      </div>
                      <div className="mt-1.5 font-mono text-base font-semibold text-white tabular-nums">
                        {SERVER_PORT}
                      </div>
                    </div>

                    <div className="rounded-xl border border-red-500/20 bg-[#050506]/90 p-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-red-400">
                        <VoxelJavaIcon className="h-4 w-4" />
                        <span>Platform</span>
                      </div>
                      <div className="mt-1.5 text-sm font-semibold text-white">
                        Minecraft Java Edition (Fabric · No client mods required to join)
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <WorldShowcase onNavigate={handleNavigate} />
            <RulesSection onNavigate={handleNavigate} />
            <ModsDirectory onNavigate={handleNavigate} />
          </>
        )}

        {activePage === 'join' && (
          <JoinPage
            onCopyIp={handleCopyIp}
            copied={copied}
            onNavigate={handleNavigate}
          />
        )}

        {activePage === 'world' && (
          <WorldShowcase standalone onNavigate={handleNavigate} />
        )}

        {activePage === 'mods' && (
          <ModsDirectory standalone onNavigate={handleNavigate} />
        )}

        {activePage === 'rules' && (
          <RulesSection standalone onNavigate={handleNavigate} />
        )}

        {activePage === 'community' && (
          <ErrorBoundary>
            <CommunityPage onNotify={showToast} />
          </ErrorBoundary>
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onCopyIp={handleCopyIp}
        copied={copied}
      />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 inline-flex items-center gap-2 rounded-xl border border-red-400/55 bg-[#120709]/95 px-4 py-2.5 text-xs font-semibold text-red-100 shadow-[0_12px_32px_rgba(0,0,0,0.72)] backdrop-blur-md"
        >
          <Check className="h-4 w-4 text-red-400" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
