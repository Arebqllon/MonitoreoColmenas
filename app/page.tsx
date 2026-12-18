"use client";

import { useMemo, useState } from "react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import Image from "next/image";
import { Style_Script } from "next/font/google";
import {
  ArrowRight,
  BatteryCharging,
  Bell,
  Boxes,
  Bug,
  CalendarDays,
  ChartColumnIncreasing,
  Check,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  ClipboardCheck,
  CloudSun,
  Cpu,
  Droplet,
  Flower2,
  Hexagon,
  Home,
  Leaf,
  MapPin,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Signal,
  Sprout,
  Thermometer,
} from "lucide-react";
import { EnvironmentalChart } from "@/components/EnvironmentalChart";
import { RecentAlertsCard } from "@/components/RecentAlertsCard";
import SectionViews from "./components/SectionViews";
import type {
  EnvironmentalPoint,
  RecentAlert,
  TimeRange,
} from "@/types/telemetry";

const styleScript = Style_Script({
  subsets: ["latin"],
  weight: "400",
});

const DATA_BY_RANGE: Record<TimeRange, EnvironmentalPoint[]> = {
  "24h": [
    { timestamp: "00:00", temperatura: 33.1, humedad: 64 },
    { timestamp: "02:00", temperatura: 32.9, humedad: 62 },
    { timestamp: "04:00", temperatura: 32.7, humedad: 62 },
    { timestamp: "06:00", temperatura: 33.2, humedad: 65 },
    { timestamp: "08:00", temperatura: 33.9, humedad: 68 },
    { timestamp: "10:00", temperatura: 34.6, humedad: 71 },
    { timestamp: "12:00", temperatura: 35.2, humedad: 74 },
    { timestamp: "14:00", temperatura: 34.9, humedad: 73 },
    { timestamp: "16:00", temperatura: 34.1, humedad: 71 },
    { timestamp: "18:00", temperatura: 33.3, humedad: 67 },
    { timestamp: "20:00", temperatura: 32.8, humedad: 66 },
    { timestamp: "22:00", temperatura: 32.4, humedad: 67 },
    { timestamp: "24:00", temperatura: 32.5, humedad: 68 },
  ],
  "7d": [
    { timestamp: "Lun", temperatura: 34.2, humedad: 66 },
    { timestamp: "Mar", temperatura: 34.5, humedad: 68 },
    { timestamp: "Mié", temperatura: 33.9, humedad: 71 },
    { timestamp: "Jue", temperatura: 34.8, humedad: 65 },
    { timestamp: "Vie", temperatura: 35.1, humedad: 63 },
    { timestamp: "Sáb", temperatura: 34.4, humedad: 69 },
    { timestamp: "Dom", temperatura: 34.0, humedad: 67 },
  ],
  "30d": [
    { timestamp: "Sem 1", temperatura: 34.1, humedad: 67 },
    { timestamp: "Sem 2", temperatura: 34.6, humedad: 65 },
    { timestamp: "Sem 3", temperatura: 33.8, humedad: 72 },
    { timestamp: "Sem 4", temperatura: 34.4, humedad: 68 },
  ],
};

const SAMPLE_ALERTS: RecentAlert[] = [
  {
    id: "al-1",
    colmenaCodigo: "SM-008",
    tipo: "temperatura_alta",
    titulo: "Temperatura elevada",
    detalleLectura: "36.8 °C",
    accionSugerida: "Revisar colmena",
    haceCuanto: "Hace 15 min",
    severidad: "critica",
  },
  {
    id: "al-2",
    colmenaCodigo: "SM-015",
    tipo: "sin_comunicacion",
    titulo: "Sensor sin comunicación",
    detalleLectura: "Último reporte: 2 h",
    accionSugerida: "Verificar conectividad",
    haceCuanto: "Hace 2 h",
    severidad: "advertencia",
  },
  {
    id: "al-3",
    colmenaCodigo: "SM-021",
    tipo: "bateria_baja",
    titulo: "Batería baja",
    detalleLectura: "18 %",
    accionSugerida: "Revisar alimentación",
    haceCuanto: "Hace 3 h",
    severidad: "advertencia",
  },
];

