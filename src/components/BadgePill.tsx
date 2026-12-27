import React from 'react';
import { BadgeConfig } from '../types';

export const BadgePill: React.FC<{ badge: BadgeConfig; size?: 'sm' | 'md' }> = ({
  badge,
  size = 'sm',
}) => {
  const safeBg = /^#[0-9a-fA-F]{6}$/.test(badge.bgColor) ? badge.bgColor : '#1a0b0d';
  const safeText = /^#[0-9a-fA-F]{6}$/.test(badge.textColor) ? badge.textColor : '#fca5a5';
  const safeBorder = /^#[0-9a-fA-F]{6}$/.test(badge.borderColor) ? badge.borderColor : '#ef4444';

  return (
    <span
      className={`inline-flex items-center rounded-full border font-semibold leading-none whitespace-nowrap ${
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      }`}
      style={{
        backgroundColor: safeBg,
        color: safeText,
        borderColor: safeBorder,
        boxShadow: badge.glow ? `0 0 12px ${safeBorder}66` : undefined,
      }}
    >
      {badge.label}
    </span>
  );
};

export const PlayerAvatar: React.FC<{
  username: string;
  size?: number;
  className?: string;
}> = ({ username, size = 40, className = '' }) => {
  const initial = (username.trim().charAt(0) || '?').toUpperCase();
  const fontSize = Math.max(12, Math.round(size * 0.44));

  return (
    <div
      className={`flex shrink-0 select-none items-center justify-center rounded-lg border border-red-500/40 bg-gradient-to-br from-[#2a0a0f] via-[#140709] to-[#09090b] font-bold uppercase text-red-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] ${className}`}
      style={{ width: size, height: size, fontSize }}
      aria-label={`${username || 'Player'} avatar`}
      title={username || 'Player'}
    >
      {initial}
    </div>
  );
};
