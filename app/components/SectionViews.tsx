'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  Activity,
  AlertTriangle,
  Battery,
  Bell,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Cloud,
  Cpu,
  Download,
  Droplets,
  Eye,
  FileBarChart,
  Filter,
  Hexagon,
  Image as ImageIcon,
  Info,
  MapPin,
  Plus,
  Radio,
  Search,
  Server,
  Settings2,
  ShieldAlert,
  Signal,
  SlidersHorizontal,
  Sprout,
  Thermometer,
  Trash2,
  Weight,
  WifiOff,
  X,
} from 'lucide-react';

export type SectionName =
  | 'Colmenas'
  | 'Sensores'
  | 'Alertas'
  | 'Inspecciones'
  | 'Reportes'
  | 'Configuración';

interface HiveItem {
  code: string;
  name: string;
  status: 'Conectada' | 'Requiere revisión' | 'Sin conexión';
  temp: number | null;
  hum: number | null;
  weight: number | null;
  volt: number | null;
  batteryPct: number;
  rssi: string;
  last: string;
  type: string;
  installed: string;
}

interface AlertItem {
  id: string;
  hive: string;
  sensor: 'DS18B20' | 'SHT31' | 'HX711' | 'ESP32';
  priority: 'Imprescindible' | 'Útil' | 'Técnica';
  variable: string;
  title: string;
  value: string;
  time: string;
  state: 'Confirmada' | 'Preliminar' | 'Notificada' | 'Cerrada';
  evidence: string;
}

interface InspectionRecord {
  id: string;
  hive: string;
  kind: string;
  date: string;
  responsible: string;
  status: 'Pendiente' | 'En seguimiento' | 'Finalizada';
  notes: string;
}

const HIVES: HiveItem[] = [
  {
    code: 'SM-001',
    name: 'Colmena 001',
    status: 'Conectada',
    temp: 34.5,
    hum: 65,
    weight: 41.85,
    volt: 4.06,
    batteryPct: 92,
    rssi: '-67 dBm',
    last: 'Hace 2 min',
    type: 'Langstroth · 2 alzas',
    installed: '04/11/2026',
  },
  {
    code: 'SM-002',
    name: 'Colmena 002',
    status: 'Conectada',
    temp: 35.1,
    hum: 62,
    weight: 39.4,
    volt: 4.01,
    batteryPct: 88,
    rssi: '-71 dBm',
    last: 'Hace 3 min',
    type: 'Langstroth · 2 alzas',
    installed: '04/11/2026',
  },
  {
    code: 'SM-008',
    name: 'Colmena 008',
    status: 'Requiere revisión',
    temp: 36.8,
    hum: 78,
    weight: 37.1,
    volt: 3.74,
    batteryPct: 74,
    rssi: '-79 dBm',
    last: 'Hace 15 min',
    type: 'Langstroth · 1 alza',
    installed: '12/11/2026',
  },
  {
    code: 'SM-015',
    name: 'Colmena 015',
    status: 'Sin conexión',
    temp: null,
    hum: null,
    weight: null,
    volt: null,
    batteryPct: 0,
    rssi: '--',
    last: 'Hace 2 h',
    type: 'Langstroth · 1 alza',
    installed: '18/11/2026',
  },
  {
    code: 'SM-021',
    name: 'Colmena 021',
    status: 'Conectada',
    temp: 33.9,
    hum: 66,
    weight: 43.2,
    volt: 3.42,
    batteryPct: 18,
    rssi: '-74 dBm',
    last: 'Hace 3 min',
    type: 'Langstroth · 2 alzas',
    installed: '25/11/2026',
  },
];