const HIVES = [
  {
    code: "SM-001",
    status: "Conectada",
    temperature: "34.5 °C",
    humidity: "65 %",
  },
  {
    code: "SM-002",
    status: "Conectada",
    temperature: "35.1 °C",
    humidity: "62 %",
  },
  {
    code: "SM-008",
    status: "Revisar",
    temperature: "36.8 °C",
    humidity: "78 %",
  },
  { code: "SM-015", status: "Sin conexión", temperature: "—", humidity: "—" },
  {
    code: "SM-021",
    status: "Conectada",
    temperature: "33.9 °C",
    humidity: "66 %",
  },
] as const;

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  badge?: string;
};

const SIDE_NAV: NavItem[] = [
  { label: "Resumen", href: "#resumen", icon: Home },
  { label: "Colmenas", href: "#colmenas", icon: Boxes },
  { label: "Sensores", href: "#sensores", icon: Signal },
  { label: "Alertas", href: "#alertas", icon: Bell, badge: "3" },
  { label: "Inspecciones", href: "#inspecciones", icon: ClipboardCheck },
  { label: "Reportes", href: "#reportes", icon: ChartColumnIncreasing },
  { label: "Configuración", href: "#configuracion", icon: Settings },
];

const MOBILE_NAV: NavItem[] = [
  { label: "Inicio", href: "#resumen", icon: Home },
  { label: "Colmenas", href: "#colmenas", icon: Boxes },
  { label: "Reportes", href: "#reportes", icon: ChartColumnIncreasing },
  { label: "Alertas", href: "#alertas", icon: Bell, badge: "3" },
  { label: "Más", href: "#mas", icon: Menu },
];

function MetricCard({
  icon: Icon,
  value,
  label,
  tone,
  footnote,
}: {
  icon: LucideIcon;
  value: string;
  label: string;
  tone: "honey" | "green" | "coral" | "blue";
  footnote: string;
}) {
  return (
    <article className={`metric-card metric-${tone}`}>
      <span className="metric-icon">
        <Icon size={27} strokeWidth={2.15} />
      </span>
      <div className="metric-copy">
        <strong className="metric-value">{value}</strong>
        <span className="metric-label">{label}</span>
        <small>{footnote}</small>
      </div>
    </article>
  );
}

function PanelHeading({
  icon: Icon,
  title,
  action,
}: {
  icon: LucideIcon;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="panel-heading">
      <div className="panel-heading-title">
        <span className="panel-heading-icon">
          <Icon size={19} />
        </span>
        <h2>{title}</h2>
      </div>
      {action}
    </div>
  );
}

