import React from 'react';
import { ArrowRight, Check, Copy, ExternalLink, Layers, Server, ShieldCheck } from 'lucide-react';
import { ART_ASSETS, BRAND_NAME, SERVER_IP, SERVER_PORT, SISTER_SERVER_URL } from '../data/mods';
import { ActivePage } from '../types';
import { VoxelJavaIcon } from './VoxelArt';

interface JoinPageProps {
  onCopyIp: () => void;
  copied: boolean;
  onNavigate: (page: ActivePage) => void;
}

const STEPS = [
  {
    step: '01',
    title: 'Launch Minecraft Java Edition',
    body: 'Open your Minecraft Launcher (vanilla or Fabric) and start Java Edition. No extra client mods or resource packs are needed to connect.',
  },
  {
    step: '02',
    title: 'Open Multiplayer → Add Server',
    body: `Click Multiplayer from the main menu, then click Add Server to save ${BRAND_NAME} in your server list for one-click access.`,
  },
  {
    step: '03',
    title: 'Paste the Server Address',
    body: `Enter ${SERVER_IP} in the Server Address field. Leave the port on default 25565 and click Done.`,
  },
  {
    step: '04',
    title: 'Drop In Anytime',
    body: `${BRAND_NAME} runs 24/7 with zero wake-up timers. Double-click the entry and start exploring all three expanded dimensions.`,
  },
];

export const JoinPage: React.FC<JoinPageProps> = ({ onCopyIp, copied, onNavigate }) => {
  return (
    <div className="min-h-[80vh]">
      <section className="relative overflow-hidden border-b border-red-500/18">
        <div className="absolute inset-0">
          <img
            src={ART_ASSETS.join}
            alt="Obsidian fortress bridge lit by bright crimson lanterns leading to a red beacon beam"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover object-center opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#050506]/68 via-[#050506]/52 to-[#050506]" />
        </div>

        <div className="relative mx-auto max-w-5xl px-4 pb-16 pt-20 text-center sm:px-6 sm:pt-24 lg:px-8">
          <p className="text-xs font-semibold tracking-wider text-red-400">
            Java Edition · 24/7 Online
          </p>
          <h1 className="text-crimson-gradient mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            How to Join {BRAND_NAME}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-zinc-200">
            Always running, instant entry, and zero client downloads required. Copy the address below and connect straight from Minecraft Java Edition.
          </p>
        </div>
      </section>

      <section className="voxel-grid-bg py-14 sm:py-18">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="sh-surface rounded-2xl border-red-500/30 p-6 shadow-[0_0_60px_rgba(127,29,29,0.28)] sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-red-500/15 pb-6">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Direct Server Details
                </h2>
                <p className="text-xs text-zinc-400">
                  Ready to connect right now
                </p>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-red-400/50 bg-red-950/80 px-3.5 py-1.5 text-xs font-semibold text-red-200">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-80" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
                </span>
                <span>24/7 Online · Always Ready</span>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-red-500/20 bg-[#050506]/90 p-5 sm:col-span-2">
                <div className="text-xs font-medium text-red-400">
                  Server Address
                </div>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                  <code className="break-all font-mono text-lg font-semibold text-white sm:text-2xl">
                    {SERVER_IP}
                  </code>
                  <button
                    type="button"
                    onClick={onCopyIp}
                    className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-red-500"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4" />
                        <span>Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" />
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
                <div className="mt-2 font-mono text-base font-semibold text-white tabular-nums">
                  {SERVER_PORT}
                </div>
              </div>

              <div className="rounded-xl border border-red-500/20 bg-[#050506]/90 p-4">
                <div className="flex items-center gap-2 text-xs font-medium text-red-400">
                  <VoxelJavaIcon className="h-4 w-4" />
                  <span>Platform</span>
                </div>
                <div className="mt-2 text-sm font-semibold text-white">
                  Minecraft Java Edition (Fabric · No client mods required)
                </div>
              </div>
            </div>
          </div>

          <div className="mt-14">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Quick connection guide
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {STEPS.map((item) => (
                <article key={item.step} className="sh-surface rounded-2xl p-6">
                  <div className="font-mono text-xs font-semibold text-red-400">
                    {item.step}
                  </div>
                  <h3 className="mt-2 font-display text-lg font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                    {item.body}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="sh-surface rounded-2xl p-6">
              <div className="flex items-center gap-2.5 text-red-400">
                <Layers className="h-5 w-5" />
                <h3 className="font-display text-base font-bold text-white">
                  Cross-version Java support
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                ViaFabric and ViaBackwards run server-side so players on multiple Java Edition releases can hop straight in without swapping profiles.
              </p>
            </div>
            <div className="sh-surface rounded-2xl p-6">
              <div className="flex items-center gap-2.5 text-red-400">
                <ShieldCheck className="h-5 w-5" />
                <h3 className="font-display text-base font-bold text-white">
                  Fair survival out of the box
                </h3>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                GrimAC and Meow Anti-Xray protect every chunk automatically while keeping dupers, combat swaps, and vanilla movement mechanics intact.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-red-500/20 bg-[#090809] p-6">
            <div>
              <h3 className="font-display text-lg font-bold text-white">
                Want to preview what awaits inside?
              </h3>
              <p className="mt-1 text-xs text-zinc-400">
                Check out all three rebuilt dimensions or visit our sister server.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('world')}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-500"
              >
                <span>Explore the World</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <a
                href={SISTER_SERVER_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-red-500/35 px-4 py-2.5 text-xs font-semibold text-red-200 hover:border-red-400"
              >
                <span>Visit Our Other Server</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
