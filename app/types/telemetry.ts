export type TimeRange = '24h' | '7d' | '30d';

export interface EnvironmentalPoint {
  timestamp: string;
  temperatura: number | null;
  humedad: number | null;
}

export type AlertSeverity = 'critica' | 'advertencia';
export type AlertKind = 'temperatura_alta' | 'sin_comunicacion' | 'bateria_baja';

export interface RecentAlert {
  id: string;
  colmenaCodigo: string;
  tipo: AlertKind;
  titulo: string;
  detalleLectura: string;
  accionSugerida?: string;
  haceCuanto: string;
  severidad: AlertSeverity;
}