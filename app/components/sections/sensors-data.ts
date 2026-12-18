import {
  Camera,
  Cpu,
  Droplets,
  Mic,
  Scale,
  Thermometer,
  Weight,
  type LucideIcon,
} from 'lucide-react';

export type SensorState = 'operativo' | 'atencion' | 'sin_senal';

export interface HiveSensor {
  id: string;
  name: string;
  variable: string;
  role: 'Interno' | 'Externo' | 'Pesaje' | 'Control';
  location: string;
  range: string;
  /** Salud de la lectura, 0–100 */
  health: number;
  /** Minutos desde la última lectura recibida por MQTT */
  minutesSinceReading: number;
  /** Texto que explica el estado actual */
  note: string;
  icon: LucideIcon;
  /** Zona de la imagen (en %) donde está el componente */
  spot: { x: number; y: number; w: number; h: number };
}

/** El nodo muestrea cada 15 min: 2 ciclos perdidos = atención, 3 = sin señal. */
export const SAMPLE_INTERVAL_MIN = 15;

export function deriveState(health: number, minutesSinceReading: number): SensorState {
  if (minutesSinceReading > SAMPLE_INTERVAL_MIN * 3 || health < 50) return 'sin_senal';
  if (minutesSinceReading > SAMPLE_INTERVAL_MIN * 2 || health < 90) return 'atencion';
  return 'operativo';
}

export const STATE_META: Record<
  SensorState,
  { label: string; badge: string; dot: string; bar: string; verdict: string }
> = {
  operativo: {
    label: 'Operativo',
    badge: 'bg-[#E3F2E8] text-[#1F6B3F]',
    dot: 'bg-[#2E7D4F]',
    bar: 'bg-[#2E7D4F]',
    verdict: 'En condiciones de operar',
  },
  atencion: {
    label: 'Atención',
    badge: 'bg-[#FCEBD6] text-[#B86E14]',
    dot: 'bg-[#E08A1E]',
    bar: 'bg-[#E08A1E]',
    verdict: 'Opera, pero requiere revisión',
  },
  sin_senal: {
    label: 'Sin señal',
    badge: 'bg-[#FBE1E1] text-[#B03A3A]',
    dot: 'bg-[#C94A4A]',
    bar: 'bg-[#C94A4A]',
    verdict: 'No está en condiciones de operar',
  },
};

/**
 * Orden = recorrido de arriba hacia abajo de la imagen.
 * IMPORTANTE: `health` y `minutesSinceReading` son valores de ejemplo;
 * reemplázalos con la telemetría real (PostgreSQL / MQTT) del nodo.
 */
export const HIVE_SENSORS: HiveSensor[] = [
  {
    id: 'ds18b20',
    name: 'DS18B20',
    variable: 'Temperatura de cría',
    role: 'Interno',
    location: 'Cuadro de cría, sonda sumergida en el panal',
    range: 'Rango de cría 32 – 36,5 °C',
    health: 98,
    minutesSinceReading: 4,
    note: 'Lectura estable dentro del rango de cría.',
    icon: Thermometer,
    spot: { x: 6, y: 35, w: 30, h: 12 },
  },
  {
    id: 'sht31',
    name: 'SHT31',
    variable: 'Humedad y temperatura interna',
    role: 'Interno',
    location: 'Bajo la tapa, sobre los cuadros',
    range: '0 – 100 % HR · ±2 %',
    health: 94,
    minutesSinceReading: 4,
    note: 'Calefactor anti-rocío activo, sin condensación.',
    icon: Droplets,
    spot: { x: 60, y: 37, w: 18, h: 10 },
  },
  {
    id: 'esp32',
    name: 'ESP32',
    variable: 'Nodo · WiFi + DeepSleep',
    role: 'Control',
    location: 'Caja estanca IP65',
    range: 'Ciclo de 15 min · 96 muestras/día',
    health: 100,
    minutesSinceReading: 4,
    note: 'Publica en santamarta/colmenas/+ sin pérdidas.',
    icon: Cpu,
    spot: { x: 21, y: 40, w: 38, h: 20 },
  },
  {
    id: 'esp32cam',
    name: 'ESP32-CAM',
    variable: 'Imagen del cuadro',
    role: 'Interno',
    location: 'Frente al cuadro de cría',
    range: 'Captura periódica',
    health: 82,
    minutesSinceReading: 19,
    note: 'Imágenes con baja luz; limpiar el lente.',
    icon: Camera,
    spot: { x: 58, y: 44, w: 28, h: 14 },
  },
  {
    id: 'mic',
    name: 'Micrófono MEMS',
    variable: 'Sonido / zumbido de la colonia',
    role: 'Interno',
    location: 'Cámara de cría',
    range: 'Banda de zumbido de la colmena',
    health: 91,
    minutesSinceReading: 4,
    note: 'Nivel de ruido de fondo normal.',
    icon: Mic,
    spot: { x: 74, y: 57, w: 14, h: 8 },
  },
  {
    id: 'hx711',
    name: 'HX711',
    variable: 'Amplificador de pesaje',
    role: 'Pesaje',
    location: 'Entre el nodo y la base',
    range: 'ADC 24 bits',
    health: 99,
    minutesSinceReading: 4,
    note: 'Calibración vigente.',
    icon: Scale,
    spot: { x: 38, y: 59, w: 22, h: 10 },
  },
  {
    id: 'celdas',
    name: 'Celdas de carga ×4',
    variable: 'Peso de la colmena',
    role: 'Pesaje',
    location: 'Base de madera, una por esquina',
    range: '4 celdas en puente',
    health: 42,
    minutesSinceReading: 58,
    note: 'Sin lecturas recientes; revisar cableado de una celda.',
    icon: Weight,
    spot: { x: 12, y: 66, w: 76, h: 22 },
  },
];