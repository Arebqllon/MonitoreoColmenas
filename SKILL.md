---
name: smarthive-frontend
description: Diseña, implementa y mantiene el frontend responsive de SmartHive Santa Marta para monitoreo y gestión de apiarios en Next.js, React y TypeScript. Úsala al crear o modificar dashboards, vistas de colmenas, sensores, gráficas, alertas, inspecciones, reportes, navegación o componentes visuales siguiendo los prototipos de escritorio y móvil.
---

# SmartHive Santa Marta — Frontend Design & Development Skill

## 1. Propósito y resultado esperado

Construye una plataforma web clara, confiable y responsive para que el equipo de la Finca Santa Marta pueda supervisar sus colmenas, revisar las condiciones ambientales, identificar dispositivos que dejaron de transmitir y registrar el trabajo del apiario.

La interfaz debe combinar:

- La identidad visual natural, cálida y tecnológica de **SmartHive**.
- El dashboard de escritorio y el dashboard móvil de los prototipos de referencia.
- Los módulos funcionales descritos en la Guía integral de monitoreo de colmenas.
- Los datos reales disponibles en la API y la base de datos, sin inventar métricas ni diagnósticos.

**Prioridad:** fidelidad visual + claridad de datos + usabilidad + accesibilidad + consistencia con la arquitectura existente.

No reconstruyas todo el proyecto ni reemplaces decisiones técnicas existentes sin necesidad. Antes de programar, inspecciona el repositorio y adapta esta skill a sus convenciones reales.

## 2. Contexto técnico conocido

La solución documentada utiliza:

- Next.js con App Router y rutas API en el servidor.
- React y TypeScript para la interfaz.
- PostgreSQL como base de datos.
- Recharts como biblioteca prevista para gráficas.
- EMQX como broker MQTT y MQTTX como cliente de pruebas.
- ESP32, uno por colmena, para leer sensores y publicar telemetría.

En el repositorio mostrado existen o se han empezado a crear archivos como:

```text
app/
  components/
    EnvironmentalChart.tsx
    RecentAlertsCard.tsx
  lib/
    alertas.ts
    db.ts
    validacion.ts
  scripts/
    simular-esp32.ts
  types/
    telemetry.ts
  db/
    schema.sql
  page.tsx
  layout.tsx
```

Esta estructura es una referencia del estado observado, no una orden para mover archivos. Respeta la estructura efectiva del repositorio.

### Antes de modificar el proyecto

1. Lee `AGENTS.md`, `README.md` y cualquier `SKILL.md` aplicable.
2. Inspecciona `package.json`, `tsconfig.json`, `next.config.*`, `app/layout.tsx`, `app/globals.css` y los componentes existentes.
3. Confirma qué paquetes están instalados. No asumas que Recharts, Lucide, Tailwind, SWR o cualquier otra dependencia está disponible solo porque aparezca en un ejemplo.
4. Reutiliza los componentes, estilos, iconos, hooks y patrones existentes cuando sean adecuados.
5. No instales dependencias si la tarea se puede resolver con el stack ya instalado. Si una dependencia nueva es imprescindible, explica por qué y comprueba compatibilidad antes de añadirla.
6. Mantén Auto Save y las modificaciones del usuario intactas; no sobrescribas archivos completos cuando baste un cambio localizado.

## 3. Dirección visual

### Concepto

**“Tecnología al servicio de la apicultura”.** La interfaz debe sentirse natural, profesional, serena y confiable. Usa el lenguaje visual de un panel de monitoreo moderno, con detalles gráficos inspirados en abejas, panales, hojas, flores y paisaje, pero sin convertir el dashboard en una ilustración decorativa.

El diseño debe priorizar la información. Los elementos naturales son acentos visuales, no deben competir con las lecturas ni dificultar la legibilidad.

### Paleta de referencia

Usa estos valores como tokens iniciales y centralizados. Ajusta únicamente si el proyecto ya tiene una paleta establecida o el prototipo visual del repositorio requiere una corrección.

