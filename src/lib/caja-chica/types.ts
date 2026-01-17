// Tipos para Caja Chica Digital

export type EstadoPeriodo = "abierto" | "cerrado";
export type EstadoVale = "pendiente" | "aprobado" | "comprobado" | "cerrado" | "cancelado";

// Periodo
export interface Periodo {
  id: string;
  mes: number;
  anio: number;
  saldo_inicial: number;
  saldo_final: number | null;
  estado: EstadoPeriodo;
  created_at: string;
  updated_at: string;
}

export interface CrearPeriodoInput {
  mes: number;
  anio: number;
  saldo_inicial: number;
}

// Clasificacion
export interface Clasificacion {
  id: string;
  nombre: string;
  activa: boolean;
  created_at: string;
}

// Movimiento
export interface Movimiento {
  id: string;
  periodo_id: string;
  fecha: string;
  tipo: string;
  clasificacion_id: string;
  concepto: string;
  ingreso: number | null;
  egreso: number | null;
  saldo_acumulado: number;
  vale_id: string | null;
  created_at: string;
}

export interface MovimientoConClasificacion extends Movimiento {
  clasificacion: Clasificacion;
}

export interface CrearMovimientoInput {
  periodo_id: string;
  fecha: string;
  clasificacion_id: string;
  concepto: string;
  ingreso?: number | null;
  egreso?: number | null;
}

// Vale
export interface Vale {
  id: string;
  numero_vale: number;
  fecha_solicitud: string;
  concepto: string;
  monto_solicitado: number;
  solicitante: string;
  receptor: string | null;
  estado: EstadoVale;
  fecha_aprobacion: string | null;
  fecha_comprobacion: string | null;
  fecha_cierre: string | null;
  fecha_cancelacion: string | null;
  comprobante_url: string | null;
  notas: string | null;
  motivo_cancelacion: string | null;
  movimiento_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface CrearValeInput {
  fecha_solicitud: string;
  concepto: string;
  monto_solicitado: number;
  solicitante: string;
  notas?: string;
}

export interface AprobarValeInput {
  vale_id: string;
  receptor: string;
  periodo_id: string;
  clasificacion_id: string;
}

// Resumen Dashboard
export interface ResumenCajaChica {
  saldoActual: number;
  totalIngresos: number;
  totalEgresos: number;
  valesPendientes: number;
  periodoActual: Periodo | null;
}

// Filtros
export interface FiltrosMovimientos {
  fecha_desde?: string;
  fecha_hasta?: string;
  clasificacion_id?: string;
  concepto?: string;
}

export interface FiltrosVales {
  estado?: EstadoVale;
  fecha_desde?: string;
  fecha_hasta?: string;
  solicitante?: string;
}