const ALERTS: AlertItem[] = [
  {
    id: 'AL-024',
    hive: 'SM-008',
    sensor: 'DS18B20',
    priority: 'Imprescindible',
    variable: 'Temperatura · Interior (Cría)',
    title: 'Sobre rango de cría (32–36,5 °C)',
    value: '36,8 °C',
    time: '15/12/2026 · 1:39 p. m.',
    state: 'Confirmada',
    evidence: 'Indicador clave de puesta, enjambrazón, muerte de colonia o alerta sanitaria.',
  },
  {
    id: 'AL-023',
    hive: 'SM-008',
    sensor: 'SHT31',
    priority: 'Útil',
    variable: 'Humedad · Interior (Línea base propia)',
    title: 'Desviación +14 % vs. historial de SM-008',
    value: '78 % HR',
    time: '15/12/2026 · 1:15 p. m.',
    state: 'Preliminar',
    evidence:
      'Riesgo de patógenos y pérdidas invernales. Sin umbral único: verificar propóleo/cera en sensor.',
  },
  {
    id: 'AL-022',
    hive: 'SM-021',
    sensor: 'ESP32',
    priority: 'Técnica',
    variable: 'Batería Li-ion 18650',
    title: 'Voltaje bajo (< 3,50 V)',
    value: '3,42 V',
    time: '15/12/2026 · 10:42 a. m.',
    state: 'Notificada',
    evidence: 'Revisar carga solar del nodo antes de corte por bajo voltaje.',
  },
  {
    id: 'AL-019',
    hive: 'SM-015',
    sensor: 'ESP32',
    priority: 'Técnica',
    variable: 'Enlace WiFi / MQTT',
    title: 'Sin transmitir (> 45 min)',
    value: '2 h sin señal',
    time: '15/12/2026 · 11:54 a. m.',
    state: 'Cerrada',
    evidence: 'Pérdida de comunicación (>3 ciclos); no indica falla biológica.',
  },
];

const SENSOR_CATALOG = [
  {
    name: 'DS18B20',
    role: 'Imprescindible',
    variable: 'Temperatura interior',
    location: 'Centro cámara de cría · GPIO 4',
    icon: Thermometer,
    range: '32 – 36,5 °C',
    health: 96,
  },
  {
    name: 'SHT31',
    role: 'Útil (con calefactor)',
    variable: 'Humedad interior',
    location: 'Pared lateral con malla · I2C',
    icon: Droplets,
    range: 'Línea base propia',
    health: 88,
  },
  {
    name: 'BME280',
    role: 'Contexto',
    variable: 'Clima exterior apiario',
    location: 'Protector ventilado · I2C',
    icon: Cloud,
    range: '~750 hPa · 2.500 m',
    health: 100,
  },
  {
    name: 'HX711 + 4 Celdas',
    role: 'Ampliación',
    variable: 'Peso colmena (200 kg)',
    location: 'Plataforma nivelada base',
    icon: Weight,
    range: 'Caída > 2 kg / 2 h',
    health: 92,
  },
];

/* ============================================================================
   PRIMITIVAS VISUALES COMPACTAS (ESTILO RESUMEN DEL APIARIO)
   ============================================================================ */

type PastelTone = 'peach' | 'mint' | 'rose' | 'sky';