```css
:root {
  --hive-forest: #103b2e;
  --hive-forest-deep: #092d24;
  --hive-green: #218653;
  --hive-green-soft: #e7f4e9;
  --hive-honey: #efad22;
  --hive-honey-soft: #fff2d7;
  --hive-cream: #f7f4eb;
  --hive-surface: #ffffff;
  --hive-mint: #e8f5eb;
  --hive-coral: #fbe7e3;
  --hive-blue: #e5f0ff;
  --hive-blue-strong: #368dce;
  --hive-text: #17231e;
  --hive-muted: #66756d;
  --hive-border: #e6e9e4;
  --hive-danger: #d83434;
  --hive-warning: #e8a11b;
}
```

### Uso semántico del color

- Verde bosque: navegación, marca, títulos principales y estado operativo normal.
- Verde medio: acciones positivas y dispositivos conectados.
- Amarillo miel: colmenas, peso/producción y advertencias que requieren atención.
- Azul: humedad, conectividad secundaria o datos ambientales externos.
- Coral/rojo: alertas críticas y errores reales.
- Crema: fondo general cálido; las superficies de datos deben conservar suficiente contraste.
- Gris verdoso: texto secundario, metadatos, fechas y estados deshabilitados.

No comuniques severidad solo con color: acompaña cada estado con texto y, cuando ayude, un icono.

### Tipografía y superficies

- Usa la tipografía que ya esté configurada en el proyecto. Si no hay una decisión previa, utiliza una sans-serif legible y neutral.
- Títulos cortos, jerarquía tipográfica clara y números destacados en tarjetas KPI.
- Tarjetas claras, bordes suaves, sombras discretas y radios consistentes.
- Evita sombras pesadas, glassmorphism excesivo, degradados intensos, fondos negros dominantes, bordes gruesos y exceso de animaciones.
- No uses texto diminuto en gráficas, tablas o tarjetas.
- Mantén espacios regulares y alineaciones consistentes.

### Iconografía e imágenes

- Usa un único sistema de iconos que ya esté instalado. No mezcles emojis, SVG improvisados y varias bibliotecas en la misma navegación.
- Prefiere iconos reconocibles para colmenas, temperatura, humedad, señal, batería, alertas, inspecciones y reportes.
- Las fotografías de abejas, flores o apiarios se reservan para banners o paneles informativos; no sustituyen datos reales.
- No crees mapas, fotografías, avatares o indicadores de ubicación ficticios como si fueran datos verificados.

## 4. Estructura global de navegación

### Escritorio

Reproduce el patrón del prototipo horizontal:

- Sidebar fija de fondo verde bosque con marca SmartHive en la parte superior.
- Menú vertical con icono y nombre: **Resumen, Colmenas, Sensores, Alertas, Inspecciones, Reportes y Configuración**.
- Elemento activo destacado con fondo miel/oliva y contraste suficiente.
- Franja superior clara con ubicación del apiario, información ambiental disponible, estado general de conexión y perfil de usuario autenticado.
- Área de contenido fluida, con ancho suficiente para dashboards de dos o tres columnas.

La ubicación de referencia es Finca Santa Marta, San Cristóbal, Medellín, aproximadamente 2.500 m s. n. m., según la guía. No inventes coordenadas ni cambies la ubicación por datos del dispositivo del usuario.

### Móvil

Reproduce el patrón vertical del prototipo de teléfono:

- Encabezado compacto con marca/identidad de SmartHive, apiario y perfil.
- Tarjetas KPI reorganizadas en dos columnas cuando el ancho no permita cuatro.
- Navegación inferior persistente con cinco accesos: **Inicio, Colmenas, Reportes, Alertas y Más**.
- Dentro de “Más” deben quedar accesibles Sensores, Inspecciones y Configuración.
- Evita scroll horizontal de toda la página. Las tablas amplias se convierten en tarjetas, filas resumidas o vistas con desplazamiento horizontal contenido.
- Respeta safe areas, controles táctiles amplios y separación suficiente entre elementos.

La navegación debe conservar el mismo destino, etiquetas y estados activos en todos los tamaños de pantalla.

## 5. Dashboard de Resumen

El dashboard es la vista principal y debe seguir la composición de los dos prototipos.

### Encabezado

