'use client';

import Link from 'next/link';
import {
  AlertCircle,
  ArrowRight,
  BatteryLow,
  Bell,
  Thermometer,
  WifiOff,
} from 'lucide-react';
import type { RecentAlert } from '@/types/telemetry';

interface RecentAlertsCardProps {
  alerts: RecentAlert[];
  viewAllHref?: string;
}

function AlertIcon({ alert }: { alert: RecentAlert }) {
  if (alert.tipo === 'temperatura_alta') {
    return <span className="recent-alert-icon critical"><Thermometer size={21} /></span>;
  }
  if (alert.tipo === 'sin_comunicacion') {
    return <span className="recent-alert-icon warning"><WifiOff size={21} /></span>;
  }
  if (alert.tipo === 'bateria_baja') {
    return <span className="recent-alert-icon warning"><BatteryLow size={21} /></span>;
  }
  return <span className="recent-alert-icon"><AlertCircle size={21} /></span>;
}

export function RecentAlertsCard({
  alerts,
  viewAllHref = '/alertas',
}: RecentAlertsCardProps) {
  return (
    <section className="recent-alerts-card" aria-labelledby="recent-alerts-title">
      <div className="recent-alerts-heading">
        <div className="recent-alerts-title-wrap">
          <Bell size={19} className="recent-alerts-bell" />
          <h2 id="recent-alerts-title">Alertas recientes</h2>
        </div>
        <Link href={viewAllHref} className="recent-alerts-link">
          Ver todas <ArrowRight size={14} />
        </Link>
      </div>

      {alerts.length === 0 ? (
        <div className="recent-alerts-empty">
          <AlertCircle size={19} />
          <span>Sin alertas activas registradas.</span>
        </div>
      ) : (
        <ul className="recent-alerts-list">
          {alerts.map((alert) => (
            <li className="recent-alert-row" key={alert.id}>
              <AlertIcon alert={alert} />
              <div className="recent-alert-copy">
                <strong>{alert.titulo}</strong>
                <span>{alert.colmenaCodigo} · {alert.detalleLectura}</span>
              </div>
              <div className="recent-alert-meta">
                <time>{alert.haceCuanto}</time>
                <span className={`severity-pill ${alert.severidad === 'critica' ? 'severity-critical' : 'severity-warning'}`}>
                  {alert.severidad === 'critica' ? 'Crítica' : 'Advertencia'}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
