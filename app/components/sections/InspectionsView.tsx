'use client';

import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Plus,
  Sprout,
  Trash2,
  X,
} from 'lucide-react';
import { HIVES, type InspectionRecord } from './types';
import {
  ForestButton,
  PastelStatCard,
  SectionHeader,
  StatusBadge,
  SurfaceCard,
} from './ui';

export function InspectionsView() {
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