- Saludo contextual con el nombre real del usuario autenticado, si está disponible.
- Texto secundario como “Aquí tienes el resumen del estado de tu apiario”.
- Selector de periodo para las gráficas: últimas 24 horas, 7 días y 30 días.
- Estado de la última actualización de datos.

### Tarjetas KPI

Mostrar hasta cuatro indicadores prioritarios:

1. **Colmenas registradas:** total de colmenas configuradas.
2. **Dispositivos conectados / activos:** cantidad que ha reportado dentro del intervalo de comunicación establecido, frente al total.
3. **Temperatura promedio interna:** valor calculado a partir de lecturas válidas y recientes.
4. **Humedad promedio interna:** valor calculado a partir de lecturas válidas y recientes.

No uses los valores que aparecen dibujados en el prototipo (por ejemplo, 24 colmenas, 21/24, 34.5 °C y 64 %) como datos productivos. Son cifras de referencia visual. En producción, consulta los datos reales; en una demo, identifica claramente los datos como simulados.

### Banner de estado del apiario

Incluye una franja horizontal verde con:

- Estado general agregado y comprensible.
- Resumen breve como “Operación normal” solo cuando los datos lo respalden.
- Ilustración discreta de abeja/paisaje, opcional.

No declares que el apiario está “todo en funcionamiento” si hay colmenas sin datos, fallos de sensores o alertas abiertas.

### Comportamiento ambiental

- Gráfica temporal de temperatura interna y humedad interna, con leyenda clara y unidades.
- Cuando aporte valor y existan datos, permite comparar temperatura/humedad externas.
- Selector de periodos 24 h, 7 días y 30 días.
- Tooltip con fecha/hora exacta y valores.
- Ejes y escalas legibles. No mezcles variables con unidades distintas en el mismo eje sin indicarlo.
- Señala huecos de telemetría como huecos; no rellenes los datos ausentes con líneas que sugieran mediciones.
- Muestra un estado vacío si no existen lecturas para el periodo elegido.

La guía propone React + Recharts. Utiliza Recharts si está instalado y ya encaja en el proyecto; de lo contrario, conserva la biblioteca actual o solicita la decisión antes de introducir otra.

### Estado de salud del apiario

Cuando existan datos suficientes, presenta un resumen visual de colmenas sin incidencias, que requieren revisión y sin conexión. Un gráfico de dona puede representar la distribución, pero siempre debe acompañarse de cantidades y etiquetas. La proporción visual no debe interpretarse como diagnóstico biológico.

### Panel inferior de resumen

En escritorio, sigue la composición de tarjetas del prototipo:

- **Mis colmenas:** lista resumida con código, conectividad, temperatura, humedad y acceso al detalle.
- **Ubicación del apiario:** mapa solo si existen coordenadas o un proveedor configurado; no dibujes ubicaciones de colmenas inventadas.
- **Alertas recientes:** últimas alertas de colmena con severidad y antigüedad.
- **Últimas inspecciones:** fecha, colmena, tipo y observaciones resumidas.
- **Reportes y estadísticas:** acceso a reportes e indicadores históricos.
- Banner informativo de apicultura/conservación, secundario a la información operativa.

En móvil, reordena estos paneles en una sola columna, manteniendo primero estado, lecturas y alertas.

## 6. Módulos de producto

### 6.1 Colmenas

Objetivo: administrar e identificar todas las colmenas del apiario.

Incluye:

- Listado o cuadrícula con código único (ej.: C01, C02), estado de dispositivo y última lectura.
- Búsqueda por código y filtros por estado.
- Indicadores disponibles: temperatura interna, humedad interna, peso, batería y señal.
- Acceso a una ficha de detalle por colmena.
- En el detalle: identificación, fecha de instalación, tipo, estado de colonia (si está registrado), sensores, tendencias e historial.
- Acciones de registro/edición solo si la API y los permisos las soportan.

No supongas que todas las colmenas tienen sensor de peso instalado. El peso está contemplado para una fase posterior en la guía.

### 6.2 Sensores

Objetivo: ayudar a reconocer qué está midiendo cada dispositivo y detectar fallos de telemetría.

