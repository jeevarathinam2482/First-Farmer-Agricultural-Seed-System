import React from 'react';
import { LucideIcon } from 'lucide-react';
import { BotanicalShaderCanvas, ShaderPreset } from '../shaders/BotanicalShaderCanvas';

interface PageBannerProps {
  badge: string;
  title: string;
  description: string;
  icon: LucideIcon;
  preset?: ShaderPreset;
  rightSlot?: React.ReactNode;
}

export const PageBanner: React.FC<PageBannerProps> = ({
  badge,
  title,
  description,
  icon: Icon,
  preset = 'aurora',
  rightSlot,
}) => {
  return (
  <section className="shader-frame relative overflow-hidden rounded-[1.75rem] border border-white/20 text-white shadow-botanical-lg">
  <div className="absolute inset-0">
  <BotanicalShaderCanvas preset={preset} intensity={1.12} />
  </div>

  {/* Legibility + colour grading */}
  <div className="absolute inset-0 bg-gradient-to-r from-canopy-950/80 via-canopy-950/45 to-canopy-950/10" />
  <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-white/5" />
  <div className="absolute inset-0 noise-overlay-dark" />

  {/* Orbits */}
  <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full border border-white/15" />
  <div className="pointer-events-none absolute -right-10 -top-12 h-52 w-52 rounded-full border border-dashed border-white/20" />
  <div className="pointer-events-none absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-harvest-400/10 blur-2xl" />

  <div className="relative z-10 flex flex-col justify-between gap-6 p-6 sm:p-8 md:flex-row md:items-center">
  <div className="max-w-2xl space-y-3">
  <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-harvest-200 shadow-sm">
  <Icon className="h-3.5 w-3.5 text-harvest-300" />
  <span>{badge}</span>
  </div>
  <h1 className="font-display text-2xl font-bold tracking-tight text-white drop-shadow-sm sm:text-4xl">
  {title}
  </h1>
  <p className="max-w-xl text-sm leading-relaxed text-white/80 sm:text-[15px]">{description}</p>
  </div>

  <div className="flex flex-shrink-0 items-center gap-4">
  {rightSlot ? (
  <div>{rightSlot}</div>
  ) : (
  <div className="relative hidden md:flex h-24 w-24 items-center justify-center">
  <div className="absolute inset-0 rounded-[1.6rem] bg-white/10 ring-1 ring-white/25" />
  <div className="absolute inset-2 rounded-[1.2rem] border border-dashed border-white/25" />
  <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-harvest-300/30 to-canopy-400/20 text-harvest-200 ring-1 ring-white/20">
  <Icon className="h-7 w-7" />
  </div>
  </div>
  )}
  </div>
  </div>
  </section>
  );
};