function SectionHeader({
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

function PastelStatCard({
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

function StatusBadge({ value }: { value: string }) {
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

function ForestButton({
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

function SurfaceCard({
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

/* ============================================================================
   1. COLMENAS (CON GRÁFICO DE DONA Y BARRAS DE SALUD POR COLMENA)
   ============================================================================ */

function HivesView() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('Todas');
  const [selected, setSelected] = useState<string>('SM-001');
  const [showForm, setShowForm] = useState(false);

  const filtered = useMemo(
    () =>
      HIVES.filter(
        (h) =>
          h.code.toLowerCase().includes(query.toLowerCase()) &&
          (status === 'Todas' || h.status === status)
      ),
    [query, status]
  );

  const chosen = HIVES.find((h) => h.code === selected) || HIVES[0];

  return (
    <div className="space-y-4">
      <SectionHeader
        eyebrow="VEREDA EL PATIO · SAN CRISTÓBAL, MEDELLÍN (2.500 M)"
        title="Mis colmenas"
        subtitle="Inventario activo y telemetría individual en tiempo real."
        icon={Hexagon}
        action={
          <ForestButton onClick={() => setShowForm((v) => !v)}>
            <Plus className="h-4 w-4" /> Registrar colmena
          </ForestButton>
        }
      />

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <PastelStatCard icon={Hexagon} value="24" label="Colmenas" note="Finca Santa Marta" tone="peach" />
        <PastelStatCard icon={Signal} value="21 / 24" label="En línea" note="87,5 % estable" tone="mint" />
        <PastelStatCard icon={AlertTriangle} value="2" label="En revisión" note="SM-008 · SM-021" tone="rose" />
        <PastelStatCard icon={WifiOff} value="1" label="Sin señal" note="SM-015 (>45 min)" tone="sky" />
      </div>

      {showForm && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setShowForm(false);
          }}
          className="rounded-2xl border border-[#CFE6D8] bg-white p-4 shadow-2xs"
        >
          <div className="mb-3 flex items-center justify-between">
            <strong className="text-xs font-bold text-[#1A261E]">Nueva colmena</strong>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-stone-400 hover:bg-stone-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <input
              required
              placeholder="Código (ej. SM-024)"
              className="h-9 rounded-xl border border-stone-200 bg-[#FAF9F5] px-3 text-xs focus:border-[#1F4E2E] focus:bg-white focus:outline-none"
            />
            <select className="h-9 rounded-xl border border-stone-200 bg-[#FAF9F5] px-3 text-xs focus:border-[#1F4E2E] focus:bg-white focus:outline-none">
              <option>Langstroth · 2 alzas</option>
              <option>Langstroth · 1 alza</option>
            </select>
            <input
              type="date"
              className="h-9 rounded-xl border border-stone-200 bg-[#FAF9F5] px-3 text-xs focus:border-[#1F4E2E] focus:bg-white focus:outline-none"
            />
            <ForestButton type="submit">Guardar</ForestButton>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <SurfaceCard
          className="lg:col-span-8"
          title="Inventario del apiario"
          subtitle="Selecciona una fila para inspeccionar su perfil térmico."
          icon={Hexagon}
          rightSlot={
            <>
              <label className="relative flex h-8 items-center">
                <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-stone-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Código..."
                  className="h-8 w-32 rounded-lg border border-stone-200 bg-[#FAF9F5] pl-8 pr-2 text-xs focus:border-[#1F4E2E] focus:bg-white focus:outline-none sm:w-40"
                />
              </label>
              <label className="relative flex h-8 items-center">
                <Filter className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-stone-400" />
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="h-8 appearance-none rounded-lg border border-stone-200 bg-[#FAF9F5] pl-8 pr-6 text-xs focus:border-[#1F4E2E] focus:bg-white focus:outline-none"
                >
                  <option>Todas</option>
                  <option>Conectada</option>
                  <option>Requiere revisión</option>
                  <option>Sin conexión</option>
                </select>
              </label>
            </>
          }
        >
          <div className="-mx-4 -mb-4 overflow-x-auto">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-y border-stone-100 bg-[#FAF9F5] text-[10px] font-bold uppercase text-stone-400">
                  <th className="px-4 py-2">Colmena</th>
                  <th className="px-3 py-2">Estado</th>
                  <th className="px-3 py-2">Cría</th>
                  <th className="px-3 py-2">Humedad</th>
                  <th className="px-3 py-2">Peso</th>
                  <th className="px-3 py-2">Batería</th>
                  <th className="px-4 py-2 text-right">Ver</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filtered.map((h) => {
                  const isSelected = chosen.code === h.code;
                  return (
                    <tr
                      key={h.code}
                      onClick={() => setSelected(h.code)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#E3F1E8]/40' : 'hover:bg-[#FAF9F5]'
                      }`}
                    >
                      <td className="px-4 py-2.5">
                        <strong className="block font-bold text-[#1A261E]">{h.code}</strong>
                        <span className="text-[10px] text-stone-400">{h.last}</span>
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusBadge value={h.status} />
                      </td>
                      <td className="px-3 py-2.5 font-bold text-stone-700 tabular-nums">
                        {h.temp !== null ? `${h.temp.toFixed(1).replace('.', ',')} °C` : '--'}
                      </td>
                      <td className="px-3 py-2.5 text-stone-600 tabular-nums">
                        {h.hum !== null ? `${h.hum} %` : '--'}
                      </td>
                      <td className="px-3 py-2.5 text-stone-600 tabular-nums">
                        {h.weight !== null ? `${h.weight.toFixed(2).replace('.', ',')} kg` : '--'}
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1.5">
                          <div className="h-1.5 w-12 overflow-hidden rounded-full bg-stone-100">
                            <div
                              style={{ width: `${h.batteryPct}%` }}
                              className={`h-full rounded-full ${
                                h.batteryPct > 30 ? 'bg-[#2E7D4F]' : 'bg-[#D9822B]'
                              }`}
                            />
                          </div>
                          <span className="text-[10px] text-stone-500 tabular-nums">
                            {h.volt !== null ? `${h.volt.toFixed(2).replace('.', ',')}V` : '--'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-right">
                        <Eye className="inline h-3.5 w-3.5 text-stone-400" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </SurfaceCard>

        {/* GRÁFICO DE DONA + FICHA COMPACTA */}
        <SurfaceCard
          className="lg:col-span-4"
          title={`Estado · ${chosen.code}`}
          subtitle={chosen.type}
          icon={Activity}
        >
          <div className="flex h-full flex-col justify-between gap-3">
            <div className="flex items-center gap-4 rounded-xl bg-[#FAF9F5] p-3">
              <div
                className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-full"
                style={{
                  background:
                    'conic-gradient(#2E7D4F 0% 87.5%, #D9822B 87.5% 95.8%, #C85A53 95.8% 100%)',
                }}
              >
                <div className="flex h-12 w-12 flex-col items-center justify-center rounded-full bg-white text-center">
                  <strong className="text-sm font-extrabold leading-none text-[#1A261E]">
                    88%
                  </strong>
                  <span className="text-[9px] text-stone-400">Estable</span>
                </div>
              </div>
              <div className="flex-1 space-y-1 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-stone-500">En línea</span>
                  <strong className="text-[#1F5E38] tabular-nums">21</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Revisión</span>
                  <strong className="text-[#9A5B13] tabular-nums">2</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Sin señal</span>
                  <strong className="text-[#B43C36] tabular-nums">1</strong>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-[#FCEBD6]/60 p-2.5">
                <span className="block text-[10px] text-stone-500">Temp. Cría</span>
                <strong className="font-extrabold text-[#1A261E] tabular-nums">
                  {chosen.temp !== null ? `${chosen.temp.toFixed(1).replace('.', ',')} °C` : '--'}
                </strong>
              </div>
              <div className="rounded-xl bg-[#E6F0FA]/60 p-2.5">
                <span className="block text-[10px] text-stone-500">Humedad</span>
                <strong className="font-extrabold text-[#1A261E] tabular-nums">
                  {chosen.hum !== null ? `${chosen.hum} %` : '--'}
                </strong>
              </div>
              <div className="rounded-xl bg-[#FAF9F5] p-2.5">
                <span className="block text-[10px] text-stone-500">Señal WiFi</span>
                <strong className="font-extrabold text-[#1A261E] tabular-nums">{chosen.rssi}</strong>
              </div>
              <div className="rounded-xl bg-[#FAF9F5] p-2.5">
                <span className="block text-[10px] text-stone-500">Instalada</span>
                <strong className="font-extrabold text-[#1A261E] tabular-nums">
                  {chosen.installed}
                </strong>
              </div>
            </div>
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
}

/* ============================================================================
   2. SENSORES (GRÁFICO DE DISPONIBILIDAD Y FLUJO VISUAL COMPACTO)
   ============================================================================ */

function SensorsView() {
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

                  {/* BARRA VISUAL DE CALIDAD DE SEÑAL */}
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

/* ============================================================================
   3. ALERTAS (CON DATOS APÍCOLAS COMPROBADOS + GRÁFICO DE DESVIACIÓN)
   ============================================================================ */

function AlertsView() {
  const [filter, setFilter] = useState('Todas');
  const [resolved, setResolved] = useState<string[]>([]);

  const visible = ALERTS.filter(
    (a) => filter === 'Todas' || a.priority === filter || a.state === filter
  );

  // Comparativa visual de humedad por colmena respecto a su propia línea base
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

      {/* TABLA COMPACTA DE CRITERIOS APÍCOLAS PROBADOS */}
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

        {/* GRÁFICO COMPARATIVO: HUMEDAD ACTUAL VS LÍNEA BASE DE CADA COLMENA */}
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
                      {/* Barra línea base */}
                      <div
                        style={{ width: `${item.base}%` }}
                        className="absolute inset-y-0 left-0 rounded-full bg-stone-300/80"
                      />
                      {/* Barra lectura actual */}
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

/* ============================================================================
   4. INSPECCIONES (BITÁCORA COMPACTA + GRÁFICO DE COBERTURA)
   ============================================================================ */

function InspectionsView() {
  const [showForm, setShowForm] = useState(false);
  const [records, setRecords] = useState<InspectionRecord[]>([]);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('smarthive-inspections');
      if (stored) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setRecords(JSON.parse(stored) as InspectionRecord[]);
      }
    } catch {
      /* ignore */
    }
  }, []);

  const persistRecords = (next: InspectionRecord[]) => {
    setRecords(next);
    try {
      localStorage.setItem('smarthive-inspections', JSON.stringify(next));
    } catch {
      setSaved(false);
    }
  };

  const submitInspection = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const record: InspectionRecord = {
      id: `INS-${Date.now().toString().slice(-5)}`,
      hive: String(form.get('hive') || ''),
      kind: String(form.get('kind') || 'Revisión de cría'),
      date: String(form.get('date') || ''),
      responsible: String(form.get('responsible') || 'Apicultor'),
      status: (form.get('status') as InspectionRecord['status']) || 'Finalizada',
      notes: String(form.get('notes') || '').trim(),
    };
    persistRecords([record, ...records]);
    setSaved(true);
    event.currentTarget.reset();
    setShowForm(false);
  };

  const removeInspection = (id: string) => {
    persistRecords(records.filter((r) => r.id !== id));
  };

  return (
    <div className="space-y-4">
      <SectionHeader
        eyebrow="BITÁCORA DE CAMPO · VEREDA EL PATIO"
        title="Inspecciones"
        subtitle="Registro manual del apicultor cruzado con eventos térmicos y limpieza de sensores."
        icon={ClipboardCheck}
        action={
          <ForestButton
            onClick={() => {
              setShowForm((v) => !v);
              setSaved(false);
            }}
          >
            <Plus className="h-4 w-4" /> Nueva inspección
          </ForestButton>
        }
      />

      {showForm && (
        <form
          onSubmit={submitInspection}
          className="rounded-2xl border border-[#CFE6D8] bg-white p-4 shadow-2xs"
        >
          <div className="mb-3 flex items-center justify-between">
            <strong className="text-xs font-bold text-[#1A261E]">Registrar visita</strong>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-stone-400 hover:bg-stone-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            <select
              name="hive"
              required
              defaultValue=""
              className="h-9 rounded-xl border border-stone-200 bg-[#FAF9F5] px-3 text-xs focus:border-[#1F4E2E] focus:bg-white focus:outline-none"
            >
              <option value="" disabled>
                Colmena
              </option>
              {HIVES.map((h) => (
                <option key={h.code} value={h.code}>
                  {h.code}
                </option>
              ))}
            </select>
            <select
              name="kind"
              className="h-9 rounded-xl border border-stone-200 bg-[#FAF9F5] px-3 text-xs focus:border-[#1F4E2E] focus:bg-white focus:outline-none"
            >
              <option>Revisión de cría / puesta</option>
              <option>Limpieza propóleo en SHT31</option>
              <option>Control sanitario</option>
              <option>Cosecha / reservas</option>
            </select>
            <input
              name="date"
              type="date"
              required
              defaultValue={new Date().toISOString().slice(0, 10)}
              className="h-9 rounded-xl border border-stone-200 bg-[#FAF9F5] px-3 text-xs focus:border-[#1F4E2E] focus:bg-white focus:outline-none"
            />
            <input
              name="responsible"
              required
              placeholder="Responsable"
              className="h-9 rounded-xl border border-stone-200 bg-[#FAF9F5] px-3 text-xs focus:border-[#1F4E2E] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="mt-3 flex flex-col gap-3 sm:flex-row">
            <input
              name="notes"
              required
              placeholder="Hallazgos en postura, reservas o presencia de propóleo/cera en sensores..."
              className="h-9 flex-1 rounded-xl border border-stone-200 bg-[#FAF9F5] px-3 text-xs focus:border-[#1F4E2E] focus:bg-white focus:outline-none"
            />
            <ForestButton type="submit">
              <Check className="h-3.5 w-3.5" /> Guardar
            </ForestButton>
          </div>
        </form>
      )}

      {saved && (
        <div className="flex items-center gap-2 rounded-xl bg-[#E3F1E8] px-3.5 py-2 text-xs font-semibold text-[#1F5E38]">
          <CheckCircle2 className="h-4 w-4" /> Inspección guardada en este dispositivo.
        </div>
      )}

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <PastelStatCard icon={ClipboardCheck} value={String(records.length)} label="Visitas" note="Bitácora local" tone="mint" />
        <PastelStatCard icon={CalendarDays} value={records[0]?.date || '15/12/2026'} label="Última visita" note="Finca Santa Marta" tone="peach" />
        <PastelStatCard icon={AlertTriangle} value={String(records.filter((r) => r.status !== 'Finalizada').length)} label="Pendientes" note="Seguimiento" tone="rose" />
        <PastelStatCard icon={Sprout} value="24" label="Colmenas" note="Ciclo quincenal" tone="sky" />
      </div>

      <SurfaceCard
        title="Historial de inspecciones"
        subtitle="Registros recientes en campo."
        icon={ClipboardCheck}
      >
        {records.length > 0 ? (
          <div className="space-y-2">
            {records.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-3 rounded-xl bg-[#FAF9F5] px-3.5 py-2.5 text-xs"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <strong className="font-bold text-[#1A261E]">
                      {r.hive} · {r.kind}
                    </strong>
                    <StatusBadge value={r.status} />
                  </div>
                  <p className="truncate text-[11px] text-stone-600">{r.notes}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-[11px] text-stone-400">{r.date}</span>
                  <button
                    type="button"
                    onClick={() => removeInspection(r.id)}
                    className="rounded p-1 text-stone-400 hover:text-[#C85A53]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-stone-200 bg-[#FAF9F5]/70 py-8 text-center">
            <ClipboardCheck className="mb-1.5 h-6 w-6 text-stone-400" />
            <strong className="text-xs font-bold text-[#1A261E]">Sin visitas registradas aún</strong>
            <span className="text-[11px] text-stone-500">
              Usa &ldquo;Nueva inspección&rdquo; para documentar hallazgos en campo.
            </span>
          </div>
        )}
      </SurfaceCard>
    </div>
  );
}

/* ============================================================================
   5. REPORTES (MÁS VISUAL: GRÁFICO DE ÁREA SVG + BARRAS DE PESO + EXPORTACIÓN)
   ============================================================================ */

function ReportsView() {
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
        {/* GRÁFICO DE CURVA CON BANDA DE RANGO NORMAL DE CRÍA */}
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
              {/* Banda normal 32 - 36.5 °C */}
              <rect x="28" y="25" width="380" height="75" rx="6" fill="#E3F1E8" opacity="0.55" />
              <text x="34" y="37" fontSize="9" fill="#2E7D4F" fontWeight="600">
                Banda normal cría (32 – 36,5 °C)
              </text>

              {/* Eje Y */}
              <text x="0" y="28" fontSize="9" fill="#A8A29E">38°</text>
              <text x="0" y="65" fontSize="9" fill="#A8A29E">35°</text>
              <text x="0" y="102" fontSize="9" fill="#A8A29E">32°</text>

              {/* Línea Humedad */}
              <polyline
                fill="none"
                stroke="#3B76B8"
                strokeWidth="2.2"
                points="35,58 96,52 157,45 218,60 279,64 340,50 400,56"
              />
              {/* Línea Temperatura */}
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

              {/* Etiquetas X */}
              {days.map((d, i) => (
                <text key={d} x={30 + i * 60} y="136" fontSize="9.5" fill="#78716C">
                  {d}
                </text>
              ))}
            </svg>
          </div>
        </SurfaceCard>

        {/* GRÁFICO DE BARRAS DE GANANCIA DE PESO */}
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

/* ============================================================================
   6. CONFIGURACIÓN (CON UBICACIÓN REALISTA Y MAPA VISUAL DEL APIARIO)
   ============================================================================ */

function SettingsView() {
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
        {/* IDENTIDAD + FORMULARIO COMPACTO */}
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

        {/* MAPA VISUAL DE UBICACIÓN REALISTA + ESTADO DE SERVICIOS */}
        <div className="space-y-4 lg:col-span-5">
          <SurfaceCard
            title="Ubicación geográfica"
            subtitle="San Cristóbal · Occidente de Medellín"
            icon={MapPin}
          >
            <div className="relative h-36 w-full overflow-hidden rounded-xl border border-[#CFE6D8] bg-[#E3F1E8]">
              {/* Ilustración topográfica vectorial limpia */}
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

/* ============================================================================
   EXPORTACIÓN PRINCIPAL
   ============================================================================ */

export default function SectionViews({ section }: { section: SectionName }) {
  return (
    <div className="w-full space-y-4">
      {section === 'Colmenas' && <HivesView />}
      {section === 'Sensores' && <SensorsView />}
      {section === 'Alertas' && <AlertsView />}
      {section === 'Inspecciones' && <InspectionsView />}
      {section === 'Reportes' && <ReportsView />}
      {section === 'Configuración' && <SettingsView />}
    </div>
  );
}