import { Cloud, Droplets, Thermometer, Weight } from 'lucide-react';

export type SectionName =
  | 'Colmenas'
  | 'Sensores'
  | 'Alertas'
  | 'Inspecciones'
  | 'Reportes'
  | 'Configuración';

export interface HiveItem {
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

export interface AlertItem {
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

export interface InspectionRecord {
  id: string;
  hive: string;
  kind: string;
  date: string;
  responsible: string;
  status: 'Pendiente' | 'En seguimiento' | 'Finalizada';
  notes: string;
}

export const HIVES: HiveItem[] = [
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

export const ALERTS: AlertItem[] = [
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

export const SENSOR_CATALOG = [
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