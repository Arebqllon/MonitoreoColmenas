'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import {
  Activity, AlertTriangle, Battery, Bell, CalendarDays,
  Check, CheckCircle2, ChevronRight, ClipboardCheck, Cloud, Cpu, Download, Droplets,
  Eye, FileBarChart, Filter, Hexagon, Info, Plus, Radio, Search, Settings2,
  ShieldAlert, Signal, SlidersHorizontal, Sprout, Thermometer, Wifi, WifiOff, X,
} from 'lucide-react';

type SectionName = 'Colmenas' | 'Sensores' | 'Alertas' | 'Inspecciones' | 'Reportes' | 'Configuración';

const hives = [
  { code: 'SM-001', name: 'Colmena 001', status: 'Conectada', temperature: '34.5 °C', humidity: '65 %', battery: '92 %', last: 'Hace 2 min', type: 'Langstroth', installed: '04/11/2026' },
  { code: 'SM-002', name: 'Colmena 002', status: 'Conectada', temperature: '35.1 °C', humidity: '62 %', battery: '88 %', last: 'Hace 3 min', type: 'Langstroth', installed: '04/11/2026' },
  { code: 'SM-008', name: 'Colmena 008', status: 'Requiere revisión', temperature: '36.8 °C', humidity: '78 %', battery: '74 %', last: 'Hace 15 min', type: 'Langstroth', installed: '12/11/2026' },
  { code: 'SM-015', name: 'Colmena 015', status: 'Sin conexión', temperature: '—', humidity: '—', battery: '—', last: 'Hace 2 h', type: 'Langstroth', installed: '18/11/2026' },
  { code: 'SM-021', name: 'Colmena 021', status: 'Conectada', temperature: '33.9 °C', humidity: '66 %', battery: '18 %', last: 'Hace 3 min', type: 'Langstroth', installed: '25/11/2026' },
];

const alerts = [
  { id: 'AL-024', hive: 'SM-008', sensor: 'DS18B20', variable: 'Temperatura interna · cámara de cría', title: 'Temperatura por encima del rango de referencia', value: '36.8 °C', time: '15/12/2026 · 1:39 p. m.', level: 'Advertencia', state: 'Pendiente', detail: 'La lectura supera el límite superior orientativo de 36 °C para una zona de cría. Confirmar ubicación del sensor y persistencia de la lectura antes de intervenir.' },
  { id: 'AL-023', hive: 'SM-015', sensor: 'SHT31', variable: 'Humedad relativa interna', title: 'Sin lectura de humedad interna', value: 'Último reporte: 2 h', time: '15/12/2026 · 11:54 a. m.', level: 'Advertencia', state: 'Pendiente', detail: 'No hay una lectura reciente del SHT31. Esta condición es de comunicación; no significa que la humedad esté alta o baja.' },
  { id: 'AL-022', hive: 'SM-021', sensor: 'BME280', variable: 'Temperatura y humedad exterior', title: 'Batería del nodo baja', value: '18 %', time: '15/12/2026 · 10:42 a. m.', level: 'Advertencia', state: 'En revisión', detail: 'Revisar alimentación del nodo. La temperatura y humedad exterior se interpretan como contexto ambiental, no con los límites de la cámara de cría.' },
  { id: 'AL-019', hive: 'SM-002', sensor: 'SHT31', variable: 'Humedad relativa interna', title: 'Cambio de humedad registrado', value: 'Variación detectada', time: '14/12/2026 · 4:20 p. m.', level: 'Informativa', state: 'Cerrada', detail: 'Cambio de muestra sin umbral de humedad configurado. No se clasifica como condición crítica.' },
];

const sensorCatalog = [
  { name: 'DS18B20', variable: 'Temperatura interna', location: 'Interior de la cámara de cría', icon: Thermometer, status: 'Contemplado en diseño', phase: 'Base técnica' },
  { name: 'SHT31', variable: 'Humedad relativa interna', location: 'Interior de la colmena', icon: Droplets, status: 'Contemplado en diseño', phase: 'Base técnica' },
  { name: 'BME280', variable: 'Clima exterior', location: 'Exterior / entorno del apiario', icon: Cloud, status: 'Contemplado en diseño', phase: 'Base técnica' },
  { name: 'HX711 + celdas', variable: 'Peso de la colmena', location: 'Plataforma inferior', icon: Activity, status: 'Fase posterior', phase: 'Ampliación' },
];