Sensores contemplados en la guía:

- DS18B20: temperatura de la cámara de cría.
- SHT31: humedad interna.
- BME280: temperatura, humedad y presión exteriores.
- Divisor de voltaje/ADC1: voltaje de batería.
- Cuatro celdas de carga + HX711: peso de colmena, fase posterior.

La lluvia, el viento, la luz, el sonido y el procesamiento de imagen son ampliaciones o elementos pendientes; no los presentes como capacidades ya integradas.

En la interfaz, diferencia “sin dato”, “sensor no instalado”, “lectura inválida” y “dispositivo sin comunicación”. No son el mismo estado.

### 6.3 Alertas

Objetivo: priorizar situaciones que requieren revisión y permitir dar seguimiento.

Las alertas de colmena pueden relacionarse con:

- Temperatura interna fuera del umbral validado.
- Humedad fuera del rango o desviación relevante de la línea base.
- Dispositivo que lleva demasiado tiempo sin transmitir.
- Batería baja.
- Cambios de peso o tendencias que requieren revisión, cuando el sensor esté implementado.

Cada alerta debe presentar, si los datos existen:

- Colmena afectada.
- Tipo de alerta.
- Valor y unidad observados.
- Fecha/hora de creación y última actualización.
- Estado de seguimiento.
- Origen o explicación disponible.
- Acción contextual: abrir ficha, consultar historial o marcar/cerrar si el backend lo permite.

Estados descritos en la guía para `alertas`: `preliminar`, `confirmada`, `notificada` y `cerrada`. Usa etiquetas legibles en español en la interfaz, conservando los valores de API en el modelo.

**No mezcles alertas de colmena con alarmas EMQX.** Son entidades diferentes:

- `alertas`: condiciones de las colmenas, como temperatura fuera de rango o batería baja.
- `alarmas_emqx`: problemas de la infraestructura del broker, conectores o mensajería.

Si se muestra salud técnica de EMQX, colócala en un panel de sistema/infraestructura separado. No la cuentes como alerta biológica de una colmena.

No generes alertas duplicadas en la interfaz. Respeta la identidad/estado persistido por backend y muestra el seguimiento que entrega la API.

### 6.4 Inspecciones

Objetivo: integrar las observaciones manuales del apicultor con las lecturas de sensores.

La interfaz debe permitir, sujeto a los endpoints disponibles:

- Consultar el historial de inspecciones.
- Registrar fecha, colmena, tipo de revisión, observaciones y responsable.
- Consultar hallazgos y novedades.
- Relacionar una inspección con alertas o cambios ambientales cercanos, sin afirmar causalidad.

Este registro manual es clave: los datos de sensores deben poder compararse con lo que el apicultor encontró realmente.

### 6.5 Reportes

Objetivo: visualizar y exportar análisis por colmena y por periodo.

Considera:

- Tendencias de temperatura y humedad.
- Comparación entre colmenas.
- Historial de peso cuando exista.
- Resumen de alertas e inspecciones.
- Evolución por día, semana y mes.
- Informes mensuales.

Incluye filtros explícitos de periodo y colmena. No presentes un cálculo como “producción de miel” si no existe un dato de cosecha registrado; el peso total de la colmena no equivale automáticamente a producción de miel.

### 6.6 Configuración

Abarca opciones soportadas por el backend, por ejemplo:

- Datos del apiario.
- Preferencias del usuario.
- Umbrales de alerta, solo si el sistema permite administrarlos y con permisos adecuados.
- Gestión de dispositivos o credenciales, únicamente en una vista protegida y nunca exponiendo claves.

No muestres tokens, contraseñas MQTT, claves API ni variables de entorno.

## 7. Contrato de datos y visualización

La guía documenta que el ESP32 envía una lectura aproximadamente cada 15 minutos. Cada mensaje puede contener:

```ts
export interface Telemetry {
  colmena: string;
  creada_en: string;
  temp_int: number | null;
  hum_int: number | null;
  peso_kg: number | null;
  temp_ext: number | null;
  hum_ext: number | null;
  presion_hpa: number | null;
  bateria_v: number | null;
  rssi_dbm: number | null;
}
```

