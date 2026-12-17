'use client';

import React, { useState } from 'react';
import { Activity, Download, Droplets, FileBarChart, Thermometer, Weight } from 'lucide-react';
import { ForestButton, PastelStatCard, SectionHeader, SurfaceCard } from './ui';

export function ReportsView() {
  const [period, setPeriod] = useState<'24 h' | '7 días' | '14 días'>('7 días');

  const weightBars = [40.8, 41.05, 41.2, 41.4, 41.65, 41.8, 41.95];
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  const exportCsv = () => {
    const csv = [
      'Dia,Temp_Cria_C,Humedad_Int_Pct,Peso_Kg',
      'Lun,34.2,66,40.80',
      'Mar,34.5,68,41.05',
      'Mie,33.9,71,41.20',
      'Jue,34.8,65,41.40',
      'Vie,35.1,63,41.65',
      'Sab,34.4,69,41.80',
      'Dom,34.5,65,41.95',
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'smarthive-santa-marta.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        eyebrow="ANÁLISIS DEL APIARIO · FINCA SANTA MARTA"
        title="Reportes y tendencias"
        subtitle="Curva térmica de cría (32–36,5 °C) y ganancia diaria de peso por flujo de néctar."
        icon={FileBarChart}
        action={
          <ForestButton onClick={exportCsv}>
            <Download className="h-4 w-4" /> Exportar CSV
          </ForestButton>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <PastelStatCard icon={Thermometer} value="34,5 °C" label="Temp. cría media" note="Dentro de 32–36,5 °C" tone="rose" />
        <PastelStatCard icon={Droplets} value="65 %" label="Humedad media" note="Estable vs. línea base" tone="sky" />
        <PastelStatCard icon={Weight} value="+1,15 kg" label="Flujo de néctar" note="Ganancia semanal" tone="mint" />
        <PastelStatCard icon={Activity} value="98,4 %" label="Tramas recibidas" note="Sin caídas >2 kg" tone="peach" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SurfaceCard
          className="lg:col-span-7"
          title="Temperatura de cría vs. Humedad interna"
          subtitle={`Banda sombreada: rango saludable 32 – 36,5 °C (${period})`}
          icon={Activity}
          rightSlot={
            <div className="flex items-center gap-1 rounded-xl bg-[#FAF9F5] p-1">
              {(['24 h', '7 días', '14 días'] as const).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`h-6 rounded-lg px-2 text-[11px] font-semibold ${
                    period === p ? 'bg-[#1F4E2E] text-white' : 'text-stone-500'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          }
        >
          <div className="space-y-2">
            <div className="flex items-center gap-4 text-[11px] font-semibold">
              <span className="flex items-center gap-1.5 text-stone-700">
                <i className="h-2 w-2 rounded-full bg-[#D9822B]" /> Temperatura (°C)
              </span>
              <span className="flex items-center gap-1.5 text-stone-700">
                <i className="h-2 w-2 rounded-full bg-[#3B76B8]" /> Humedad (%)
              </span>
            </div>

            <svg viewBox="0 0 420 150" className="h-44 w-full overflow-visible">
              <rect x="28" y="25" width="380" height="75" rx="6" fill="#E3F1E8" opacity="0.55" />
              <text x="34" y="37" fontSize="9" fill="#2E7D4F" fontWeight="600">
                Banda normal cría (32 – 36,5 °C)
              </text>

              <text x="0" y="28" fontSize="9" fill="#A8A29E">38°</text>
              <text x="0" y="65" fontSize="9" fill="#A8A29E">35°</text>
              <text x="0" y="102" fontSize="9" fill="#A8A29E">32°</text>

              <polyline
                fill="none"
                stroke="#3B76B8"
                strokeWidth="2.2"
                points="35,58 96,52 157,45 218,60 279,64 340,50 400,56"
              />
              <polyline
                fill="none"
                stroke="#D9822B"
                strokeWidth="2.5"
                points="35,74 96,68 157,78 218,62 279,56 340,70 400,66"
              />
              {[
                [35, 74],
                [96, 68],
                [157, 78],
                [218, 62],
                [279, 56],
                [340, 70],
                [400, 66],
              ].map(([cx, cy], idx) => (
                <circle key={idx} cx={cx} cy={cy} r="3.5" fill="#fff" stroke="#D9822B" strokeWidth="2" />
              ))}

              {days.map((d, i) => (
                <text key={d} x={30 + i * 60} y="136" fontSize="9.5" fill="#78716C">
                  {d}
                </text>
              ))}
            </svg>
          </div>
        </SurfaceCard>

        <SurfaceCard
          className="lg:col-span-5"
          title="Peso de colmena (kg)"
          subtitle="Tendencia de acopio de néctar."
          icon={Weight}
        >
          <div className="flex h-44 items-end justify-between gap-2 pt-4">
            {weightBars.map((w, i) => {
              const heightPct = Math.round(((w - 39.5) / 3) * 100);
              return (
                <div key={days[i]} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                  <span className="text-[10px] font-bold text-stone-600 tabular-nums">
                    {w.toFixed(1)}
                  </span>
                  <div className="flex h-28 w-full max-w-[32px] items-end rounded-lg bg-[#FAF9F5] p-1">
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full rounded-md bg-[#2E7D4F]"
                    />
                  </div>
                  <span className="text-[10px] text-stone-400">{days[i]}</span>
                </div>
              );
            })}
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
}