function PageHeading({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <div className="section-page-heading"><div><span className="section-eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{action && <div className="section-heading-action">{action}</div>}</div>;
}
function MiniStat({ label, value, note, tone = 'green', icon: Icon }: { label: string; value: string; note: string; tone?: string; icon: React.ElementType }) {
  return <article className={`section-stat stat-${tone}`}><span className="section-stat-icon"><Icon size={20}/></span><div><strong>{value}</strong><span>{label}</span><small>{note}</small></div></article>;
}
function StatusPill({ value }: { value: string }) {
  const cls = value === 'Conectada' || value === 'Cerrada' || value === 'Confirmada' ? 'good' : value === 'Sin conexión' || value === 'Crítica' ? 'bad' : value === 'Requiere revisión' || value === 'Advertencia' || value === 'Pendiente' || value === 'En revisión' ? 'warning' : 'neutral';
  return <span className={`status-pill ${cls}`}><i/>{value}</span>;
}
function DemoBanner({ children = 'Información de demostración. Los valores no proceden todavía de sensores conectados.' }: { children?: React.ReactNode }) {
  return <div className="section-demo-banner"><Info size={16}/><span>{children}</span></div>;
}
function PrimaryButton({ children, onClick, type = 'button' }: { children: React.ReactNode; onClick?: () => void; type?: 'button' | 'submit' }) {
  return <button type={type} className="section-primary-button" onClick={onClick}>{children}</button>;
}

function HivesView() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('Todas');
  const [selected, setSelected] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const filtered = useMemo(() => hives.filter(h => h.code.toLowerCase().includes(query.toLowerCase()) && (status === 'Todas' || h.status === status)), [query, status]);
  const chosen = hives.find(h => h.code === selected);
  return <>
    <PageHeading eyebrow="GESTIÓN DEL APIARIO" title="Mis colmenas" description="Administra la identificación, el estado y el seguimiento individual de cada colmena." action={<PrimaryButton onClick={() => setShowForm(v => !v)}><Plus size={17}/> Registrar colmena</PrimaryButton>}/>
    <DemoBanner>Listado y lecturas ilustrativas. El registro todavía no guarda información en PostgreSQL.</DemoBanner>
    <div className="section-stat-grid"><MiniStat icon={Hexagon} label="Colmenas registradas" value="24" note="Total de ejemplo" tone="honey"/><MiniStat icon={Wifi} label="Conectadas" value="21" note="Dispositivos de muestra"/><MiniStat icon={AlertTriangle} label="Requieren revisión" value="3" note="Estados ilustrativos" tone="coral"/><MiniStat icon={WifiOff} label="Sin conexión" value="3" note="Último reporte pendiente" tone="blue"/></div>
    {showForm && <form className="section-form-card" onSubmit={e => { e.preventDefault(); setShowForm(false); }}><div className="form-card-heading"><div><strong>Registrar nueva colmena</strong><span>Vista de formulario; el guardado se habilitará con la API.</span></div><button type="button" className="icon-button" onClick={() => setShowForm(false)} aria-label="Cerrar"><X size={18}/></button></div><div className="form-grid"><label>Código de colmena<input required placeholder="Ej. SM-024"/></label><label>Tipo de colmena<select defaultValue="Langstroth"><option>Langstroth</option><option> otra </option></select></label><label>Fecha de instalación<input type="date"/></label><label>Estado inicial<select><option>En instalación</option><option>Activa</option></select></label></div><p className="form-hint">Este formulario es una maqueta interactiva y no persiste los datos.</p><PrimaryButton type="submit">Cerrar formulario</PrimaryButton></form>}
    <section className="section-panel"><div className="section-panel-header"><div><h2>Inventario de colmenas</h2><p>Consulta el estado y las últimas lecturas recibidas.</p></div><div className="table-tools"><label className="section-search"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Buscar código..."/></label><label className="section-select"><Filter size={15}/><select value={status} onChange={e => setStatus(e.target.value)}><option>Todas</option><option>Conectada</option><option>Requiere revisión</option><option>Sin conexión</option></select></label></div></div>
      <div className="responsive-table"><table className="data-table"><thead><tr><th>Colmena</th><th>Estado</th><th>Temperatura</th><th>Humedad</th><th>Batería</th><th>Último reporte</th><th></th></tr></thead><tbody>{filtered.map(h => <tr key={h.code}><td><strong className="table-hive-code"><Hexagon size={17}/>{h.code}</strong><small>{h.type}</small></td><td><StatusPill value={h.status}/></td><td>{h.temperature}</td><td>{h.humidity}</td><td>{h.battery}</td><td>{h.last}</td><td><button className="table-action" onClick={() => setSelected(selected === h.code ? null : h.code)}><Eye size={16}/> Ver</button></td></tr>)}</tbody></table>{filtered.length === 0 && <div className="empty-state">No hay colmenas que coincidan con la búsqueda.</div>}</div>
    </section>
    {chosen && <section className="section-panel detail-panel"><div className="section-panel-header"><div><h2>Detalle de {chosen.code}</h2><p>Ficha informativa ilustrativa de la colmena seleccionada.</p></div><button className="icon-button" onClick={() => setSelected(null)}><X size={18}/></button></div><div className="hive-detail-grid"><div><span>Tipo</span><strong>{chosen.type}</strong></div><div><span>Instalación</span><strong>{chosen.installed}</strong></div><div><span>Estado</span><strong><StatusPill value={chosen.status}/></strong></div><div><span>Última comunicación</span><strong>{chosen.last}</strong></div></div></section>}
  </>;
}