Ajusta esta interfaz a los nombres y tipos que realmente devuelva el repositorio/API. `creada_en` es añadida por el servidor; verifica el contrato antes de asumir que viene directamente en el payload del ESP32.

### Significado de campos

| Campo | Unidad | Representación |
|---|---:|---|
| `temp_int` | °C | Temperatura interna/cámara de cría |
| `hum_int` | % | Humedad interna |
| `peso_kg` | kg | Peso de colmena, si el sensor está instalado |
| `temp_ext` | °C | Temperatura exterior |
| `hum_ext` | % | Humedad exterior |
| `presion_hpa` | hPa | Presión exterior |
| `bateria_v` | V | Voltaje de batería |
| `rssi_dbm` | dBm | Intensidad de señal WiFi |

La guía indica rangos de validación API, entre ellos: temperatura interna -10 a 60 °C, humedad 0 a 100 %, peso 0 a 200 kg, temperatura externa -10 a 50 °C, presión 650 a 850 hPa, batería 2,8 a 4,4 V y RSSI -100 a 0 dBm. **Son rangos de validación de datos, no umbrales de salud de la colonia.** No reutilices automáticamente esos rangos para pintar estados críticos.

### Formato de presentación

- Temperatura: `34,8 °C` o el formato numérico del producto, siempre con unidad.
- Humedad: `64 %`.
- Peso: `41,85 kg`.
- Voltaje: `4,06 V`.
- Señal: `-67 dBm`.
- Fecha: formato local español (Colombia) y zona horaria configurada por el producto.
- Valor ausente: “Sin dato” o “No disponible”, nunca `0` salvo que el valor realmente sea cero.

Muestra la hora de la última lectura. Un dato antiguo no debe mostrarse visualmente como si fuera actual.

### Cadencia y actualización

- El ESP32 publica normalmente cada 15 minutos según la guía.
- La muestra de implementación de frontend consulta la API cada 60 segundos.
- Indica “Última lectura” y “Última actualización” por separado cuando no sean el mismo instante.
- Calcula conectividad a partir de la última telemetría y del criterio de tiempo definido por backend; no deduzcas conexión por la presencia de una sesión MQTT.
- No confundas ausencia de nuevas lecturas entre ciclos normales con una desconexión.

### Actualización en vivo

La guía plantea que el navegador puede suscribirse a EMQX mediante MQTT sobre WebSocket con permisos de solo lectura, mientras que el historial se consulta desde la API. Implementa este patrón únicamente si el repositorio tiene la conexión, configuración y permisos preparados.

- El navegador nunca debe publicar lecturas de sensores.
- No expongas credenciales de dispositivos ni claves privadas.
- Si la suscripción no existe, usa el mecanismo HTTP/API de consulta ya implementado.
- Maneja reconexión, desconexión, carga inicial y errores de suscripción.
- La interfaz debe seguir siendo útil aunque no esté disponible el canal en vivo.

## 8. Umbrales y honestidad de los datos

La guía deja claro que los umbrales de alerta se deben validar con el apicultor o un especialista según tipo de abeja, colonia, posición del sensor y ambiente.

Reglas obligatorias:

1. No inventes umbrales clínicos o apícolas para colorear tarjetas.
2. No declares que una colonia está sana, enferma o diagnosticada únicamente a partir de temperatura y humedad.
3. No presentes los indicadores decorativos del prototipo como valores en producción.
4. No rellenes lecturas ausentes con estimaciones o interpolaciones sin indicarlo.
5. Distingue claramente datos reales, datos de demostración y datos simulados.
6. Cuando exista incertidumbre, usa un texto neutral: “Requiere revisión”, “Lectura fuera del umbral configurado” o “Sin datos recientes”.
7. La IA y el procesamiento de imágenes son capacidades futuras/pendientes; no diseñes una pantalla como si ya hubiera diagnóstico automático validado.

## 9. Estados de interfaz obligatorios

Cada vista que dependa de datos asíncronos debe contemplar:

