import React from 'react';
import { ART_ASSETS } from '../data/mods';

/** ShatteredHorizon mace & shield icon with recolored bright-red runes */
export const MaceSpearLogo: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <img
    src={ART_ASSETS.icon}
    alt="ShatteredHorizon mace and shield emblem"
    referrerPolicy="no-referrer"
    className={`rounded-lg border border-red-500/40 bg-[#08080a] object-cover shadow-[0_0_18px_rgba(239,68,68,0.28)] ${className}`}
  />
);

/** Voxel-style Icons in sleek black & bright red */
export const VoxelJavaIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="4" width="16" height="16" fill="#1a090c" stroke="#ef4444" strokeWidth="1.5" />
    <rect x="4" y="4" width="16" height="5" fill="#dc2626" />
    <rect x="8" y="12" width="3" height="3" fill="#fca5a5" />
    <rect x="13" y="12" width="3" height="3" fill="#ef4444" />
  </svg>
);
