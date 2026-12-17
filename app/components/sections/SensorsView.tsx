'use client';

import React from 'react';
import { Cpu, Droplets, Radio, Server, Signal, Thermometer } from 'lucide-react';
import { SENSOR_CATALOG } from './types';
import { PastelStatCard, SectionHeader, StatusBadge, SurfaceCard } from './ui';

export function SensorsView() {
  return (
    <div className="space-y-4">
      <SectionHeader
        eyebrow="TELEMETRÍA IOT · FINCA SANTA MARTA"
        title="Sensores"
        subtitle="Hardware de monitoreo interno, externo y pesaje por colmena."
        icon={Cpu}
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <PastelStatCard icon={Cpu} value="24" label="Nodos ESP32" note="Caja estanca IP65" tone="peach" />
        <PastelStatCard icon={Signal} value="96 / día" label="Muestras" note="Cada 15 minutos" tone="mint" />
        <PastelStatCard icon={Thermometer} value="DS18B20" label="Cría (32–36,5°C)" note="Sensor imprescindible" tone="rose" />
        <PastelStatCard icon={Droplets} value="SHT31" label="Humedad interna" note="Con calefactor anti-rocío" tone="sky" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SurfaceCard
          className="lg:col-span-8"
          title="Catálogo técnico por nodo"
          subtitle="Disponibilidad de lectura y ubicación física."
          icon={Cpu}
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {SENSOR_CATALOG.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.name}
                  className="flex flex-col justify-between rounded-xl border border-stone-100 bg-[#FAF9F5]/80 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FCEBD6] text-[#B86E14]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <strong className="block text-xs font-bold text-[#1A261E]">{s.name}</strong>
                        <span className="text-[11px] font-semibold text-[#2E7D4F]">{s.variable}</span>
                      </div>
                    </div>
                    <StatusBadge value={s.role} />
                  </div>

                  <p className="mt-2 text-[11px] text-stone-500">{s.location}</p>

                  <div className="mt-2.5 space-y-1">
                    <div className="flex justify-between text-[10px] text-stone-500">
                      <span>{s.range}</span>
                      <strong className="text-stone-700 tabular-nums">{s.health}% OK</strong>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200/70">
                      <div
                        style={{ width: `${s.health}%` }}
                        className="h-full rounded-full bg-[#2E7D4F]"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </SurfaceCard>

        <SurfaceCard
          className="lg:col-span-4"
          title="Flujo de datos"
          subtitle="Arquitectura desacoplada MQTT."
          icon={Radio}
        >
          <div className="flex h-full flex-col justify-between gap-2 text-xs">
            {[
              { step: '1', name: 'Sensores', sub: 'JSON tolerante a null', icon: Cpu },
              { step: '2', name: 'ESP32', sub: 'DeepSleep 15 min · WiFi', icon: Radio },
              { step: '3', name: 'EMQX Broker', sub: 'santamarta/colmenas/+', icon: Signal },
              { step: '4', name: 'PostgreSQL + Web', sub: 'Historial y alertas', icon: Server },
            ].map((item) => {
              const StepIcon = item.icon;
              return (
                <div
                  key={item.step}
                  className="flex items-center justify-between rounded-xl bg-[#FAF9F5] px-3 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-[#1F4E2E] text-[11px] font-bold text-white">
                      {item.step}
                    </span>
                    <div>
                      <strong className="block font-bold text-[#1A261E]">{item.name}</strong>
                      <span className="text-[11px] text-stone-500">{item.sub}</span>
                    </div>
                  </div>
                  <StepIcon className="h-4 w-4 text-stone-400" />
                </div>
              );
            })}
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
}