- **Carga:** skeletons o indicador discreto, conservando la estructura de la página.
- **Éxito:** datos con fecha/hora de actualización.
- **Vacío:** explicación y acción útil, por ejemplo seleccionar otro periodo o revisar si hay dispositivos instalados.
- **Error:** mensaje comprensible, opción de reintento y sin ocultar el fallo.
- **Parcial:** mostrar campos disponibles y marcar los faltantes individualmente.
- **Desactualizado:** indicar que la última lectura supera la ventana esperada.
- **Sin conexión:** diferenciar fallo del navegador/API de un dispositivo que no transmite.

Evita pantallas en blanco, `undefined`, `NaN`, `Invalid Date`, errores crudos del servidor o datos `null` convertidos silenciosamente en cero.

## 10. Componentes recomendados

Reutiliza o crea componentes pequeños con una responsabilidad clara. Adapta nombres y carpetas a la arquitectura real.

```text
components/
  layout/
    AppSidebar.tsx
    MobileBottomNav.tsx
    TopBar.tsx
    PageHeader.tsx
  dashboard/
    MetricCard.tsx
    ApiaryStatusBanner.tsx
    EnvironmentalChart.tsx
    HiveHealthSummary.tsx
    HiveOverviewList.tsx
    ApiaryMapCard.tsx
    RecentAlertsCard.tsx
    RecentInspectionsCard.tsx
    ReportsSummaryCard.tsx
  hives/
    HiveCard.tsx
    HiveStatusBadge.tsx
    HiveFilters.tsx
    HiveTelemetryPanel.tsx
  alerts/
    AlertCard.tsx
    AlertStatusBadge.tsx
    AlertFilters.tsx
  shared/
    EmptyState.tsx
    ErrorState.tsx
    LoadingState.tsx
    LastUpdated.tsx
    StatusBadge.tsx
```

No es obligatorio crear todos los archivos de una vez. Mantén la página legible y evita un componente monolítico que contenga navegación, consultas, gráficas y todas las tarjetas.

## 11. Responsive design

Diseña mobile-first y valida al menos tres rangos:

- Móvil: 320–767 px.
- Tablet: 768–1023 px.
- Escritorio: 1024 px en adelante.

### Comportamiento esperado

- Escritorio: sidebar persistente; KPI en cuatro columnas; gráficas y panel de salud en dos columnas; listas/mapa/alertas en una cuadrícula equilibrada.
- Tablet: sidebar colapsable o navegación compacta; KPI en dos columnas; paneles en dos columnas cuando haya espacio.
- Móvil: barra superior compacta; KPI en dos columnas; banner de estado; gráfica a ancho completo; paneles apilados; barra inferior persistente.

No reduzcas toda la interfaz de escritorio hasta hacerla caber. Reordena, simplifica y prioriza la información.

## 12. Accesibilidad y experiencia de uso

- Usa landmarks semánticos (`header`, `nav`, `main`, `section`) y jerarquía de encabezados coherente.
- Todos los controles deben tener nombre accesible y foco visible.
- No dependas solo del color para indicar conectado, advertencia o crítico.
- Mantén contraste suficiente entre texto, tarjetas y estados.
- Las gráficas deben tener título, leyenda, unidades y alternativa textual/resumen cuando corresponda.
- Los botones deben tener áreas táctiles cómodas y estados hover/focus/disabled.
- Respeta `prefers-reduced-motion`; las animaciones son breves y funcionales.
- No uses animaciones constantes para llamar la atención sobre datos normales.

## 13. Calidad de implementación

- TypeScript estricto: define tipos para props, respuestas API y estados; evita `any`.
- Componentes cliente solo cuando se necesiten estado, efectos o interacción del navegador.
- Separa fetch/normalización de datos de la presentación visual.
- Centraliza formateadores de fecha, hora y unidades.
- Maneja errores de red y respuestas HTTP no exitosas.
- Evita duplicar lógica de conectividad, severidad o normalización en cada tarjeta.
- No pongas secretos en componentes cliente ni variables `NEXT_PUBLIC_*` salvo que sean públicas por diseño.
- Usa listas con `key` estable y evita warnings de React.
- Limpia timers, suscripciones y listeners al desmontar componentes.
- Evita renders innecesarios en gráficas con series extensas; limita el rango o agrega muestreo si procede.
- Conserva el layout compartido y no dupliques sidebar/topbar en cada página.
- No introduzcas dependencias visuales o utilitarias sin revisar `package.json`.