function SensorsView() {
  return <><PageHeading eyebrow="DISPOSITIVOS Y TELEMETRÍA" title="Sensores" description="Consulta los sensores contemplados para capturar las condiciones internas y externas del apiario."/><DemoBanner>El catálogo refleja la propuesta técnica. No significa que los sensores estén instalados, activos o transmitiendo.</DemoBanner>
    <div className="section-stat-grid"><MiniStat icon={Cpu} label="Nodos ESP32" value="24" note="Cantidad objetivo ilustrativa" tone="honey"/><MiniStat icon={Signal} label="Conectividad" value="Por validar" note="Wi-Fi / cobertura en finca"/><MiniStat icon={Activity} label="Variables base" value="3" note="Temperatura y humedad"/><MiniStat icon={Battery} label="Energía" value="Pendiente" note="Diseño de alimentación" tone="blue"/></div>
    <section className="section-panel"><div className="section-panel-header"><div><h2>Catálogo de sensores</h2><p>Componentes considerados en la guía de implementación.</p></div><span className="soft-tag">Diseño técnico</span></div><div className="sensor-catalog-grid">{sensorCatalog.map(sensor => { const Icon = sensor.icon; return <article className="sensor-catalog-card" key={sensor.name}><div className="sensor-card-top"><span className="sensor-large-icon"><Icon size={23}/></span><span className="soft-tag">{sensor.phase}</span></div><h3>{sensor.name}</h3><strong>{sensor.variable}</strong><p>{sensor.location}</p><div className="sensor-card-bottom"><span><CheckCircle2 size={15}/>{sensor.status}</span></div></article>; })}</div></section>
    <section className="section-panel"><div className="section-panel-header"><div><h2>Arquitectura de comunicación</h2><p>Flujo previsto desde cada colmena hasta el panel web.</p></div></div><div className="architecture-flow"><div><Cpu/><strong>Sensores</strong><span>Captura de variables</span></div><ChevronRight/><div><Radio/><strong>ESP32</strong><span>Lectura y empaquetado</span></div><ChevronRight/><div><Wifi/><strong>EMQX · MQTT</strong><span>Transporte de mensajes</span></div><ChevronRight/><div><Activity/><strong>API + PostgreSQL</strong><span>Recepción y almacenamiento</span></div><ChevronRight/><div><FileBarChart/><strong>SmartHive</strong><span>Visualización web</span></div></div></section>
  </>;
}

