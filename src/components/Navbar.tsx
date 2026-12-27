import React, { useState } from 'react';
import { Check, Copy, ExternalLink, Menu, X } from 'lucide-react';
import { BRAND_NAME, SERVER_IP, SISTER_SERVER_URL } from '../data/mods';
import { ActivePage } from '../types';
import { MaceSpearLogo } from './VoxelArt';

interface NavbarProps {
  activePage: ActivePage;
  onNavigate: (page: ActivePage) => void;
  onCopyIp: () => void;
  copied: boolean;
}

const NAV_LINKS: Array<{ label: string; page: ActivePage }> = [
  { label: 'Home', page: 'home' },
  { label: 'How to Join', page: 'join' },
  { label: 'World', page: 'world' },
  { label: 'Mods', page: 'mods' },
  { label: 'Rules', page: 'rules' },
  { label: 'Community', page: 'community' },
];

export const Navbar: React.FC<NavbarProps> = ({ activePage, onNavigate, onCopyIp, copied }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (page: ActivePage) => {
    setMobileOpen(false);
    onNavigate(page);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-red-500/18 bg-[#050506]/88 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleLinkClick('home')}
          className="flex shrink-0 items-center gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
        >
          <MaceSpearLogo className="h-9 w-9 shrink-0" />
          <span className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap">
            {BRAND_NAME}
          </span>
        </button>

        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => {
            const isActive = activePage === link.page;
            return (
              <button
                key={link.page}
                type="button"
                onClick={() => handleLinkClick(link.page)}
                className={`whitespace-nowrap shrink-0 rounded text-sm font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 ${
                  isActive
                    ? 'text-red-400 underline decoration-red-500 underline-offset-8 decoration-2'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onCopyIp}
            aria-label={`Copy server IP ${SERVER_IP}`}
            className={`hidden sm:inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 ${
              copied
                ? 'border-red-400 bg-red-950/90 text-red-100 shadow-[0_0_20px_rgba(239,68,68,0.35)]'
                : 'border-red-500/35 bg-[#0c0a0b] text-red-200 hover:border-red-400/80 hover:bg-red-950/60 hover:text-white'
            }`}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-red-400" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <span className="max-w-[205px] truncate">{SERVER_IP}</span>
                <Copy className="h-3.5 w-3.5 text-red-400" />
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-red-500/30 bg-[#0c0a0b] text-zinc-100 hover:border-red-400 lg:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-red-500/18 bg-[#050506]/96 px-4 pb-5 pt-3 backdrop-blur-xl lg:hidden">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = activePage === link.page;
              return (
                <button
                  key={link.page}
                  type="button"
                  onClick={() => handleLinkClick(link.page)}
                  className={`flex min-h-[44px] items-center rounded-lg px-3 text-left text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-red-950/60 text-red-300'
                      : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
            <a
              href={SISTER_SERVER_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center justify-between rounded-lg px-3 text-sm font-medium text-red-300 hover:bg-zinc-900"
            >
              <span>Visit Our Other Server</span>
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>
          <button
            type="button"
            onClick={onCopyIp}
            className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-red-500/40 bg-[#0c0a0b] px-4 py-2 font-mono text-xs font-medium text-red-200 hover:border-red-400"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-red-400" />
                <span>Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-red-400" />
                <span>{SERVER_IP}</span>
              </>
            )}
          </button>
        </div>
      )}
    </header>
  );
};
