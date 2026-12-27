import React from 'react';
import { ArrowRight, EyeOff, ShieldAlert, Swords, Wrench } from 'lucide-react';
import { ART_ASSETS, BRAND_NAME } from '../data/mods';
import { ActivePage } from '../types';

interface RuleCard {
  id: string;
  allowed: boolean;
  label: string;
  title: string;
  description: string;
  detail: string;
}

const RULES: RuleCard[] = [
  {
    id: 'no-hacks',
    allowed: false,
    label: 'Not Allowed',
    title: 'No hack clients',
    description: 'GrimAC blocks modified/cheat clients.',
    detail: 'Kill aura, fly hacks, speed cheats, reach exploits, and automated combat clients trigger automatic checks and enforcement.',
  },
  {
    id: 'no-xray',
    allowed: false,
    label: 'Not Allowed',
    title: 'No X-ray',
    description: 'Meow Anti-Xray hides ores from X-ray packs and clients.',
    detail: 'Hidden ore obfuscation protects diamonds, ancient debris, and underground bases from X-ray texture packs or client tracers.',
  },
  {
    id: 'dupers-ok',
    allowed: true,
    label: 'Allowed',
    title: 'Common dupers are allowed',
    description: 'Concrete, carpet, string (String Dupers Return), and TNT dupers are fair game.',
    detail: 'Build large-scale farms, perimeter breakers, and automated fuel lines using classic survival dupers without worrying about bans.',
  },
  {
    id: 'glitches-ok',
    allowed: true,
    label: 'Allowed',
    title: 'Combat & movement glitches allowed',
    description: 'Lunge swapping, attribute swapping, and similar vanilla/Fabric mechanics are allowed.',
    detail: `Creative tech and high-skill weapon swaps are part of the ${BRAND_NAME} meta. Bring your sharpest combos.`,
  },
];

interface RulesSectionProps {
  standalone?: boolean;
  onNavigate?: (page: ActivePage) => void;
}

export const RulesSection: React.FC<RulesSectionProps> = ({ standalone = false, onNavigate }) => {
  return (
    <div className={standalone ? 'min-h-[80vh]' : ''}>
      {standalone && (
        <section className="relative overflow-hidden border-b border-red-500/18">
          <div className="absolute inset-0">
            <img
              src={ART_ASSETS.rules}
              alt="Dark obsidian fortress gate glowing with bright red lanterns"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover object-center opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#050506]/70 via-[#050506]/55 to-[#050506]" />
          </div>
          <div className="relative mx-auto max-w-5xl px-4 pb-16 pt-20 text-center sm:px-6 sm:pt-24 lg:px-8">
            <p className="text-xs font-semibold tracking-wider text-red-400">
              Server Policy
            </p>
            <h1 className="text-crimson-gradient mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              Short and Simple
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-zinc-200">
              No bloated rulebooks. Dupers and vanilla-adjacent glitches stay in. Cheat clients and X-ray stay out.
            </p>
          </div>
        </section>
      )}

      <section id="rules" className={`mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 ${standalone ? 'py-16 sm:py-20' : 'py-20'}`}>
        {!standalone && (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-wider text-red-400">
                Server Policy
              </p>
              <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Short and Simple
              </h2>
              <p className="mt-3 text-base leading-relaxed text-zinc-400">
                Dupers and glitches are allowed. Hacks and X-ray are not.
              </p>
            </div>
            {onNavigate && (
              <button
                type="button"
                onClick={() => onNavigate('rules')}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-red-500/35 bg-[#0c0a0b] px-4 py-2 text-xs font-semibold text-red-200 hover:border-red-400 hover:text-white"
              >
                <span>Open Rules Page</span>
                <ArrowRight className="h-3.5 w-3.5 text-red-400" />
              </button>
            )}
          </div>
        )}

        <div className={`${standalone ? '' : 'mt-10'} grid grid-cols-1 gap-5 md:grid-cols-2`}>
          {RULES.map((rule) => (
            <article
              key={rule.id}
              className={`sh-surface sh-surface-hover flex flex-col gap-3 rounded-2xl p-6 sm:p-7 ${
                rule.allowed
                  ? 'border-zinc-700/60 hover:border-zinc-400/70'
                  : 'border-red-500/30 hover:border-red-400/70'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <h3 className="font-display text-xl font-bold text-white">
                  {rule.title}
                </h3>

                <span
                  className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${
                    rule.allowed
                      ? 'border-zinc-400/45 bg-zinc-900 text-zinc-100'
                      : 'border-red-400/55 bg-red-950/80 text-red-300'
                  }`}
                >
                  {rule.label}
                </span>
              </div>

              <div>
                <p className="text-sm leading-relaxed text-zinc-300">
                  {rule.description}
                </p>
                {standalone && (
                  <p className="mt-3 text-xs leading-relaxed text-zinc-400">
                    {rule.detail}
                  </p>
                )}
              </div>
            </article>
          ))}
        </div>

        {standalone && (
          <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: ShieldAlert, title: 'GrimAC', copy: 'Real-time movement and combat cheat detection.' },
              { icon: EyeOff, title: 'Meow Anti-Xray', copy: 'Server-side ore obfuscation against X-ray packs.' },
              { icon: Wrench, title: 'String Dupers Return', copy: 'Classic duper setups supported intentionally.' },
              { icon: Swords, title: 'Skill-First PvP', copy: 'Lunge & attribute swapping stay fair game.' },
            ].map((item) => (
              <div key={item.title} className="sh-surface rounded-xl p-5">
                <item.icon className="h-5 w-5 text-red-400" />
                <h3 className="mt-3 font-display text-base font-bold text-white">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  {item.copy}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