function AlertsView() {
  const [filter, setFilter] = useState('Todas');
  const [resolved, setResolved] = useState<string[]>([]);
  const visible = alerts.filter(a => filter === 'Todas' || a.level === filter || a.state === filter);
  return <><PageHeading eyebrow="CENTRO DE NOTIFICACIONES" title="Alertas" description="Condiciones por sensor, variable y colmena; con contexto para decidir qué revisar."/>
    <DemoBanner>La temperatura de cría usa como referencia orientativa 32–36 °C. Los límites de humedad interna y clima exterior deben configurarse con el especialista; no se generan alertas por umbrales no validados.</DemoBanner>
    <div className="section-stat-grid"><MiniStat icon={Bell} label="Eventos registrados" value="4" note="Datos demostrativos" tone="honey"/><MiniStat icon={ShieldAlert} label="Advertencias" value="3" note="Requieren verificación" tone="coral"/><MiniStat icon={Info} label="Informativas" value="1" note="Sin severidad crítica" tone="blue"/><MiniStat icon={CheckCircle2} label="Cerradas" value="1" note="Evento de muestra"/></div>
    <section className="section-panel"><div className="section-panel-header"><div><h2>Alertas por sensor</h2><p>Cada evento identifica el sensor, la variable y la condición detectada.</p></div><label className="section-select"><SlidersHorizontal size={17}/><select value={filter} onChange={e => setFilter(e.target.value)}><option>Todas</option><option>Advertencia</option><option>Informativa</option><option>Pendiente</option><option>En revisión</option><option>Cerrada</option></select></label></div>
      <div className="alert-list-full">{visible.map(a => <article className="alert-full-row" key={a.id}><span className={`alert-full-icon ${a.level === 'Crítica' ? 'critical' : a.level === 'Advertencia' ? 'warning' : 'info'}`}>{a.sensor === 'DS18B20' ? <Thermometer size={24}/> : a.sensor === 'SHT31' ? <Droplets size={24}/> : a.sensor === 'BME280' ? <Cloud size={24}/> : <AlertTriangle size={24}/>}</span><div className="alert-full-copy"><div><strong>{a.title}</strong><span className="alert-code">{a.id} · {a.hive} · {a.sensor}</span></div><p className="alert-variable">{a.variable}</p><p>{a.detail}</p><small><strong>{a.value}</strong> · {a.time}</small></div><div className="alert-full-actions"><StatusPill value={resolved.includes(a.id) ? 'Cerrada' : a.state}/>{!resolved.includes(a.id) && a.state !== 'Cerrada' && <button className="table-action" onClick={() => setResolved(v => [...v, a.id])}><Check size={16}/> Marcar revisada</button>}</div></article>)}</div>
    </section>
    <section className="section-panel threshold-reference"><div className="section-panel-header"><div><h2>Condiciones de referencia por sensor</h2><p>Evita comparar variables distintas con un mismo umbral.</p></div></div>
      <div className="threshold-grid">
        <article><span className="sensor-large-icon"><Thermometer size={25}/></span><div><strong>DS18B20 · Temperatura interna</strong><p>Si está instalado en la zona de cría: referencia de 32–36 °C. Fuera de ese intervalo, generar advertencia y verificar duración, ubicación y tendencia.</p><small>Referencia biológica orientativa; no aplica a cualquier punto de la colmena.</small></div></article>
        <article><span className="sensor-large-icon"><Droplets size={25}/></span><div><strong>SHT31 · Humedad interna</strong><p>Registrar %HR y su tendencia. No activar alertas alta/baja hasta definir límites según ubicación del sensor, estación y criterio apícola local.</p><small>Umbral: pendiente de validación.</small></div></article>
        <article><span className="sensor-large-icon"><Cloud size={25}/></span><div><strong>BME280 · Ambiente exterior</strong><p>Usar temperatura, humedad y presión como contexto climático. Configurar límites propios del apiario; no reutilizar los límites térmicos de la cría.</p><small>Umbrales ambientales: pendientes de configuración.</small></div></article>
      </div>
    </section>
    <section className="section-panel emqx-panel"><div className="section-panel-header"><div><h2><Radio size={20}/> Alarmas técnicas de EMQX</h2><p>Estado del broker, reglas y conexión MQTT; separadas de las condiciones ambientales.</p></div><span className="soft-tag">Integración pendiente</span></div><div className="integration-empty"><Radio size={28}/><div><strong>Sin eventos técnicos conectados</strong><span>Al conectar el webhook de EMQX, aquí se mostrarán sus alarmas técnicas.</span></div></div></section>
  </>;
}

