import React from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { BRAND_NAME, SERVER_IP, SISTER_SERVER_URL } from '../data/mods';
import { ActivePage } from '../types';
import { MaceSpearLogo, VoxelJavaIcon } from './VoxelArt';

interface FooterProps {
  onNavigate: (page: ActivePage) => void;
  onCopyIp: () => void;
  copied: boolean;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate, onCopyIp, copied }) => {
  return (
    <footer className="mt-16 border-t border-red-500/18 bg-[#030304]">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-3 text-left"
            >
              <MaceSpearLogo className="h-10 w-10" />
              <div>
                <div className="font-display text-lg font-bold leading-none text-white">
                  {BRAND_NAME}
                </div>
                <div className="mt-1 text-xs font-medium text-red-400">
                  24/7 Java Survival Network
                </div>
              </div>
            </button>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onCopyIp}
                className="inline-flex items-center gap-2 rounded-full border border-red-500/35 bg-[#0c0a0b] px-3.5 py-1.5 font-mono text-xs font-medium text-red-200 transition-colors hover:border-red-400 hover:text-white"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-red-400" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <span>{SERVER_IP}</span>
                    <Copy className="h-3.5 w-3.5 text-red-400" />
                  </>
                )}
              </button>

              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                <VoxelJavaIcon className="h-4 w-4" />
                <span>Java Edition · 24/7</span>
              </span>
            </div>
          </div>

          <div className="flex flex-col items-start gap-4 md:items-end">
            <nav className="flex flex-wrap items-center gap-x-6 gap-y-2.5 text-sm text-zinc-400" aria-label="Footer navigation">
              <button type="button" onClick={() => onNavigate('home')} className="hover:text-red-300">
                Home
              </button>
              <button type="button" onClick={() => onNavigate('join')} className="hover:text-red-300">
                How to Join
              </button>
              <button type="button" onClick={() => onNavigate('world')} className="hover:text-red-300">
                World
              </button>
              <button type="button" onClick={() => onNavigate('mods')} className="hover:text-red-300">
                Mods
              </button>
              <button type="button" onClick={() => onNavigate('rules')} className="hover:text-red-300">
                Rules
              </button>
              <button type="button" onClick={() => onNavigate('community')} className="hover:text-red-300">
                Community
              </button>
            </nav>

            <a
              href={SISTER_SERVER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-950/35 px-3.5 py-1.5 text-xs font-semibold text-red-200 transition-colors hover:border-red-400 hover:bg-red-950/65"
            >
              <span>Visit Our Other Server — SpearedHorizon</span>
              <ExternalLink className="h-3.5 w-3.5 text-red-400" />
            </a>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-red-500/12 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>Fan-made server. Not affiliated with Mojang or Microsoft.</p>
          <p className="font-mono">Port 25565 · Fabric · Java Edition Only</p>
        </div>
      </div>
    </footer>
  );
};
