'use client';

import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceArea,
} from 'recharts';
import { BarChart2, ChevronDown } from 'lucide-react';
import { EnvironmentalPoint, TimeRange } from '@/types/telemetry';

interface EnvironmentalChartProps {
  data: EnvironmentalPoint[];
  selectedRange?: TimeRange;
  onRangeChange?: (range: TimeRange) => void;
}

const RANGE_OPTIONS: { value: TimeRange; desktopLabel: string; mobileLabel: string }[] = [
  { value: '24h', desktopLabel: '24 h', mobileLabel: '24 horas' },
  { value: '7d', desktopLabel: '7 días', mobileLabel: '7 días' },
  { value: '30d', desktopLabel: '30 días', mobileLabel: '30 días' },
];

export function EnvironmentalChart({
  data,
  selectedRange: controlledRange,
  onRangeChange,
}: EnvironmentalChartProps) {
  const [internalRange, setInternalRange] = useState<TimeRange>('24h');
  const activeRange = controlledRange ?? internalRange;

  const handleSelectRange = (range: TimeRange) => {
    setInternalRange(range);
    onRangeChange?.(range);
  };

  return (
    <section
      aria-labelledby="env-chart-title"
      className="rounded-2xl border border-stone-200/80 bg-white/95 p-4 shadow-sm backdrop-blur-sm sm:p-5"
    >
      {/* Cabecera responsiva */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-950/5 text-emerald-900">
            <BarChart2 className="h-5 w-5" />
          </div>
          <div>
            <h2
              id="env-chart-title"
              className="text-base font-bold tracking-tight text-stone-900 sm:text-lg"
            >
              Comportamiento ambiental
            </h2>
            <p className="hidden text-xs text-stone-500 sm:block">
              Promedio interno del apiario · Banda normal de cría: 32 – 36,5 °C
            </p>
          </div>
        </div>

        {/* Selector Escritorio: Píldoras horizontales */}
        <div
          role="group"
          aria-label="Rango temporal"
          className="hidden items-center gap-1 rounded-xl bg-stone-100 p-1 sm:flex"
        >
          {RANGE_OPTIONS.map((opt) => {
            const isActive = activeRange === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelectRange(opt.value)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#166534] text-white shadow-sm'
                    : 'text-stone-600 hover:bg-stone-200/70 hover:text-stone-900'
                }`}
              >
                {opt.desktopLabel}
              </button>
            );
          })}
        </div>

        {/* Selector Móvil: Desplegable compacto */}
        <div className="relative sm:hidden">
          <select
            aria-label="Seleccionar rango temporal"
            value={activeRange}
            onChange={(e) => handleSelectRange(e.target.value as TimeRange)}
            className="appearance-none rounded-xl border border-stone-200 bg-stone-50 py-1.5 pl-3 pr-8 text-xs font-semibold text-stone-800 focus:border-[#166534] focus:outline-none"
          >
            {RANGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.mobileLabel}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-500" />
        </div>
      </div>

      {/* Leyenda */}
      <div className="mb-3 flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-stone-700 sm:justify-start sm:pl-2">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]" />
          <span>Temperatura (°C)</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#2563eb]" />
          <span>Humedad (%)</span>
        </div>
      </div>

      {/* Gráfica Recharts */}
      <div className="h-[210px] w-full sm:h-[245px]">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart
            data={data}
            margin={{ top: 8, right: -12, left: -18, bottom: 0 }}
          >
            <defs>
              <linearGradient id="tempAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.01} />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#e7e5e4"
            />

            <XAxis
              dataKey="timestamp"
              tick={{ fill: '#57534e', fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: '#d6d3d1' }}
              minTickGap={20}
            />

            {/* Eje Izquierdo: Temperatura */}
            <YAxis
              yAxisId="temp"
              domain={[30, 38]}
              ticks={[30, 32, 34, 36, 38]}
              tick={{ fill: '#57534e', fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: '#d6d3d1' }}
            />

            {/* Eje Derecho: Humedad */}
            <YAxis
              yAxisId="hum"
              orientation="right"
              domain={[40, 80]}
              ticks={[40, 60, 80]}
              tick={{ fill: '#57534e', fontSize: 11 }}
              tickLine={false}
              axisLine={{ stroke: '#d6d3d1' }}
            />

            {/* Banda normal de cría (32 - 36.5 °C) */}
            <ReferenceArea
              yAxisId="temp"
              y1={32}
              y2={36.5}
              fill="#166534"
              fillOpacity={0.04}
            />

            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(255, 255, 255, 0.96)',
                borderColor: '#e7e5e4',
                borderRadius: '12px',
                fontSize: '12px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
              }}
              formatter={(value: unknown, name: unknown) => {
                const label = String(name ?? '');
                if (typeof value !== 'number' || Number.isNaN(value)) {
                  return ['Sin lectura', label];
                }
                const formatted = value.toLocaleString('es-CO', {
                  minimumFractionDigits: label.includes('Temp') ? 1 : 0,
                  maximumFractionDigits: 1,
                });
                return [
                  label.includes('Temp') ? `${formatted} °C` : `${formatted} %`,
                  label,
                ];
              }}
            />

            <Area
              yAxisId="temp"
              type="monotone"
              dataKey="temperatura"
              fill="url(#tempAreaGrad)"
              stroke="none"
              connectNulls={false}
              tooltipType="none"
            />

            <Line
              yAxisId="temp"
              type="monotone"
              dataKey="temperatura"
              name="Temperatura (°C)"
              stroke="#f59e0b"
              strokeWidth={2.2}
              connectNulls={false}
              dot={{ r: 3.5, fill: '#ffffff', stroke: '#f59e0b', strokeWidth: 2 }}
              activeDot={{ r: 5, fill: '#f59e0b', stroke: '#ffffff', strokeWidth: 2 }}
            />

            <Line
              yAxisId="hum"
              type="monotone"
              dataKey="humedad"
              name="Humedad (%)"
              stroke="#2563eb"
              strokeWidth={2.2}
              connectNulls={false}
              dot={{ r: 3.5, fill: '#ffffff', stroke: '#2563eb', strokeWidth: 2 }}
              activeDot={{ r: 5, fill: '#2563eb', stroke: '#ffffff', strokeWidth: 2 }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}