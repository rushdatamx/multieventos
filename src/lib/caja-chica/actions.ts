"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import {
  Periodo,
  Movimiento,
  Vale,
  Clasificacion,
  CrearPeriodoInput,
  CrearMovimientoInput,
  CrearValeInput,
  AprobarValeInput,
  ResumenCajaChica,
  MovimientoConClasificacion,
} from "./types";

// ==================== PERIODOS ====================

export async function obtenerPeriodos(): Promise<Periodo[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("caja_chica_periodos")
    .select("*")
    .order("anio", { ascending: false })
    .order("mes", { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function obtenerPeriodoActual(): Promise<Periodo | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("caja_chica_periodos")
    .select("*")
    .eq("estado", "abierto")
    .order("anio", { ascending: false })
    .order("mes", { ascending: false })
    .limit(1)
    .single();

  if (error && error.code !== "PGRST116") throw new Error(error.message);
  return data || null;
}

export async function crearPeriodo(input: CrearPeriodoInput): Promise<Periodo> {
  const supabase = await createClient();

  // Verificar que no exista un periodo con el mismo mes/año
  const { data: existente } = await supabase
    .from("caja_chica_periodos")
    .select("id")
    .eq("mes", input.mes)
    .eq("anio", input.anio)
    .single();

  if (existente) {
    throw new Error(`Ya existe un periodo para ${input.mes}/${input.anio}`);
  }

  const { data, error } = await supabase
    .from("caja_chica_periodos")
    .insert({
      mes: input.mes,
      anio: input.anio,
      saldo_inicial: input.saldo_inicial,
      estado: "abierto",
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/caja-chica");
  return data;
}

export async function cerrarPeriodo(periodoId: string): Promise<Periodo> {
  const supabase = await createClient();

  // Obtener el último saldo del periodo
  const { data: ultimoMovimiento } = await supabase
    .from("caja_chica_movimientos")
    .select("saldo_acumulado")
    .eq("periodo_id", periodoId)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  // Si no hay movimientos, usar el saldo inicial
  let saldoFinal = 0;
  if (ultimoMovimiento) {
    saldoFinal = ultimoMovimiento.saldo_acumulado;
  } else {
    const { data: periodo } = await supabase
      .from("caja_chica_periodos")
      .select("saldo_inicial")
      .eq("id", periodoId)
      .single();
    saldoFinal = periodo?.saldo_inicial || 0;
  }

  const { data, error } = await supabase
    .from("caja_chica_periodos")
    .update({
      estado: "cerrado",
      saldo_final: saldoFinal,
    })
    .eq("id", periodoId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/caja-chica");
  return data;
}

// ==================== CLASIFICACIONES ====================

export async function obtenerClasificaciones(): Promise<Clasificacion[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("caja_chica_clasificaciones")
    .select("*")
    .eq("activa", true)
    .order("nombre");

  if (error) throw new Error(error.message);
  return data || [];
}

export async function crearClasificacion(nombre: string): Promise<Clasificacion> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("caja_chica_clasificaciones")
    .insert({ nombre: nombre.toUpperCase() })
    .select()
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/caja-chica");
  return data;
}

// ==================== MOVIMIENTOS ====================

export async function obtenerMovimientos(periodoId: string): Promise<MovimientoConClasificacion[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("caja_chica_movimientos")
    .select(`
      *,
      clasificacion:caja_chica_clasificaciones(*)
    `)
    .eq("periodo_id", periodoId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function crearMovimiento(input: CrearMovimientoInput): Promise<Movimiento> {
  const supabase = await createClient();

  // Generar código tipo
  const { data: codigoData } = await supabase.rpc("generar_codigo_tipo");
  const tipo = codigoData || "MUL-00";

  // Calcular saldo acumulado
  const { data: saldoData } = await supabase.rpc("calcular_saldo_acumulado", {
    p_periodo_id: input.periodo_id,
    p_ingreso: input.ingreso || null,
    p_egreso: input.egreso || null,
  });
  const saldoAcumulado = saldoData || 0;

  const { data, error } = await supabase
    .from("caja_chica_movimientos")
    .insert({
      periodo_id: input.periodo_id,
      fecha: input.fecha,
      tipo,
      clasificacion_id: input.clasificacion_id,
      concepto: input.concepto,
      ingreso: input.ingreso || null,
      egreso: input.egreso || null,
      saldo_acumulado: saldoAcumulado,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/caja-chica");
  return data;
}

export async function eliminarMovimiento(movimientoId: string): Promise<void> {
  const supabase = await createClient();
  const { error } = await supabase
    .from("caja_chica_movimientos")
    .delete()
    .eq("id", movimientoId);

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/caja-chica");
}

// ==================== VALES ====================

export async function obtenerVales(): Promise<Vale[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vales_provisionales")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function obtenerVale(valeId: string): Promise<Vale | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vales_provisionales")
    .select("*")
    .eq("id", valeId)
    .single();

  if (error && error.code !== "PGRST116") throw new Error(error.message);
  return data || null;
}

export async function obtenerValesPendientes(): Promise<Vale[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vales_provisionales")
    .select("*")
    .eq("estado", "pendiente")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data || [];
}

export async function crearVale(input: CrearValeInput): Promise<Vale> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vales_provisionales")
    .insert({
      fecha_solicitud: input.fecha_solicitud,
      concepto: input.concepto,
      monto_solicitado: input.monto_solicitado,
      solicitante: input.solicitante,
      notas: input.notas || null,
      estado: "pendiente",
    })
    .select()
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/caja-chica");
  return data;
}

export async function aprobarVale(input: AprobarValeInput): Promise<Vale> {
  const supabase = await createClient();

  // Obtener el vale
  const { data: vale, error: valeError } = await supabase
    .from("vales_provisionales")
    .select("*")
    .eq("id", input.vale_id)
    .single();

  if (valeError || !vale) throw new Error("Vale no encontrado");
  if (vale.estado !== "pendiente") throw new Error("El vale ya no está pendiente");

  // Actualizar el vale
  const { data: valeActualizado, error: updateError } = await supabase
    .from("vales_provisionales")
    .update({
      estado: "aprobado",
      receptor: input.receptor,
      fecha_aprobacion: new Date().toISOString(),
    })
    .eq("id", input.vale_id)
    .select()
    .single();

  if (updateError) throw new Error(updateError.message);

  // Crear el movimiento de egreso automáticamente
  const { data: codigoData } = await supabase.rpc("generar_codigo_tipo");
  const tipo = codigoData || "MUL-00";

  const { data: saldoData } = await supabase.rpc("calcular_saldo_acumulado", {
    p_periodo_id: input.periodo_id,
    p_ingreso: null,
    p_egreso: vale.monto_solicitado,
  });

  await supabase.from("caja_chica_movimientos").insert({
    periodo_id: input.periodo_id,
    fecha: new Date().toISOString().split("T")[0],
    tipo,
    clasificacion_id: input.clasificacion_id,
    concepto: `VALE #${vale.numero_vale} - ${vale.concepto}`,
    ingreso: null,
    egreso: vale.monto_solicitado,
    saldo_acumulado: saldoData || 0,
    vale_id: input.vale_id,
  });

  revalidatePath("/dashboard/caja-chica");
  return valeActualizado;
}

export async function comprobarVale(valeId: string, comprobanteUrl: string): Promise<Vale> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vales_provisionales")
    .update({
      estado: "comprobado",
      comprobante_url: comprobanteUrl,
      fecha_comprobacion: new Date().toISOString(),
    })
    .eq("id", valeId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/caja-chica");
  return data;
}

export async function cerrarVale(valeId: string): Promise<Vale> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vales_provisionales")
    .update({
      estado: "cerrado",
      fecha_cierre: new Date().toISOString(),
    })
    .eq("id", valeId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/caja-chica");
  return data;
}

export async function cancelarVale(valeId: string, motivo: string): Promise<Vale> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("vales_provisionales")
    .update({
      estado: "cancelado",
      motivo_cancelacion: motivo,
      fecha_cancelacion: new Date().toISOString(),
    })
    .eq("id", valeId)
    .select()
    .single();

  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/caja-chica");
  return data;
}

// ==================== RESUMEN ====================

export async function obtenerResumen(): Promise<ResumenCajaChica> {
  const supabase = await createClient();

  // Obtener periodo actual
  const periodoActual = await obtenerPeriodoActual();

  if (!periodoActual) {
    return {
      saldoActual: 0,
      totalIngresos: 0,
      totalEgresos: 0,
      valesPendientes: 0,
      periodoActual: null,
    };
  }

  // Obtener totales del periodo
  const { data: movimientos } = await supabase
    .from("caja_chica_movimientos")
    .select("ingreso, egreso, saldo_acumulado")
    .eq("periodo_id", periodoActual.id);

  const totalIngresos = movimientos?.reduce((sum, m) => sum + (m.ingreso || 0), 0) || 0;
  const totalEgresos = movimientos?.reduce((sum, m) => sum + (m.egreso || 0), 0) || 0;

  // Saldo actual (último saldo o saldo inicial)
  const { data: ultimoMov } = await supabase
    .from("caja_chica_movimientos")
    .select("saldo_acumulado")
    .eq("periodo_id", periodoActual.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  const saldoActual = ultimoMov?.saldo_acumulado ?? periodoActual.saldo_inicial;

  // Contar vales pendientes
  const { count: valesPendientes } = await supabase
    .from("vales_provisionales")
    .select("*", { count: "exact", head: true })
    .eq("estado", "pendiente");

  return {
    saldoActual,
    totalIngresos,
    totalEgresos,
    valesPendientes: valesPendientes || 0,
    periodoActual,
  };
}

// ==================== STORAGE ====================

export async function subirComprobante(file: File, valeId: string): Promise<string> {
  const supabase = await createClient();

  const fileExt = file.name.split(".").pop();
  const fileName = `${valeId}-${Date.now()}.${fileExt}`;
  const filePath = `vales/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from("comprobantes")
    .upload(filePath, file);

  if (uploadError) throw new Error(uploadError.message);

  const { data: urlData } = supabase.storage
    .from("comprobantes")
    .getPublicUrl(filePath);

  return urlData.publicUrl;
}
