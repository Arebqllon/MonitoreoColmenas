'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  Hexagon,
  Image as ImageIcon,
  MapPin,
  Plus,
  Radio,
  Server,
  Settings2,
} from 'lucide-react';
import { ForestButton, SectionHeader, SurfaceCard } from './ui';

export function SettingsView() {
  const [name, setName] = useState('Finca Santa Marta');
  const [location, setLocation] = useState(
    'Vereda El Patio · Corregimiento San Cristóbal, Medellín, Antioquia'
  );
  const [coords, setCoords] = useState('6.2845° N, 75.6412° O · 2.500 m s. n. m.');
  const [saved, setSaved] = useState(false);
  const [logo, setLogo] = useState('');

  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLogo(localStorage.getItem('smarthive-apiary-logo') || '');
    } catch {
      /* ignore */
    }
  }, []);

  const handleLogo = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/') || file.size > 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      const data = String(reader.result || '');
      setLogo(data);
      try {
        localStorage.setItem('smarthive-apiary-logo', data);
        window.dispatchEvent(new Event('smarthive-logo-updated'));
      } catch {
        /* ignore */
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        eyebrow="ADMINISTRACIÓN · FINCA SANTA MARTA"
        title="Configuración"
        subtitle="Ubicación geográfica del apiario, umbrales apícolas y estado de servicios."
        icon={Settings2}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SurfaceCard
          className="lg:col-span-7"
          title="Datos del apiario"
          subtitle="Configuración general y emblema."
          icon={Settings2}
        >
          <div className="mb-3.5 flex items-center gap-3.5 rounded-xl bg-[#FAF9F5] p-3">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-stone-200 bg-white">
              {logo ? (
                <Image src={logo} alt="Logo" width={56} height={56} unoptimized />
              ) : (
                <Hexagon className="h-6 w-6 text-[#1F4E2E]" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <strong className="block text-xs font-bold text-[#1A261E]">{name}</strong>
              <span className="block truncate text-[11px] text-stone-500">{location}</span>
              <label className="mt-1.5 inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 text-[11px] font-semibold text-stone-700 hover:border-[#1F4E2E]">
                <Plus className="h-3 w-3" /> Cambiar logo
                <input type="file" accept="image/*" onChange={handleLogo} className="hidden" />
              </label>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSaved(true);
            }}
            className="space-y-3 text-xs"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="space-y-1 font-semibold text-stone-700">
                <span>Nombre del apiario</span>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-9 w-full rounded-xl border border-stone-200 bg-[#FAF9F5] px-3 font-normal focus:border-[#1F4E2E] focus:bg-white focus:outline-none"
                />
              </label>
              <label className="space-y-1 font-semibold text-stone-700">
                <span>Coordenadas y altitud</span>
                <input
                  value={coords}
                  onChange={(e) => setCoords(e.target.value)}
                  className="h-9 w-full rounded-xl border border-stone-200 bg-[#FAF9F5] px-3 font-normal tabular-nums focus:border-[#1F4E2E] focus:bg-white focus:outline-none"
                />
              </label>
              <label className="space-y-1 font-semibold text-stone-700 sm:col-span-2">
                <span>Ubicación rural</span>
                <input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="h-9 w-full rounded-xl border border-stone-200 bg-[#FAF9F5] px-3 font-normal focus:border-[#1F4E2E] focus:bg-white focus:outline-none"
                />
              </label>
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] font-semibold text-[#1F5E38]">
                {saved ? '✓ Cambios guardados' : 'Presión base: ~750 hPa'}
              </span>
              <ForestButton type="submit">Guardar</ForestButton>
            </div>
          </form>
        </SurfaceCard>

        <div className="space-y-4 lg:col-span-5">
          <SurfaceCard
            title="Ubicación geográfica"
            subtitle="San Cristóbal · Occidente de Medellín"
            icon={MapPin}
          >
            <div className="relative h-36 w-full overflow-hidden rounded-xl border border-[#CFE6D8] bg-[#E3F1E8]">
              <svg viewBox="0 0 320 140" className="h-full w-full">
                <path d="M0,40 Q90,20 180,55 T320,35 L320,140 L0,140 Z" fill="#CFE6D8" />
                <path d="M0,85 Q120,65 210,95 T320,80 L320,140 L0,140 Z" fill="#B7DEC6" />
                <path
                  d="M20,115 Q130,90 290,30"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                  strokeDasharray="4 3"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1F4E2E] text-white shadow-md ring-4 ring-white/80">
                  <MapPin className="h-4 w-4" />
                </span>
                <span className="mt-1.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold text-[#1A261E] shadow-2xs">
                  Vereda El Patio · 2.500 m
                </span>
              </div>
            </div>
          </SurfaceCard>

          <SurfaceCard title="Servicios conectados" icon={Server}>
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="rounded-xl bg-[#FAF9F5] p-2.5">
                <Radio className="mx-auto mb-1 h-4 w-4 text-[#1F4E2E]" />
                <strong className="block text-[11px] font-bold text-[#1A261E]">EMQX</strong>
                <span className="text-[10px] text-amber-700">Pendiente</span>
              </div>
              <div className="rounded-xl bg-[#FAF9F5] p-2.5">
                <Server className="mx-auto mb-1 h-4 w-4 text-[#1F4E2E]" />
                <strong className="block text-[11px] font-bold text-[#1A261E]">PostgreSQL</strong>
                <span className="text-[10px] text-amber-700">Pendiente</span>
              </div>
              <div className="rounded-xl bg-[#FAF9F5] p-2.5">
                <ImageIcon className="mx-auto mb-1 h-4 w-4 text-[#1F4E2E]" />
                <strong className="block text-[11px] font-bold text-[#1A261E]">Imagen</strong>
                <span className="text-[10px] text-amber-700">Listo</span>
              </div>
            </div>
          </SurfaceCard>
        </div>
      </div>
    </div>
  );
}