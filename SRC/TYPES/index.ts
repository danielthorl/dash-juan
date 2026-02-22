export type TipoIncidente = 'incidente_funcional' | 'requerimiento_funcional' | 'operativo';

export const TIPOS_INCIDENTE: { value: TipoIncidente; label: string }[] = [
  { value: 'incidente_funcional', label: 'Incidente funcional' },
  { value: 'requerimiento_funcional', label: 'Requerimiento funcional' },
  { value: 'operativo', label: 'Operativo' },
];

export interface IncidenteRequerimiento {
  id: string;
  numeroSolicitud: string;
  nombre: string;
  tipo: TipoIncidente;
  areaImpactada: string;
  capturaValor: string;
  impacto: 'alto' | 'medio' | 'bajo';
  fechaEntrega: string;
  porcentajeAvance: number;
  responsable: string;
  focoEstrategico: string;
  okr: string;
  estado: 'pendiente' | 'en_progreso' | 'completado' | 'retrasado';
}

export interface Entregable {
  id: string;
  nombre: string;
  trimestre: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  responsable: string;
  porcentajeAvance: number;
  fechaCompromiso: string;
}

export interface Proyecto {
  id: string;
  nombre: string;
  responsable: string;
  fechaCompromiso: string;
  focoEstrategico: string;
  okr: string;
  capturaValor: string;
  porcentajeAvance: number;
  trimestre: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  metas: string[];
  entregables: Entregable[];
  estado: 'pendiente' | 'en_progreso' | 'completado' | 'retrasado';
  presupuestoInicial: number;
  presupuestoMensual: number;
  presupuestoAcumulado: number;
}

export interface DocumentoCalidad {
  id: string;
  nombre: string;
  area: string;
  tipo: 'procedimiento' | 'instructivo' | 'flujo';
  estado: 'vigente' | 'en_revision' | 'obsoleto';
  fechaActualizacion: string;
  responsable: string;
}

export interface MejoramientoContinuo {
  id: string;
  nombre: string;
  area: string;
  descripcion: string;
  estado: 'propuesto' | 'en_implementacion' | 'implementado';
  fechaInicio: string;
  porcentajeAvance: number;
}

export interface KPI {
  nombre: string;
  valor: number;
  meta: number;
  unidad: string;
  tendencia: 'up' | 'down' | 'stable';
}

export type Capitulo = 'incidentes' | 'proyectos' | 'calidad';

export const RESPONSABLES_INCIDENTES = [
  'Andrés Darío Romero',
  'Jorge Ivan Rodriguez',
  'Carlos Andrés Tello'
] as const;

export const RESPONSABLE_PROYECTOS = 'Carolina Benavidez';
export const RESPONSABLE_CALIDAD = 'Juan Carlos Tolosa';