function StatusLegend({
  color,
  label,
  value,
}: {
  color: string;
  label: string;
  value: string;
}) {
  return (
    <div className="status-legend-row">
      <span className={`status-dot ${color}`} />
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function SensorStatus({
  icon: Icon,
  name,
  description,
  state,
}: {
  icon: LucideIcon;
  name: string;
  description: string;
  state: "Base técnica" | "Fase posterior";
}) {
  return (
    <div className="sensor-item">
      <span className="sensor-item-icon">
        <Icon size={19} />
      </span>
      <div className="sensor-item-copy">
        <strong>{name}</strong>
        <span>{description}</span>
        <small>{state}</small>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [range, setRange] = useState<TimeRange>("24h");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeNav, setActiveNav] = useState("Resumen");
  const [showMore, setShowMore] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const filteredHives = useMemo(
    () =>
      HIVES.filter((hive) =>
        hive.code.toLowerCase().includes(searchTerm.trim().toLowerCase()),
      ),
    [searchTerm],
  );

  const handleNavigation = (label: string) => {
    if (label === "Más") {
      setShowMore((current) => !current);
      return;
    }
    setActiveNav(label === "Inicio" ? "Resumen" : label);
    setShowMore(false);
  };

  return (
    <div className="smarthive-app">
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col gap-3 overflow-hidden border-r border-[#d6e7d6] bg-[#e9f2e9] p-3 text-[#1A261E] transition-[width] duration-300 ease-in-out max-[720px]:hidden ${
          collapsed ? "w-[76px]" : "w-[260px]"
        }`}
      >
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          aria-label={collapsed ? "Abrir menú lateral" : "Cerrar menú lateral"}
          aria-expanded={!collapsed}
          title={collapsed ? "Abrir menú" : "Cerrar menú"}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#cde0cd] bg-white/80 text-[#1F4E2E] transition hover:bg-[#d6e7d6] ${
            collapsed ? "self-center" : "self-end"
          }`}
        >
          {collapsed ? (
            <PanelLeftOpen size={20} />
          ) : (
            <PanelLeftClose size={20} />
          )}
        </button>

        <a
          href="#resumen"
          aria-label="SmartHive, ir al resumen"
          className="flex flex-col items-center text-center no-underline"
        >
          <span
            className={`flex items-center justify-center transition-all duration-300 ${
              collapsed ? "h-12 w-12" : "h-36 w-36"
            }`}
          >
            <Image
              src="/logo-smarthive.png"
              alt="Logo SmartHive"
              width={160}
              height={160}
              priority
              className="h-full w-full object-contain"
            />
          </span>
          {!collapsed && (
            <span className="-mt-9 inline-flex flex-col text-[28px] font-extrabold leading-none">
              <span
                className={`${styleScript.className} text-[36px] font-normal text-[#D9822B]`}
              >
                Honey
              </span>
              <span className="text-[#1F4E2E]">Sight</span>
            </span>
          )}
        </a>

        <nav
          className="mt-2 flex flex-col gap-1"
          aria-label="Navegación principal"
        >
          {SIDE_NAV.map(({ label, href, icon: Icon, badge }) => {
            const active = activeNav === label;
            return (
              <a
                key={label}
                href={href}
                title={collapsed ? label : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  handleNavigation(label);
                }}
                className={`relative flex h-11 items-center gap-3 whitespace-nowrap rounded-xl text-sm font-semibold no-underline transition-colors ${
                  collapsed ? "justify-center px-0" : "px-3"
                } ${
                  active
                    ? "bg-[#d6e7d6] text-[#1F4E2E]"
                    : "text-[#1F4E2E] hover:bg-[#d6e7d6] hover:text-[#1F4E2E]"
                }`}
              >
                <Icon
                  size={20}
                  strokeWidth={2.1}
                  className="shrink-0 text-[#1F4E2E]"
                />
                {!collapsed && <span>{label}</span>}
                {badge &&
                  (collapsed ? (
                    <b className="absolute right-2 top-1.5 h-2 w-2 rounded-full bg-[#C85A53]" />
                  ) : (
                    <b className="ml-auto rounded-full bg-[#C85A53] px-2 py-0.5 text-[10px] font-bold text-white">
                      {badge}
                    </b>
                  ))}
              </a>
            );
          })}
        </nav>
      </aside>

      <div
        className={`main-column transition-[margin] duration-300 ease-in-out max-[720px]:!ml-0 ${collapsed ? "!ml-[76px]" : "!ml-[260px]"}`}
      >
        <header className="mobile-header">
          <a className="mobile-brand" href="#resumen">
            <span className="mobile-brand-mark">
              <Image
                className="brand-custom-logo mobile-custom-logo"
                src="/logo-smarthive.png"
                alt="Logo SmartHive"
                width={42}
                height={42}
                priority
              />
            </span>
            <span>
              <strong>
                <span className={`${styleScript.className} font-normal`}>
                  Honey
                </span>
                <span>Sight</span>
              </strong>
              <small>Finca Santa Marta · Apiario</small>
            </span>
          </a>
          <span className="mobile-profile">
            <UserIconFallback />
          </span>
        </header>

        <header className="topbar">
          <div className="topbar-location">
            <span className="topbar-location-icon">
              <MapPin size={21} fill="currentColor" />
            </span>
            <div>
              <strong>Finca Santa Marta</strong>
              <span>San Cristóbal, Medellín · 2.500 m s. n. m.</span>
            </div>
          </div>
          <div className="topbar-right">
            <div className="topbar-info-block">
              <span className="topbar-info-icon warm">
                <CloudSun size={24} />
              </span>
              <div>
                <strong>2.500 m s. n. m.</strong>
                <span>Altitud de referencia</span>
              </div>
            </div>
            <div className="topbar-info-block connection-block">
              <span className="connection-indicator" />
              <div>
                <strong>Modo demostración</strong>
                <span>Telemetría pendiente de conectar</span>
              </div>
            </div>
            <div className="topbar-profile">
              <span className="profile-avatar">
                <UserIconFallback />
              </span>
              <div>
                <strong>Administración</strong>
                <span>Cuenta por configurar</span>
              </div>
              <ChevronDown size={16} />
            </div>
          </div>
        </header>

        <main id="resumen" className="dashboard-content">
          {activeNav === "Resumen" ? (
            <>
              <div className="welcome-row">
                <div className="welcome-copy">
                  <span className="welcome-leaf">
                    <Leaf size={27} fill="currentColor" />
                  </span>
                  <div>
                    <div className="eyebrow">
                      PANEL DE CONTROL · FINCA SANTA MARTA
                    </div>
                    <h1>Resumen del apiario</h1>
                    <p>
                      Aquí tienes una vista general del monitoreo de tus
                      colmenas.
                    </p>
                  </div>
                </div>
                <div className="period-select">
                  <CalendarDays size={16} />
                  <span>
                    Últimas{" "}
                    {range === "24h"
                      ? "24 horas"
                      : range === "7d"
                        ? "7 días"
                        : "30 días"}
                  </span>
                  <ChevronDown size={15} />
                </div>
              </div>

              <div className="demo-notice" role="note">
                <span className="demo-notice-dot" />
                <strong>Vista de demostración</strong>
                <span>
                  Los valores visibles son ilustrativos y todavía no proceden de
                  los sensores.
                </span>
              </div>

              <section
                className="metric-grid"
                aria-label="Indicadores principales"
              >
                <MetricCard
                  icon={Boxes}
                  value="24"
                  label="Colmenas registradas"
                  footnote="Total ilustrativo"
                  tone="honey"
                />
                <MetricCard
                  icon={Signal}
                  value="21 / 24"
                  label="Dispositivos conectados"
                  footnote="3 sin conexión · ejemplo"
                  tone="green"
                />
                <MetricCard
                  icon={Thermometer}
                  value="34.5 °C"
                  label="Temp. promedio interna"
                  footnote="Lectura de muestra"
                  tone="coral"
                />
                <MetricCard
                  icon={Droplet}
                  value="64 %"
                  label="Humedad promedio"
                  footnote="Lectura de muestra"
                  tone="blue"
                />
              </section>

              <section
                className="main-dashboard-grid"
                aria-label="Comportamiento y estado del apiario"
              >
                <div className="panel chart-panel">
                  <EnvironmentalChart
                    data={DATA_BY_RANGE[range]}
                    selectedRange={range}
                    onRangeChange={setRange}
                  />
                  <p className="panel-footnote">
                    Datos ambientales de ejemplo · No representan mediciones en
                    tiempo real.
                  </p>
                </div>

                <article className="panel hive-health-panel">
                  <PanelHeading
                    icon={ShieldCheck}
                    title="Estado del apiario"
                    action={
                      <span className="health-state">
                        <span /> Datos de ejemplo
                      </span>
                    }
                  />
                  <div className="health-content">
                    <div
                      className="donut-chart"
                      role="img"
                      aria-label="Resumen ilustrativo: 18 colmenas sin incidencias, 3 requieren revisión y 3 sin conexión"
                    >
                      <div className="donut-center">
                        <strong>75%</strong>
                        <span>Sin incidencias*</span>
                      </div>
                    </div>
                    <div className="status-legend">
                      <StatusLegend
                        color="green"
                        label="Sin incidencias"
                        value="18"
                      />
                      <StatusLegend
                        color="yellow"
                        label="Requieren revisión"
                        value="3"
                      />
                      <StatusLegend
                        color="red"
                        label="Sin conexión"
                        value="3"
                      />
                    </div>
                  </div>
                  <p className="panel-footnote">
                    *Porcentaje calculado sobre las cantidades ilustrativas (18
                    de 24).
                  </p>
                </article>
              </section>

              <section
                className="operations-grid"
                aria-label="Resumen operativo del apiario"
              >
                <article id="colmenas" className="panel hives-panel">
                  <PanelHeading
                    icon={Boxes}
                    title="Mis colmenas"
                    action={
                      <a className="text-link" href="#sensores">
                        Ver todas <ArrowRight size={14} />
                      </a>
                    }
                  />
                  <label className="hive-search">
                    <Search size={16} />
                    <input
                      type="search"
                      value={searchTerm}
                      onChange={(event) => setSearchTerm(event.target.value)}
                      placeholder="Buscar por código..."
                      aria-label="Buscar colmena por código"
                    />
                  </label>
                  <div className="hive-table-wrap">
                    <table className="hive-table">
                      <thead>
                        <tr>
                          <th>Colmena</th>
                          <th>Estado</th>
                          <th>Temp.</th>
                          <th>Humedad</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredHives.map((hive) => (
                          <tr key={hive.code}>
                            <td>
                              <span className="hive-code">
                                <span className="hive-mini-icon">
                                  <Hexagon size={16} />
                                </span>
                                {hive.code}
                              </span>
                            </td>
                            <td>
                              <span
                                className={`hive-status ${hive.status === "Conectada" ? "online" : hive.status === "Revisar" ? "review" : "offline"}`}
                              >
                                <i />
                                {hive.status}
                              </span>
                            </td>
                            <td>{hive.temperature}</td>
                            <td>{hive.humidity}</td>
                          </tr>
                        ))}
                        {filteredHives.length === 0 && (
                          <tr>
                            <td colSpan={4} className="table-empty">
                              No se encontraron colmenas.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                  <div className="panel-inline-note">
                    Listado ilustrativo · Ficha de detalle pendiente de
                    conexión.
                  </div>
                </article>

                <article className="panel location-panel">
                  <PanelHeading icon={MapPin} title="Ubicación del apiario" />
                  <div className="map-placeholder">
                    <div className="map-lines map-lines-one" />
                    <div className="map-lines map-lines-two" />
                    <div className="map-forest-shape shape-one" />
                    <div className="map-forest-shape shape-two" />
                    <div className="map-location-card">
                      <span>
                        <MapPin size={17} fill="currentColor" />
                      </span>
                      <div>
                        <strong>Finca Santa Marta</strong>
                        <small>San Cristóbal, Medellín</small>
                      </div>
                    </div>
                    <span className="map-reference">
                      Zona de referencia · Sin coordenadas verificadas
                    </span>
                  </div>
                </article>

                <div id="alertas" className="alerts-column">
                  <div className="panel alerts-panel">
                    <RecentAlertsCard
                      alerts={SAMPLE_ALERTS}
                      viewAllHref="#alertas"
                    />
                    <p className="panel-footnote">
                      Alertas de colmena de demostración. Las alarmas técnicas
                      de EMQX se mostrarán por separado.
                    </p>
                  </div>
                </div>
              </section>

              <section
                className="detail-grid"
                aria-label="Inspecciones y reportes"
              >
                <article id="inspecciones" className="panel inspections-panel">
                  <PanelHeading
                    icon={ClipboardCheck}
                    title="Últimas inspecciones"
                    action={
                      <a href="#inspecciones" className="text-link">
                        Ver historial <ArrowRight size={14} />
                      </a>
                    }
                  />
                  <div className="inspection-list">
                    <div className="inspection-row">
                      <div className="inspection-thumb thumb-green">
                        <Flower2 size={24} />
                      </div>
                      <div className="inspection-copy">
                        <strong>Inspección general · SM-001</strong>
                        <span>Ejemplo: colmena en buen estado.</span>
                      </div>
                      <time>12/12/2026</time>
                    </div>
                    <div className="inspection-row">
                      <div className="inspection-thumb thumb-honey">
                        <ClipboardCheck size={23} />
                      </div>
                      <div className="inspection-copy">
                        <strong>Mantenimiento · SM-002</strong>
                        <span>Ejemplo: revisión de sensor.</span>
                      </div>
                      <time>10/12/2026</time>
                    </div>
                  </div>
                  <p className="panel-footnote">
                    Registros ilustrativos para mostrar la organización de esta
                    sección.
                  </p>
                </article>

                <article id="reportes" className="panel reports-panel">
                  <PanelHeading
                    icon={ChartColumnIncreasing}
                    title="Reportes y estadísticas"
                  />
                  <div className="report-content">
                    <div className="report-copy">
                      <strong>Analiza el comportamiento del apiario</strong>
                      <p>
                        Consulta tendencias, compara colmenas y organiza el
                        historial de lecturas.
                      </p>
                      <a href="#resumen" className="report-button">
                        <ChartColumnIncreasing size={16} /> Ver gráficas
                      </a>
                    </div>
                    <div className="report-illustration" aria-hidden="true">
                      <div className="report-sheet">
                        <span />
                        <span />
                        <span />
                        <div className="report-bars">
                          <i />
                          <i />
                          <i />
                          <i />
                        </div>
                      </div>
                      <Bug className="report-bee" size={25} />
                    </div>
                  </div>
                </article>

                <article className="conservation-banner">
                  <div className="conservation-copy">
                    <span className="conservation-eyebrow">
                      <Sprout size={17} /> APICULTURA Y CONSERVACIÓN
                    </span>
                    <strong>La tecnología al servicio de las abejas</strong>
                    <p>
                      Monitoreo inteligente para apoyar el cuidado y seguimiento
                      de cada colmena.
                    </p>
                  </div>
                  <div className="conservation-art" aria-hidden="true">
                    <Bug size={58} />
                    <Flower2 size={40} />
                  </div>
                </article>
              </section>

              <section
                id="mas"
                className="bottom-promo-grid"
                aria-label="Sensores y configuración"
              >
                <article id="sensores" className="panel sensors-panel">
                  <PanelHeading
                    icon={Cpu}
                    title="Sensores contemplados"
                    action={<span className="small-tag">Por fases</span>}
                  />
                  <div className="sensor-status-list">
                    <SensorStatus
                      icon={Thermometer}
                      name="DS18B20"
                      description="Temperatura de cría"
                      state="Base técnica"
                    />
                    <SensorStatus
                      icon={Droplet}
                      name="SHT31"
                      description="Humedad interna"
                      state="Base técnica"
                    />
                    <SensorStatus
                      icon={CloudSun}
                      name="BME280"
                      description="Clima exterior"
                      state="Base técnica"
                    />
                    <SensorStatus
                      icon={BatteryCharging}
                      name="HX711 + celdas"
                      description="Peso de colmena"
                      state="Fase posterior"
                    />
                  </div>
                  <p className="panel-footnote">
                    Sensores contemplados en la guía; instalación física por
                    confirmar.
                  </p>
                </article>
                <article id="configuracion" className="panel settings-panel">
                  <PanelHeading icon={Settings} title="Configuración" />
                  <div className="settings-status">
                    <Check size={17} />
                    <div>
                      <strong>Parámetros del sistema</strong>
                      <span>
                        Credenciales, umbrales y dispositivos se administrarán
                        cuando el backend esté conectado.
                      </span>
                    </div>
                  </div>
                </article>
              </section>

              <footer className="dashboard-footer">
                Honey Sight - Santa Marta <span>·</span> Plataforma de monitoreo
                y gestión de apiarios
              </footer>
            </>
          ) : (
            <SectionViews
              section={
                activeNav as
                  | "Colmenas"
                  | "Sensores"
                  | "Alertas"
                  | "Inspecciones"
                  | "Reportes"
                  | "Configuración"
              }
            />
          )}
        </main>
      </div>

      <nav className="mobile-bottom-nav" aria-label="Navegación móvil">
        {MOBILE_NAV.map(({ label, href, icon: Icon, badge }) => (
          <a
            key={label}
            href={href}
            onClick={(event) => {
              event.preventDefault();
              handleNavigation(label);
            }}
            className={`mobile-nav-link ${activeNav === label ? "is-active" : ""}`}
            aria-current={activeNav === label ? "page" : undefined}
          >
            <span className="mobile-nav-icon">
              <Icon size={21} />
              {badge && <b>{badge}</b>}
            </span>
            <span>{label}</span>
          </a>
        ))}
      </nav>

      {showMore && (
        <div className="mobile-more-menu">
          <a
            href="#sensores"
            onClick={(event) => {
              event.preventDefault();
              setActiveNav("Sensores");
              setShowMore(false);
            }}
          >
            <Cpu size={17} /> Sensores
          </a>
          <a
            href="#inspecciones"
            onClick={(event) => {
              event.preventDefault();
              setActiveNav("Inspecciones");
              setShowMore(false);
            }}
          >
            <ClipboardCheck size={17} /> Inspecciones
          </a>
          <a
            href="#configuracion"
            onClick={(event) => {
              event.preventDefault();
              setActiveNav("Configuración");
              setShowMore(false);
            }}
          >
            <Settings size={17} /> Configuración
          </a>
        </div>
      )}
    </div>
  );
}

function UserIconFallback() {
  return <span className="avatar-monogram">SM</span>;
}