type InspectionRecord = { id: string; hive: string; kind: string; date: string; responsible: string; status: string; notes: string };

function InspectionsView() {
  const [showForm, setShowForm] = useState(false);
  const [records, setRecords] = useState<InspectionRecord[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('smarthive-inspections');
      if (stored) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setRecords(JSON.parse(stored) as InspectionRecord[]);
      }
    } catch { /* almacenamiento local no disponible */ }
    setLoaded(true);
  }, []);

  const persistRecords = (next: InspectionRecord[]) => {
    setRecords(next);
    try { localStorage.setItem('smarthive-inspections', JSON.stringify(next)); }
    catch { setSaved(false); }
  };

  const submitInspection = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const record: InspectionRecord = {
      id: `INS-${Date.now()}`,
      hive: String(form.get('hive') || ''),
      kind: String(form.get('kind') || 'Inspección general'),
      date: String(form.get('date') || ''),
      responsible: String(form.get('responsible') || 'Sin asignar'),
      status: String(form.get('status') || 'Pendiente'),
      notes: String(form.get('notes') || '').trim(),
    };
    const next = [record, ...records];
    persistRecords(next);
    setSaved(true);
    event.currentTarget.reset();
    setShowForm(false);
  };

  const removeInspection = (id: string) => {
    if (!window.confirm('¿Eliminar este registro de inspección guardado en este navegador?')) return;
    persistRecords(records.filter(record => record.id !== id));
  };

  return <><PageHeading eyebrow="SEGUIMIENTO EN CAMPO" title="Inspecciones" description="Registra visitas, observaciones y tareas de seguimiento." action={<PrimaryButton onClick={() => { setShowForm(v => !v); setSaved(false); }}><Plus size={18}/> Nueva inspección</PrimaryButton>}/>
    <DemoBanner>Los registros se guardan en este navegador (localStorage). Para compartirlos entre usuarios y equipos, después conectaremos el guardado con PostgreSQL.</DemoBanner>
    {showForm && <form className="section-form-card inspection-form" onSubmit={submitInspection}><div className="form-card-heading"><div><strong>Nueva inspección de campo</strong><span>Completa los datos y guarda el registro.</span></div><button type="button" className="icon-button" onClick={() => setShowForm(false)} aria-label="Cerrar formulario"><X size={19}/></button></div><div className="form-grid"><label>Colmena<select name="hive" required defaultValue=""><option value="" disabled>Seleccionar colmena</option>{hives.map(h => <option key={h.code} value={h.code}>{h.code}</option>)}</select></label><label>Tipo de inspección<select name="kind" required defaultValue="Inspección general"><option>Inspección general</option><option>Revisión de cría</option><option>Estado sanitario</option><option>Alimento y reservas</option><option>Mantenimiento de colmena</option><option>Revisión de sensores</option></select></label><label>Fecha de visita<input name="date" type="date" required defaultValue={new Date().toISOString().slice(0,10)}/></label><label>Responsable<input name="responsible" required placeholder="Nombre de quien inspecciona"/></label><label>Estado<select name="status" defaultValue="Pendiente"><option>Pendiente</option><option>En seguimiento</option><option>Finalizada</option></select></label><label className="form-span-2">Observaciones<textarea name="notes" rows={4} required placeholder="Hallazgos, acciones realizadas y seguimiento necesario..."/></label></div><div className="inspection-form-footer"><span>Se guardará localmente en este dispositivo.</span><PrimaryButton type="submit"><Check size={17}/> Guardar inspección</PrimaryButton></div></form>}
    {saved && <p className="form-success"><CheckCircle2 size={17}/> Inspección guardada correctamente en este navegador.</p>}
    <div className="section-stat-grid"><MiniStat icon={ClipboardCheck} label="Registros guardados" value={String(records.length)} note="En este navegador"/><MiniStat icon={CalendarDays} label="Última inspección" value={records[0]?.date || '—'} note="Fecha del registro más reciente" tone="honey"/><MiniStat icon={AlertTriangle} label="En seguimiento" value={String(records.filter(r => r.status !== 'Finalizada').length)} note="Registros abiertos" tone="coral"/><MiniStat icon={Sprout} label="Colmenas revisadas" value={String(new Set(records.map(r => r.hive)).size)} note="Colmenas con registro" tone="blue"/></div>
    <section className="section-panel"><div className="section-panel-header"><div><h2>Historial de inspecciones</h2><p>{loaded ? `${records.length} registros guardados en este navegador.` : 'Cargando registros locales...'}</p></div><span className="soft-tag">Más recientes primero</span></div>
      {records.length ? <div className="inspection-record-list">{records.map(record => <article className="inspection-record" key={record.id}><span className="timeline-marker green"><ClipboardCheck size={22}/></span><div className="inspection-record-main"><div className="inspection-record-title"><strong>{record.kind} · {record.hive}</strong><StatusPill value={record.status}/></div><p>{record.notes}</p><small>{record.date} · {record.responsible}</small></div><button type="button" className="icon-button danger-icon" onClick={() => removeInspection(record.id)} aria-label={`Eliminar inspección ${record.id}`}><X size={18}/></button></article>)}</div> : <div className="empty-state inspection-empty"><ClipboardCheck size={32}/><strong>Aún no hay inspecciones guardadas</strong><span>Selecciona “Nueva inspección” para registrar la primera visita.</span></div>}
    </section>
  </>;
}

