"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Cpu,
  Radio,
  Server,
  Signal,
  type LucideIcon,
} from "lucide-react";
import { SurfaceCard } from "./ui";
import {
  HIVE_SENSORS,
  SAMPLE_INTERVAL_MIN,
  STATE_META,
  deriveState,
  type SensorState,
} from "./sensors-data";

const IMAGE_SRC = "/sensores.png";

const STATE_STYLE: Record<
  SensorState,
  { ring: string; nodeBg: string; accent: string; accentText: string }
> = {
  operativo: {
    ring: "ring-[#2E7D4F]",
    nodeBg: "bg-[#2E7D4F]",
    accent: "#2E7D4F",
    accentText: "text-[#2E7D4F]",
  },
  atencion: {
    ring: "ring-[#E08A1E]",
    nodeBg: "bg-[#E08A1E]",
    accent: "#E08A1E",
    accentText: "text-[#B86E14]",
  },
  sin_senal: {
    ring: "ring-[#C94A4A]",
    nodeBg: "bg-[#C94A4A]",
    accent: "#C94A4A",
    accentText: "text-[#C94A4A]",
  },
};

/* Animaciones propias (sin plugins de Tailwind). */
const CSS = `
@keyframes sv-slide {
  from { opacity: 0; transform: translateX(28px); }
  to   { opacity: 1; transform: translateX(0); }
}
@keyframes sv-up {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes sv-line {
  from { transform: scaleX(0); }
  to   { transform: scaleX(1); }
}
@keyframes sv-ghost {
  from { opacity: 0; transform: translateX(40px) scale(.9); }
  to   { opacity: 1; transform: translateX(0) scale(1); }
}
@keyframes sv-breathe {
  0%   { transform: scale(1); opacity: .6; }
  100% { transform: scale(2.2); opacity: 0; }
}
@keyframes sv-blink {
  0%, 100% { opacity: 1; }
  50%      { opacity: .3; }
}
@keyframes sv-ringdraw {
  from { stroke-dashoffset: var(--c); }
  to   { stroke-dashoffset: var(--off); }
}
@keyframes sv-card-in {
  from { opacity: 0; transform: translateY(16px) scale(.97); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}
.sv-slide   { animation: sv-slide 600ms cubic-bezier(.2,.9,.25,1) both; }
.sv-up      { animation: sv-up 550ms cubic-bezier(.2,.9,.25,1) both; }
.sv-line    { animation: sv-line 900ms cubic-bezier(.3,.8,.2,1) both; transform-origin: left; }
.sv-ghost   { animation: sv-ghost 800ms cubic-bezier(.2,.9,.25,1) both; }
.sv-breathe { animation: sv-breathe 2s ease-out infinite; }
.sv-blink   { animation: sv-blink 1.2s ease-in-out infinite; }
.sv-ringdraw{ animation: sv-ringdraw 1100ms cubic-bezier(.3,.8,.2,1) 200ms both; }
.sv-card-in { animation: sv-card-in 600ms cubic-bezier(.2,.9,.25,1) both; }
@media (prefers-reduced-motion: reduce) {
  .sv-slide, .sv-up, .sv-line, .sv-ghost, .sv-breathe, .sv-blink,
  .sv-ringdraw, .sv-card-in { animation: none !important; }
}
`;

const d = (ms: number): React.CSSProperties => ({ animationDelay: `${ms}ms` });

const EXCLUDED_SENSOR_NUMBERS = new Set([3, 4]);
const EXCLUDED_TERMS = [
  "mems",
  "micrófono",
  "microfono",
  "sonido",
  "zumbido",
  "audio",
  "cámara",
  "camara",
  "esp32-cam",
  "cam",
];

