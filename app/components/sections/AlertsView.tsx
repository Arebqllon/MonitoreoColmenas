'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Check,
  CheckCircle2,
  Droplets,
  ShieldAlert,
  Thermometer,
} from 'lucide-react';
import { ALERTS } from './types';
import { PastelStatCard, SectionHeader, StatusBadge, SurfaceCard } from './ui';

export function AlertsView() {
  const [filter, setFilter] = useState('Todas');
  const [resolved, setResolved] = useState<string[]>([]);

  const visible = ALERTS.filter(
    (a) => filter === 'Todas' || a.priority === filter || a.state === filter
  );

  const humidityComparison = [
    { hive: 'SM-001', base: 64, actual: 65, delta: '+1%' },
    { hive: 'SM-002', base: 63, actual: 62, delta: '-1%' },
    { hive: 'SM-008', base: 64, actual: 78, delta: '+14%' },
    { hive: 'SM-021', base: 65, actual: 66, delta: '+1%' },
  ];

  return (
    <div className="space-y-4">
      <SectionHeader
        eyebrow="ALERTAS BASADAS EN EVIDENCIA · FINCA SANTA MARTA"
        title="Alertas"
        subtitle="Temperatura interior (imprescindible) y humedad relativa comparada con la propia colmena."
        icon={Bell}
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <PastelStatCard
          icon={Thermometer}
          value="32–36,5°"
          label="Temp. interior (Cría)"
          note="Imprescindible · Puesta/enjambre"
          tone="rose"
        />
        <PastelStatCard
          icon={Droplets}
          value="Vs. Propia"
          label="Humedad interior"
          note="Útil · Sin umbral único"
          tone="sky"
        />
        <PastelStatCard
          icon={ShieldAlert}
          value="3"
          label="Alertas activas"
          note="SM-008 · SM-021"
          tone="peach"
        />
        <PastelStatCard
          icon={CheckCircle2}
          value={String(1 + resolved.length)}
          label="Cerradas"
          note="Verificadas"
          tone="mint"
        />
      </div>

      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
        <div className="flex items-start gap-3 rounded-2xl border border-[#F3D3D3] bg-[#FBE7E7]/45 p-3.5 text-xs">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#C85A53]">
            <Thermometer className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <strong className="font-bold text-[#1A261E]">Temperatura · Interior</strong>
              <StatusBadge value="Imprescindible" />
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-stone-600">
              Detecta inicio/fin de <strong>puesta, enjambrazón, muerte de la colonia</strong> y
              alertas sanitarias (rango de cría: <strong>32 – 36,5 °C</strong>).
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-[#D2E3F5] bg-[#E6F0FA]/45 p-3.5 text-xs">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#3B76B8]">
            <Droplets className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <strong className="font-bold text-[#1A261E]">Humedad · Interior</strong>
              <StatusBadge value="Útil" />
            </div>
            <p className="mt-1 text-[11px] leading-relaxed text-stone-600">
              Evalúa <strong>riesgo de patógenos y pérdidas invernales</strong>. Sin intervalo
              normal único: <strong>compara con la propia colmena</strong> (propóleo y cera
              distorsionan la lectura).
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SurfaceCard
          className="lg:col-span-8"
          title="Eventos activos por colmena"
          subtitle="Apoyo a la inspección apícola (no diagnóstico clínico)."
          icon={Bell}
          rightSlot={
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="h-8 rounded-lg border border-stone-200 bg-[#FAF9F5] px-2.5 text-xs text-stone-700 focus:border-[#1F4E2E] focus:outline-none"
            >
              <option>Todas</option>
              <option>Imprescindible</option>
              <option>Útil</option>
              <option>Técnica</option>
              <option>Cerrada</option>
            </select>
          }
        >
          <div className="space-y-2">
            {visible.map((a) => {
              const isClosed = resolved.includes(a.id) || a.state === 'Cerrada';
              return (
                <div
                  key={a.id}
                  className="flex flex-col justify-between gap-2.5 rounded-xl border border-stone-100 bg-[#FAF9F5]/80 p-3 sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        a.sensor === 'DS18B20'
                          ? 'bg-[#FBE7E7] text-[#C85A53]'
                          : a.sensor === 'SHT31'
                          ? 'bg-[#E6F0FA] text-[#3B76B8]'
                          : 'bg-[#FCEBD6] text-[#B86E14]'
                      }`}
                    >
                      {a.sensor === 'DS18B20' ? (
                        <Thermometer className="h-4 w-4" />
                      ) : a.sensor === 'SHT31' ? (
                        <Droplets className="h-4 w-4" />
                      ) : (
                        <AlertTriangle className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <strong className="text-xs font-bold text-[#1A261E]">{a.title}</strong>
                        <span className="rounded bg-white px-1.5 py-0.5 font-mono text-[10px] font-bold text-stone-600 ring-1 ring-stone-200/80">
                          {a.hive} · {a.sensor}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-stone-600">{a.evidence}</p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-end gap-2">
                    <strong className="text-xs font-extrabold text-[#1A261E] tabular-nums">
                      {a.value}
                    </strong>
                    <StatusBadge value={isClosed ? 'Cerrada' : a.state} />
                    {!isClosed && (
                      <button
                        type="button"
                        onClick={() => setResolved((v) => [...v, a.id])}
                        title="Marcar revisada"
                        className="flex h-6 w-6 items-center justify-center rounded-md border border-stone-200 bg-white text-stone-600 hover:border-[#2E7D4F] hover:text-[#1F4E2E]"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </SurfaceCard>

        <SurfaceCard
          className="lg:col-span-4"
          title="Humedad vs. Línea Base Propia"
          subtitle="Comparación intra-colmena (sin umbral fijo)."
          icon={Droplets}
        >
          <div className="flex h-full flex-col justify-between gap-3">
            <div className="space-y-3">
              {humidityComparison.map((item) => {
                const isAlert = item.hive === 'SM-008';
                return (
                  <div key={item.hive} className="space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <strong className="font-bold text-[#1A261E]">{item.hive}</strong>
                      <span
                        className={`text-[11px] font-bold tabular-nums ${
                          isAlert ? 'text-[#C85A53]' : 'text-[#2E7D4F]'
                        }`}
                      >
                        {item.actual}% ({item.delta})
                      </span>
                    </div>
                    <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-stone-100">
                      <div
                        style={{ width: `${item.base}%` }}
                        className="absolute inset-y-0 left-0 rounded-full bg-stone-300/80"
                      />
                      <div
                        style={{ width: `${item.actual}%` }}
                        className={`h-full rounded-full opacity-85 ${
                          isAlert ? 'bg-[#D9822B]' : 'bg-[#3B76B8]'
                        }`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="rounded-xl bg-[#FAF9F5] p-2.5 text-[11px] text-stone-500">
              <strong className="text-stone-700">Broker EMQX:</strong> Sin alarmas técnicas en{' '}
              <code>alarmas_emqx</code>.
            </div>
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
}