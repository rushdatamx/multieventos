// Utilidades para Caja Chica Digital

import { EstadoVale, EstadoPeriodo } from "./types";

// Formatear dinero en MXN
export function formatMoney(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return "$0.00";
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
  }).format(amount);
}

// Formatear fecha corta (15 ene 2026)
export function formatDate(date: string | Date | null): string {
  if (!date) return "-";
  return new Intl.DateTimeFormat("es-MX", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

// Formatear fecha larga (15 de enero de 2026)
export function formatDateLong(date: string | Date | null): string {
  if (!date) return "-";
  return new Intl.DateTimeFormat("es-MX", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

// Formatear fecha para input (2026-01-15)
export function formatDateInput(date: string | Date | null): string {
  if (!date) return "";
  const d = new Date(date);
  return d.toISOString().split("T")[0];
}

// Obtener nombre del mes
export function getNombreMes(mes: number): string {
  const meses = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];
  return meses[mes - 1] || "";
}

// Obtener nombre corto del mes
export function getNombreMesCorto(mes: number): string {
  const meses = [
    "Ene", "Feb", "Mar", "Abr", "May", "Jun",
    "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"
  ];
  return meses[mes - 1] || "";
}

// Configuración de estados de vale
export const estadoValeConfig: Record<EstadoVale, { color: string; label: string; bgColor: string }> = {
  pendiente: {
    color: "text-yellow-700",
    bgColor: "bg-yellow-100",
    label: "Pendiente"
  },
  aprobado: {
    color: "text-blue-700",
    bgColor: "bg-blue-100",
    label: "Aprobado"
  },
  comprobado: {
    color: "text-green-700",
    bgColor: "bg-green-100",
    label: "Comprobado"
  },
  cerrado: {
    color: "text-gray-700",
    bgColor: "bg-gray-100",
    label: "Cerrado"
  },
  cancelado: {
    color: "text-red-700",
    bgColor: "bg-red-100",
    label: "Cancelado"
  },
};

// Configuración de estados de periodo
export const estadoPeriodoConfig: Record<EstadoPeriodo, { color: string; label: string; bgColor: string }> = {
  abierto: {
    color: "text-green-700",
    bgColor: "bg-green-100",
    label: "Abierto"
  },
  cerrado: {
    color: "text-gray-700",
    bgColor: "bg-gray-100",
    label: "Cerrado"
  },
};

// Obtener el mes y año actual
export function getMesAnioActual(): { mes: number; anio: number } {
  const now = new Date();
  return {
    mes: now.getMonth() + 1,
    anio: now.getFullYear(),
  };
}

// Validar que sea un monto válido
export function isValidMonto(value: string | number): boolean {
  const num = typeof value === "string" ? parseFloat(value) : value;
  return !isNaN(num) && num > 0;
}

// Parsear monto de string a número
export function parseMonto(value: string): number {
  const cleaned = value.replace(/[^0-9.]/g, "");
  return parseFloat(cleaned) || 0;
}