## 14. Cómo trabajar ante una tarea frontend

Sigue este ciclo:

1. **Entender:** identifica página, usuario, acción principal y estado de datos que debe resolver la tarea.
2. **Inspeccionar:** revisa archivos existentes, rutas, tipos, API y estilos antes de editar.
3. **Mapear datos:** relaciona cada elemento visual con un campo real o marca explícitamente que falta backend.
4. **Planear:** define estructura, estados responsive y componentes que se reutilizarán.
5. **Implementar:** realiza cambios localizados y consistentes con el prototipo.
6. **Verificar:** ejecuta los scripts disponibles de lint, typecheck, test y build. Si uno no existe, indícalo; no afirmes que pasó.
7. **Revisar visualmente:** prueba desktop y móvil, estados vacíos, datos faltantes y errores.
8. **Entregar:** resume archivos modificados, decisiones, comandos ejecutados y pendientes reales.

### Si el diseño y los datos parecen contradecirse

Los datos reales y el contrato de API tienen prioridad sobre los números ficticios del prototipo. Conserva la composición visual, pero representa correctamente la información disponible. Si una métrica no existe, omítela o muestra “Sin dato”; no inventes una fuente.

### Si la tarea pide solo estilo

No cambies el contrato API, modelos, esquema SQL ni reglas de negocio. Modifica únicamente componentes y estilos necesarios.

### Si la tarea pide funcionalidad

No simules una acción como si estuviera conectada. Comprueba primero el endpoint, permisos y persistencia. Si backend aún no existe, deja el estado de interfaz preparado y documenta explícitamente lo que falta.

## 15. Criterios de aceptación visual y funcional

Antes de dar una tarea por terminada, comprueba:

- [ ] El resultado conserva la identidad SmartHive: verde bosque, miel, crema y superficies claras.
- [ ] La jerarquía del dashboard coincide con los prototipos de escritorio y móvil.
- [ ] En escritorio se ve correctamente la sidebar, topbar, KPI, gráficas y paneles secundarios.
- [ ] En móvil existe navegación inferior y el contenido no desborda horizontalmente.
- [ ] Las etiquetas, números y unidades son legibles.
- [ ] Los KPI se calculan con datos reales y no con cifras del mockup.
- [ ] Se muestran fecha/hora de última lectura y estados de datos antiguos.
- [ ] Una lectura ausente no se representa como cero.
- [ ] Alertas de colmena y alarmas de EMQX permanecen separadas.
- [ ] Los umbrales se obtienen de configuración validada; no se inventan.
- [ ] Se contemplan carga, error, vacío, datos parciales y desconexión.
- [ ] No se exponen secretos ni credenciales.
- [ ] No se afirma que existe diagnóstico por IA o procesamiento de imagen integrado.
- [ ] TypeScript, lint y build se han verificado con los scripts disponibles.

## 16. Referencias del proyecto

Esta skill se construyó a partir de:

- Los prototipos visuales proporcionados: dashboard móvil y dashboard web de SmartHive Santa Marta.
- **Guía integral de monitoreo tecnológico de colmenas — Finca Santa Marta**, versión integrada v2, 15 de diciembre de 2026.
  - Sección 3, página 3: módulos de monitoreo, alertas, gestión de apiarios y análisis; límites sobre IA y diagnóstico.
  - Sección 4, página 4: stack adoptado (Next.js, React, PostgreSQL, Recharts).
  - Secciones 12 y 15, páginas 12 y 15: formato de lecturas, consulta API y ejemplo de gráfica React.
  - Sección 16, páginas 16–18: EMQX, MQTTX, separación de alertas de colmena y alarmas del broker.

Los valores numéricos que aparecen en los prototipos son ilustrativos salvo que la API confirme lo contrario. Las decisiones técnicas pendientes de la guía deben seguir marcándose como pendientes hasta que el equipo las valide.
