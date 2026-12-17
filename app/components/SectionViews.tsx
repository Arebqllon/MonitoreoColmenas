'use client';

import React from 'react';
import { type SectionName } from './sections/types';
import { HivesView } from './sections/HivesView';
import { SensorsView } from './sections/SensorsView';
import { AlertsView } from './sections/AlertsView';
import { InspectionsView } from './sections/InspectionsView';
import { ReportsView } from './sections/ReportsView';
import { SettingsView } from './sections/SettingsView';

export type { SectionName };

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