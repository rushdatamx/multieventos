import { obtenerPeriodoActual, obtenerMovimientos, obtenerClasificaciones } from "@/lib/caja-chica/actions";
import { MovimientosTable } from "../components/movimientos-table";
import { MovimientoForm } from "../components/movimiento-form";
import { ExportExcel } from "../components/export-excel";
import { Receipt, AlertCircle } from "lucide-react";
import { getNombreMes, formatMoney } from "@/lib/caja-chica/utils";
import Link from "next/link";

export default async function MovimientosPage() {
  const periodoActual = await obtenerPeriodoActual();
  const clasificaciones = await obtenerClasificaciones();
  const movimientos = periodoActual
    ? await obtenerMovimientos(periodoActual.id)
    : [];

  // Calcular totales
  const totalIngresos = movimientos.reduce((sum, m) => sum + (m.ingreso || 0), 0);
  const totalEgresos = movimientos.reduce((sum, m) => sum + (m.egreso || 0), 0);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
            <Receipt className="h-5 w-5 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Movimientos</h1>
            {periodoActual ? (
              <p className="text-sm text-gray-500">
                {getNombreMes(periodoActual.mes)} {periodoActual.anio}
              </p>
            ) : (
              <p className="text-sm text-orange-600">Sin periodo activo</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <ExportExcel movimientos={movimientos} periodo={periodoActual} />
          <MovimientoForm periodoActual={periodoActual} clasificaciones={clasificaciones} />
        </div>
      </div>

      {/* Warning if no period */}
      {!periodoActual && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5" />
          <div>
            <p className="text-sm text-orange-800 font-medium">No hay periodo activo</p>
            <p className="text-sm text-orange-700 mt-1">
              Debes{" "}
              <Link href="/dashboard/caja-chica/periodos" className="underline font-medium">
                crear un periodo
              </Link>{" "}
              antes de registrar movimientos.
            </p>
          </div>
        </div>
      )}

      {/* Summary cards */}
      {periodoActual && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white border rounded-lg p-4">
            <p className="text-sm text-gray-500">Saldo Inicial</p>
            <p className="text-xl font-bold text-gray-900">
              {formatMoney(periodoActual.saldo_inicial)}
            </p>
          </div>
          <div className="bg-white border rounded-lg p-4">
            <p className="text-sm text-gray-500">Total Ingresos</p>
            <p className="text-xl font-bold text-green-600">
              {formatMoney(totalIngresos)}
            </p>
          </div>
          <div className="bg-white border rounded-lg p-4">
            <p className="text-sm text-gray-500">Total Egresos</p>
            <p className="text-xl font-bold text-red-600">
              {formatMoney(totalEgresos)}
            </p>
          </div>
          <div className="bg-white border rounded-lg p-4">
            <p className="text-sm text-gray-500">Saldo Actual</p>
            <p className="text-xl font-bold text-blue-600">
              {formatMoney(
                movimientos.length > 0
                  ? movimientos[0].saldo_acumulado
                  : periodoActual.saldo_inicial
              )}
            </p>
          </div>
        </div>
      )}

      {/* Table */}
      <MovimientosTable movimientos={movimientos} />
    </div>
  );
}