function ReportsView() {
  const [period, setPeriod] = useState('7 días');
  const [metric, setMetric] = useState('Temperatura');
  const bars = metric === 'Temperatura' ? [54, 61, 58, 72, 66, 78, 69] : [62, 68, 65, 59, 72, 66, 70];
  const labels = period === '24 horas' ? ['00 h', '04 h', '08 h', '12 h', '16 h', '20 h', '24 h'] : period === '30 días' ? ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', '—', '—', '—'] : ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const exportCsv = () => { const csv = ['Periodo,Temperatura,Humedad','Lun,34.2,66','Mar,34.5,68','Mie,33.9,71','Jue,34.8,65','Vie,35.1,63','Sab,34.4,69','Dom,34.0,67'].join('\n'); const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' }); const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'smarthive-reporte-demostrativo.csv'; link.click(); URL.revokeObjectURL(url); };
  return <><PageHeading eyebrow="ANÁLISIS DEL APIARIO" title="Reportes y estadísticas" description="Explora tendencias ambientales y prepara reportes de seguimiento por periodo." action={<PrimaryButton onClick={exportCsv}><Download size={17}/> Exportar CSV</PrimaryButton>}/><DemoBanner>Gráficas con datos de muestra. La exportación genera un CSV demostrativo, no un informe de mediciones reales.</DemoBanner>
    <div className="report-filter-bar"><label>Periodo<select value={period} onChange={e => setPeriod(e.target.value)}><option>24 horas</option><option>7 días</option><option>30 días</option></select></label><label>Variable<select value={metric} onChange={e => setMetric(e.target.value)}><option>Temperatura</option><option>Humedad</option></select></label><span><CalendarDays size={16}/> Periodo de análisis: {period}</span></div>
    <div className="section-stat-grid"><MiniStat icon={Thermometer} label="Temperatura promedio" value="34.5 °C" note="Promedio ilustrativo" tone="coral"/><MiniStat icon={Droplets} label="Humedad promedio" value="66 %" note="Promedio ilustrativo" tone="blue"/><MiniStat icon={Activity} label="Lecturas analizadas" value="168" note="Volumen simulado"/><MiniStat icon={Hexagon} label="Colmenas incluidas" value="24" note="Universo de ejemplo" tone="honey"/></div>
    <div className="reports-layout"><section className="section-panel report-chart-panel"><div className="section-panel-header"><div><h2>Evolución ambiental</h2><p>{metric} · {period}</p></div><span className="soft-tag">Serie ilustrativa</span></div><div className="bar-chart-area"><div className="bar-chart-y"><span>80</span><span>60</span><span>40</span><span>20</span></div><div className="bar-chart-columns">{bars.map((v, i) => <div className="bar-chart-col" key={`${period}-${metric}-${i}`}><div className={`bar-chart-bar ${metric === 'Temperatura' ? 'bar-honey' : 'bar-blue'}`} style={{ height: `${v}%` }} title={`${v} (escala ilustrativa)`}/><span>{labels[i]}</span></div>)}</div></div><div className="chart-foot-legend"><span className={metric === 'Temperatura' ? 'legend-honey' : 'legend-blue'}/>{metric} · valores de demostración</div></section>
    <section className="section-panel report-insight-panel"><div className="section-panel-header"><div><h2>Resumen del periodo</h2><p>Indicadores para lectura rápida.</p></div></div><div className="insight-row"><span className="insight-icon honey"><Thermometer/></span><div><strong>Temperatura</strong><small>Rango ilustrativo: 32.4 – 35.2 °C</small></div></div><div className="insight-row"><span className="insight-icon blue"><Droplets/></span><div><strong>Humedad</strong><small>Rango ilustrativo: 63 – 71 %</small></div></div><div className="insight-row"><span className="insight-icon green"><Activity/></span><div><strong>Comparación</strong><small>Disponible al conectar históricos por colmena.</small></div></div><div className="report-callout"><Info size={16}/> Los rangos de alerta deben ser definidos y validados con el especialista.</div></section></div>
  </>;
}