function isExcludedSensor(
  sensor: (typeof HIVE_SENSORS)[number],
  index: number,
) {
  const rec = sensor as unknown as Record<string, unknown>;
  const rawId = String(rec.id ?? rec.code ?? "").toLowerCase();
  const searchable = [rec.id, rec.code, rec.name, rec.role, rec.variable]
    .filter((v): v is string => typeof v === "string")
    .join(" ")
    .toLowerCase();

  return (
    EXCLUDED_SENSOR_NUMBERS.has(index + 1) ||
    rawId === "3" ||
    rawId === "4" ||
    rawId === "sensor-3" ||
    rawId === "sensor-4" ||
    EXCLUDED_TERMS.some((term) => searchable.includes(term))
  );
}

/** Cuenta de 0 al valor cada vez que cambia el sensor. */
function useCountUp(target: number, resetKey: string) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const duration = 900;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      setValue(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, resetKey]);
  return value;
}

/** Tarjeta de resumen con el mismo diseño que las tarjetas de Colmenas. */
function SummaryTile({
  icon: Icon,
  value,
  label,
  pill,
  extra,
  pct,
  gradient,
  dot,
  title,
  delay,
  onClick,
}: {
  icon: LucideIcon;
  value: string;
  label: string;
  pill: string;
  extra?: string;
  pct: number;
  gradient: string;
  dot: string;
  title?: string;
  delay: number;
  onClick?: () => void;
}) {
  const R = 29;
  const C = 2 * Math.PI * R;
  const OFF = C * (1 - Math.max(0, Math.min(100, pct)) / 100);

  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`sv-card-in group relative w-full overflow-hidden rounded-2xl bg-gradient-to-br p-4 text-left text-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl active:scale-[0.98] ${gradient}`}
      style={d(delay)}
    >
      <div className="relative flex items-center gap-4">
        {/* Anillo de progreso con icono al centro */}
        <span className="relative flex h-[72px] w-[72px] shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 72 72"
            className="absolute inset-0 -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx="36"
              cy="36"
              r={R}
              fill="none"
              stroke="rgba(255,255,255,0.25)"
              strokeWidth="5"
            />
            <circle
              className="sv-ringdraw"
              cx="36"
              cy="36"
              r={R}
              fill="none"
              stroke="white"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={C}
              strokeDashoffset={OFF}
              style={{ "--c": C, "--off": OFF } as React.CSSProperties}
            />
          </svg>
          <span className="relative flex h-[50px] w-[50px] items-center justify-center rounded-full bg-black/15 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-6">
            <Icon className="h-6 w-6" />
          </span>
        </span>

        <div className="min-w-0">
          <strong className="block text-2xl font-extrabold leading-none tracking-tight tabular-nums">
            {value}
          </strong>
          <span className="mt-1 block truncate text-sm font-medium text-white/85">
            {label}
          </span>
          <div className="mt-2 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-[#1A261E]">
              <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
              {pill}
            </span>
            {extra && (
              <span className="text-[11px] font-bold tabular-nums text-white/90">
                {extra}
              </span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}

/** Fila de dato: etiqueta a la izquierda, valor a la derecha, separada por una línea fina. */
function Row({
  label,
  children,
  delay,
}: {
  label: string;
  children: React.ReactNode;
  delay: number;
}) {
  return (
    <div
      className="sv-up relative flex items-baseline justify-between gap-4 py-2.5"
      style={d(delay)}
    >
      <span className="text-[10px] font-bold uppercase tracking-widest text-stone-400">
        {label}
      </span>
      <span className="text-right text-xs font-semibold text-[#1A261E]">
        {children}
      </span>
      <span
        className="sv-line absolute inset-x-0 bottom-0 h-px bg-stone-200"
        style={d(delay + 80)}
        aria-hidden="true"
      />
    </div>
  );
}

// Salud promedio (%) de un grupo de sensores: el mismo dato "% OK" del detalle.
const avgHealth = (list: { health: number }[]) =>
  list.length
    ? Math.round(list.reduce((sum, s) => sum + s.health, 0) / list.length)
    : 0;

export function SensorsView() {
  const sensors = useMemo(
    () =>
      HIVE_SENSORS.filter((s, index) => !isExcludedSensor(s, index)).map(
        (s) => ({
          ...s,
          state: deriveState(s.health, s.minutesSinceReading),
        }),
      ),
    [],
  );

  const [activeId, setActiveId] = useState<string>(sensors[0]?.id ?? "");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      operativo: sensors.filter((s) => s.state === "operativo").length,
      atencion: sensors.filter((s) => s.state === "atencion").length,
      sin_senal: sensors.filter((s) => s.state === "sin_senal").length,
    }),
    [sensors],
  );

  const healthByState = useMemo(
    () => ({
      todos: avgHealth(sensors),
      operativo: avgHealth(sensors.filter((s) => s.state === "operativo")),
      atencion: avgHealth(sensors.filter((s) => s.state === "atencion")),
      sin_senal: avgHealth(sensors.filter((s) => s.state === "sin_senal")),
    }),
    [sensors],
  );

  const total = sensors.length;

  const activeIndex = Math.max(
    0,
    sensors.findIndex((s) => s.id === activeId),
  );
  const active = sensors[activeIndex] ?? sensors[0];
  const activeMeta = STATE_META[active.state];
  const st = STATE_STYLE[active.state];
  const ActiveIcon = active.icon;

  const healthCount = useCountUp(active.health, active.id);
  const missedCycles = Math.min(
    3,
    Math.floor(active.minutesSinceReading / SAMPLE_INTERVAL_MIN),
  );
  const num = String(activeIndex + 1).padStart(2, "0");

  const goPrev = () =>
    setActiveId(
      sensors[(activeIndex - 1 + sensors.length) % sensors.length].id,
    );
  const goNext = () =>
    setActiveId(sensors[(activeIndex + 1) % sensors.length].id);

  const goToState = (state: SensorState) => {
    const hit = sensors.find((s) => s.state === state);
    if (hit) setActiveId(hit.id);
  };

  return (
    <div className="space-y-4">
      <style>{CSS}</style>

      {/* Encabezado: solo título y subtítulo */}
      <div>
        <h1
          className="text-[18px] font-bold tracking-wide sm:text-[20px]"
          style={{ fontFamily: "'LemonMilk', sans-serif" }}
        >
          Monitoreo de Sensores
        </h1>
        <p className="mt-1 text-sm text-stone-500">
          Hardware de cada colmena y su estado: ¿está en condiciones de operar?
        </p>
      </div>

      {/* Tarjetas de resumen: el % es la salud promedio de los sensores de cada grupo */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <SummaryTile
          icon={Cpu}
          value={String(total)}
          label="Sensores del nodo"
          pill="ESP32 · IP65"
          extra={`${healthByState.todos} %`}
          pct={healthByState.todos}
          gradient="from-[#2A5C80] to-[#6AA6CF]"
          dot="bg-[#2F6A94]"
          title="Salud promedio de todos los sensores"
          delay={0}
          onClick={() => setActiveId(sensors[0].id)}
        />
        <SummaryTile
          icon={Signal}
          value={`${counts.operativo} / ${total}`}
          label="Operativos"
          pill={STATE_META.operativo.label}
          extra={counts.operativo ? `${healthByState.operativo} %` : "—"}
          pct={healthByState.operativo}
          gradient="from-[#1F5E39] to-[#4E9E6C]"
          dot={STATE_META.operativo.dot}
          title={`${STATE_META.operativo.verdict} · salud promedio`}
          delay={80}
          onClick={() => goToState("operativo")}
        />
        <SummaryTile
          icon={Radio}
          value={`${counts.atencion} / ${total}`}
          label="Requieren atención"
          pill={STATE_META.atencion.label}
          extra={counts.atencion ? `${healthByState.atencion} %` : "—"}
          pct={healthByState.atencion}
          gradient="from-[#B8681A] to-[#EDB05F]"
          dot={STATE_META.atencion.dot}
          title={`${STATE_META.atencion.verdict} · salud promedio`}
          delay={160}
          onClick={() => goToState("atencion")}
        />
        <SummaryTile
          icon={Server}
          value={`${counts.sin_senal} / ${total}`}
          label={`Sin lectura > ${SAMPLE_INTERVAL_MIN * 3} min`}
          pill={STATE_META.sin_senal.label}
          extra={counts.sin_senal ? `${healthByState.sin_senal} %` : "—"}
          pct={healthByState.sin_senal}
          gradient="from-[#8E3434] to-[#DD7B78]"
          dot={STATE_META.sin_senal.dot}
          title={`${STATE_META.sin_senal.verdict} · salud promedio`}
          delay={240}
          onClick={() => goToState("sin_senal")}
        />
      </div>

      <SurfaceCard
        title="Nodo de colmena · vista despiezada"
        subtitle="Haz clic en cualquier punto numerado de la imagen o usa las flechas para ver cada sensor."
        icon={Cpu}
      >
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Imagen interactiva */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto w-fit">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={IMAGE_SRC}
                alt="Vista despiezada del nodo de colmena: tapa acrílica, cuadro con panal, sensores, ESP32, HX711 y celdas de carga"
                width={1728}
                height={2304}
                className="block h-auto max-h-[68vh] w-auto max-w-full rounded-xl"
                draggable={false}
              />

              {sensors.map((s, i) => {
                const isActive = s.id === activeId;
                const isHovered = s.id === hoveredId;
                const meta = STATE_META[s.state];
                const style = STATE_STYLE[s.state];

                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveId(s.id)}
                    onMouseEnter={() => setHoveredId(s.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    aria-label={`${s.name}: ${meta.label}`}
                    aria-pressed={isActive}
                    className={`group absolute cursor-pointer rounded-xl transition-all duration-300 focus:outline-none ${
                      isActive
                        ? `z-20 scale-[1.03] bg-white/15 ring-2 ring-offset-0 ${style.ring}`
                        : isHovered
                          ? "z-10 bg-white/15 ring-2 ring-stone-500/60"
                          : "z-10 ring-1 ring-white/40 hover:bg-white/10"
                    }`}
                    style={{
                      left: `${Math.max(0, s.spot.x - 1.5)}%`,
                      top: `${Math.max(0, s.spot.y - 1.5)}%`,
                      width: `${Math.min(100 - Math.max(0, s.spot.x - 1.5), s.spot.w + 3)}%`,
                      height: `${Math.min(100 - Math.max(0, s.spot.y - 1.5), s.spot.h + 3)}%`,
                    }}
                  >
                    <span className="absolute -inset-2" aria-hidden="true" />

                    <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center">
                      {isActive && (
                        <span
                          className={`sv-breathe absolute inline-flex h-full w-full rounded-full ${meta.dot}`}
                        />
                      )}
                      <span
                        className={`relative flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[10px] font-black text-white shadow-md transition-transform duration-300 ${
                          style.nodeBg
                        } ${isActive ? "scale-110" : "opacity-95 group-hover:scale-110"}`}
                      >
                        {i + 1}
                      </span>
                    </span>

                    <span
                      className={`pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-[#1A261E] px-2.5 py-1 text-[10px] font-bold text-white shadow-lg transition-all duration-150 ${
                        isHovered && !isActive
                          ? "translate-y-0 opacity-100"
                          : "translate-y-1 opacity-0"
                      }`}
                    >
                      {s.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ficha abierta: sin caja, sin bordes, sin fondo */}
          <div className="relative lg:col-span-6">
            <div key={active.id} className="relative">
              {/* Número fantasma de fondo */}
              <span
                aria-hidden="true"
                className="sv-ghost pointer-events-none absolute -top-10 right-0 select-none text-[150px] font-black leading-none tracking-tighter text-stone-900/[0.05]"
              >
                {num}
              </span>

              {/* Encabezado */}
              <div className="sv-slide relative" style={d(0)}>
                <div className="flex items-center gap-2.5">
                  <span
                    className={`flex h-9 w-9 items-center justify-center ${st.accentText}`}
                  >
                    <ActiveIcon className="h-7 w-7" strokeWidth={1.6} />
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-stone-400">
                    Sensor {num} · {active.role}
                  </span>
                </div>

                <h3 className="mt-2 text-4xl font-black leading-none tracking-tight text-[#1A261E] sm:text-5xl">
                  {active.name}
                </h3>
                <p className={`mt-2 text-sm font-semibold ${st.accentText}`}>
                  {active.variable}
                </p>

                <p className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#1A261E]">
                  <span className="relative flex h-2.5 w-2.5">
                    <span
                      className="sv-breathe absolute inline-flex h-full w-full rounded-full"
                      style={{ background: st.accent }}
                    />
                    <span
                      className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                        active.state !== "operativo" ? "sv-blink" : ""
                      }`}
                      style={{ background: st.accent }}
                    />
                  </span>
                  {activeMeta.label}
                  <span className="font-medium text-stone-400">
                    · {activeMeta.verdict}
                  </span>
                </p>
              </div>

              {/* Salud: número grande + línea que se dibuja */}
              <div className="sv-up relative mt-7" style={d(150)}>
                <div className="flex items-end justify-between">
                  <span className="text-7xl font-black leading-none tabular-nums tracking-tighter text-[#1A261E]">
                    {healthCount}
                    <span className="text-3xl font-bold text-stone-400">%</span>
                  </span>
                  <span className="pb-1.5 text-[10px] font-bold uppercase tracking-widest text-stone-400">
                    Salud de la lectura
                  </span>
                </div>
                <div className="relative mt-3 h-[3px] w-full bg-stone-200">
                  <div
                    className="sv-line absolute inset-y-0 left-0"
                    style={{
                      width: `${active.health}%`,
                      background: st.accent,
                      ...d(300),
                    }}
                  />
                </div>
              </div>

              {/* Datos en filas */}
              <div className="relative mt-5">
                <Row label="Diagnóstico" delay={350}>
                  <span className="block max-w-[26ch] text-right font-medium leading-snug text-stone-600">
                    {active.note}
                  </span>
                </Row>
                <Row label="Rango" delay={420}>
                  {active.range}
                </Row>
                <Row label="Última lectura" delay={490}>
                  hace {active.minutesSinceReading} min
                </Row>
                <Row label="Ciclos perdidos" delay={560}>
                  <span className="inline-flex items-center gap-1.5">
                    {[0, 1, 2].map((n) => (
                      <span
                        key={n}
                        className="h-1.5 w-5 rounded-full"
                        style={{
                          background: n < missedCycles ? st.accent : "#E7E5E4",
                        }}
                      />
                    ))}
                    <span className="ml-1 tabular-nums text-stone-500">
                      {missedCycles}/3
                    </span>
                  </span>
                </Row>
                <Row label="Ubicación" delay={630}>
                  {active.location}
                </Row>
              </div>
            </div>

            {/* Controles */}
            <div className="mt-5 flex items-center justify-between">
              <span className="text-[11px] font-medium text-stone-400">
                Muestreo cada {SAMPLE_INTERVAL_MIN} min
              </span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Sensor anterior"
                  className="group inline-flex items-center gap-1.5 text-[11px] font-bold text-stone-500 transition-colors hover:text-[#1A261E]"
                >
                  <ArrowLeft className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-1" />
                  Anterior
                </button>
                <span className="text-[11px] font-bold tabular-nums text-stone-400">
                  {activeIndex + 1} / {sensors.length}
                </span>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Siguiente sensor"
                  className="group inline-flex items-center gap-1.5 text-[11px] font-bold text-stone-500 transition-colors hover:text-[#1A261E]"
                >
                  Siguiente
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </SurfaceCard>
    </div>
  );
}
