'use client';

import React from 'react';

export type PastelTone = 'peach' | 'mint' | 'rose' | 'sky';

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  icon: Icon,
  action,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E3F1E8] text-[#1F4E2E]">
          <Icon className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <span className="block text-[10px] font-bold uppercase tracking-widest text-[#2E6B3E]">
            {eyebrow}
          </span>
          <h1 className="text-xl font-extrabold tracking-tight text-[#1A261E] sm:text-2xl">
            {title}
          </h1>
          <p className="truncate text-xs text-stone-500">{subtitle}</p>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function PastelStatCard({
  value,
  label,
  note,
  tone = 'peach',
  icon: Icon,
}: {
  value: string;
  label: string;
  note: string;
  tone?: PastelTone;
  icon: React.ElementType;
}) {
  const styles: Record<PastelTone, { card: string; iconColor: string }> = {
    peach: { card: 'bg-[#FCEBD6] border-[#F4DEC2]', iconColor: 'text-[#D9822B]' },
    mint: { card: 'bg-[#E3F1E8] border-[#CFE6D8]', iconColor: 'text-[#2E7D4F]' },
    rose: { card: 'bg-[#FBE7E7] border-[#F3D3D3]', iconColor: 'text-[#C85A53]' },
    sky: { card: 'bg-[#E6F0FA] border-[#D2E3F5]', iconColor: 'text-[#3B76B8]' },
  };

  return (
    <article
      className={`flex h-[96px] items-center gap-3.5 rounded-2xl border px-4 py-3 ${styles[tone].card}`}
    >
      <span className={`flex h-9 w-9 shrink-0 items-center justify-center ${styles[tone].iconColor}`}>
        <Icon className="h-5 w-5" />
      </span>
      <div className="min-w-0 flex-1">
        <strong className="block truncate text-[21px] font-extrabold leading-tight text-[#1A261E] tabular-nums">
          {value}
        </strong>
        <span className="block truncate text-xs font-semibold text-[#2E3B32]">{label}</span>
        <small className="block truncate text-[11px] text-stone-500">{note}</small>
      </div>
    </article>
  );
}

export function StatusBadge({ value }: { value: string }) {
  const isOk = ['Conectada', 'Cerrada', 'Confirmada', 'Finalizada', 'Imprescindible'].includes(value);
  const isCrit = ['Sin conexión', 'Crítica'].includes(value);
  const isWarn = [
    'Requiere revisión',
    'Preliminar',
    'Notificada',
    'En seguimiento',
    'Útil',
    'Pendiente',
  ].includes(value);

  const cls = isOk
    ? 'bg-[#E3F1E8] text-[#1F5E38]'
    : isCrit
    ? 'bg-[#FBE7E7] text-[#B43C36]'
    : isWarn
    ? 'bg-[#FCEBD6] text-[#9A5B13]'
    : 'bg-stone-100 text-stone-600';

  const dot = isOk
    ? 'bg-[#2E7D4F]'
    : isCrit
    ? 'bg-[#C85A53]'
    : isWarn
    ? 'bg-[#D9822B]'
    : 'bg-stone-400';

  return (
    <span
      className={`inline-flex h-5 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[10px] font-bold ${cls}`}
    >
      <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${dot}`} />
      {value}
    </span>
  );
}

export function ForestButton({
  children,
  onClick,
  type = 'button',
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      className="inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#1F4E2E] px-3.5 text-xs font-semibold text-white transition hover:bg-[#173B23]"
    >
      {children}
    </button>
  );
}

export function SurfaceCard({
  title,
  subtitle,
  icon: Icon,
  rightSlot,
  children,
  className = '',
}: {
  title: string;
  subtitle?: string;
  icon?: React.ElementType;
  rightSlot?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`flex h-full flex-col rounded-2xl border border-stone-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${className}`}
    >
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2">
          {Icon && (
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#E3F1E8] text-[#1F4E2E]">
              <Icon className="h-3.5 w-3.5" />
            </span>
          )}
          <div className="min-w-0">
            <h2 className="truncate text-sm font-bold text-[#1A261E]">{title}</h2>
            {subtitle && <p className="truncate text-[11px] text-stone-500">{subtitle}</p>}
          </div>
        </div>
        {rightSlot && <div className="flex shrink-0 items-center gap-2">{rightSlot}</div>}
      </div>
      <div className="flex-1">{children}</div>
    </section>
  );
}