function SettingsView() {
  const [name, setName] = useState('Finca Santa Marta');
  const [location, setLocation] = useState('San Cristóbal, Medellín');
  const [email, setEmail] = useState('');
  const [saved, setSaved] = useState(false);
  const [logo, setLogo] = useState('');
  const [logoName, setLogoName] = useState('');
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLogo(localStorage.getItem('smarthive-apiary-logo') || '');
      setLogoName(localStorage.getItem('smarthive-apiary-logo-name') || '');
    } catch { /* almacenamiento no disponible */ }
  }, []);

  const handleLogo = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { window.alert('Selecciona un archivo de imagen.'); return; }
    if (file.size > 1024 * 1024) { window.alert('El logo debe pesar máximo 1 MB.'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      const data = String(reader.result || '');
      setLogo(data);
      setLogoName(file.name);
      try {
        localStorage.setItem('smarthive-apiary-logo', data);
        localStorage.setItem('smarthive-apiary-logo-name', file.name);
        window.dispatchEvent(new Event('smarthive-logo-updated'));
      } catch { window.alert('No se pudo guardar el logo en este navegador. Prueba una imagen más pequeña.'); }
    };
    reader.readAsDataURL(file);
  };

  const removeLogo = () => {
    setLogo('');
    setLogoName('');
    try { localStorage.removeItem('smarthive-apiary-logo'); localStorage.removeItem('smarthive-apiary-logo-name'); window.dispatchEvent(new Event('smarthive-logo-updated')); } catch { /* ignore */ }
  };

  return <><PageHeading eyebrow="ADMINISTRACIÓN DE LA PLATAFORMA" title="Configuración" description="Identidad del apiario, parámetros e integraciones."/><DemoBanner>El logo y la información visual se guardan en este navegador. La configuración compartida requiere conexión posterior con PostgreSQL.</DemoBanner>
    <div className="settings-layout">
      <section className="section-panel settings-main-panel"><div className="section-panel-header"><div><h2>Identidad del apiario</h2><p>Personaliza el nombre y la imagen que identifican SmartHive.</p></div><Settings2 size={22}/></div>
        <div className="logo-settings-card"><div className="logo-preview">{logo ? <Image src={logo} alt="Logo del apiario" width={96} height={96} unoptimized/> : <div className="logo-placeholder"><Hexagon size={34}/><Sprout size={22}/></div>}</div><div className="logo-upload-copy"><strong>Logo del apiario</strong><span>PNG, JPG, SVG o WebP · máximo 1 MB. Se mostrará en el espacio de marca del panel.</span><div className="logo-upload-actions"><label className="outline-button logo-file-label"><Plus size={16}/> {logo ? 'Cambiar logo' : 'Subir logo'}<input type="file" accept="image/*" onChange={handleLogo}/></label>{logo && <button type="button" className="table-action" onClick={removeLogo}>Quitar logo</button>}</div>{logoName && <small className="logo-file-name">{logoName}</small>}</div></div>
        <form onSubmit={e => { e.preventDefault(); setSaved(true); }} className="settings-form"><label>Nombre del apiario<input value={name} onChange={e => setName(e.target.value)}/></label><label>Ubicación<input value={location} onChange={e => setLocation(e.target.value)}/></label><label>Correo de contacto<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="contacto@ejemplo.com"/></label><label>Altitud de referencia<input value="2.500 m s. n. m." readOnly/></label><div className="settings-form-footer"><span>{saved ? <><CheckCircle2 size={16}/> Cambios aplicados en pantalla.</> : 'Datos generales del apiario'}</span><PrimaryButton type="submit">Guardar cambios</PrimaryButton></div></form>
      </section>
      <section className="section-panel"><div className="section-panel-header"><div><h2>Parámetros de monitoreo</h2><p>Validar antes de activar alertas automáticas.</p></div></div><div className="config-option"><div><strong>DS18B20 · Temperatura de cría</strong><span>Referencia orientativa 32–36 °C si el sensor está en zona de cría.</span></div><StatusPill value="Referencia"/></div><div className="config-option"><div><strong>SHT31 · Humedad interna</strong><span>Umbrales pendientes según ubicación y criterio apícola.</span></div><StatusPill value="Pendiente"/></div><div className="config-option"><div><strong>BME280 · Clima exterior</strong><span>Usar límites ambientales propios; no copiar los de la cría.</span></div><StatusPill value="Pendiente"/></div><div className="config-option"><div><strong>Comunicación y batería</strong><span>Definir timeout y voltaje mínimo según hardware instalado.</span></div><StatusPill value="Pendiente"/></div></section>
      <section className="section-panel"><div className="section-panel-header"><div><h2>Integraciones</h2><p>Servicios previstos.</p></div></div><div className="integration-row"><span className="integration-logo"><Radio size={21}/></span><div><strong>EMQX · MQTT</strong><small>Mensajería de telemetría y alarmas técnicas.</small></div><StatusPill value="Pendiente"/></div><div className="integration-row"><span className="integration-logo"><Activity size={21}/></span><div><strong>PostgreSQL</strong><small>Lecturas, colmenas, alertas e inspecciones.</small></div><StatusPill value="Pendiente"/></div><div className="integration-row"><span className="integration-logo"><Cpu size={21}/></span><div><strong>ESP32</strong><small>Nodo de adquisición por colmena.</small></div><StatusPill value="Pendiente"/></div></section>
    </div>
  </>;
}

export default function SectionViews({ section }: { section: SectionName }) {
  switch (section) {
    case 'Colmenas': return <HivesView/>;
    case 'Sensores': return <SensorsView/>;
    case 'Alertas': return <AlertsView/>;
    case 'Inspecciones': return <InspectionsView/>;
    case 'Reportes': return <ReportsView/>;
    case 'Configuración': return <SettingsView/>;
    default: return null;
  }
}
