import Link from "next/link";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  FileText,
  Receipt,
  Calendar,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  obtenerResumen,
  obtenerValesPendientes,
  obtenerPeriodos,
  obtenerMovimientos,
} from "@/lib/caja-chica/actions";
import { formatMoney, getNombreMes, estadoValeConfig } from "@/lib/caja-chica/utils";

export default async function CajaChicaPage() {
  const resumen = await obtenerResumen();
  const valesPendientes = await obtenerValesPendientes();
  const periodos = await obtenerPeriodos();

  // Obtener los últimos 5 movimientos del periodo actual
  const ultimosMovimientos = resumen.periodoActual
    ? (await obtenerMovimientos(resumen.periodoActual.id)).slice(0, 5)
    : [];

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Wallet className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Caja Chica Digital</h1>
            <p className="text-sm text-gray-500">
              Resumen y control de gastos
            </p>
          </div>
        </div>
      </div>

      {/* Warning if no period */}
      {!resumen.periodoActual && (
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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white border rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
              <Wallet className="h-5 w-5 text-blue-600" />
            </div>
            {resumen.periodoActual && (
              <Badge variant="outline" className="text-xs">
                {getNombreMes(resumen.periodoActual.mes)} {resumen.periodoActual.anio}
              </Badge>
            )}
          </div>
          <p className="text-sm text-gray-500 mb-1">Saldo Actual</p>
          <p className="text-2xl font-bold text-gray-900">
            {formatMoney(resumen.saldoActual)}
          </p>
        </div>

        <div className="bg-white border rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-green-600" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mb-1">Total Ingresos</p>
          <p className="text-2xl font-bold text-green-600">
            {formatMoney(resumen.totalIngresos)}
          </p>
        </div>

        <div className="bg-white border rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
              <TrendingDown className="h-5 w-5 text-red-600" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mb-1">Total Egresos</p>
          <p className="text-2xl font-bold text-red-600">
            {formatMoney(resumen.totalEgresos)}
          </p>
        </div>

        <div className="bg-white border rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <FileText className="h-5 w-5 text-orange-600" />
            </div>
          </div>
          <p className="text-sm text-gray-500 mb-1">Vales Pendientes</p>
          <p className="text-2xl font-bold text-orange-600">
            {resumen.valesPendientes}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Vales pendientes */}
        <div className="lg:col-span-1 bg-white border rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Vales Pendientes</h2>
            <Link href="/dashboard/caja-chica/vales">
              <Button variant="ghost" size="sm">
                Ver todos
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>

          {valesPendientes.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <FileText className="h-10 w-10 mx-auto mb-3 text-gray-300" />
              <p className="text-sm">No hay vales pendientes</p>
            </div>
          ) : (
            <div className="space-y-3">
              {valesPendientes.slice(0, 5).map((vale) => {
                const config = estadoValeConfig[vale.estado];
                return (
                  <Link
                    key={vale.id}
                    href={`/dashboard/caja-chica/vales/${vale.id}`}
                    className="block p-3 rounded-lg border hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-sm text-gray-600">
                        #{vale.numero_vale}
                      </span>
                      <Badge className={`${config.bgColor} ${config.color} border-0 text-xs`}>
                        {config.label}
                      </Badge>
                    </div>
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {vale.concepto}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs text-gray-500">{vale.solicitante}</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {formatMoney(vale.monto_solicitado)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Últimos movimientos */}
        <div className="lg:col-span-2 bg-white border rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Ultimos Movimientos</h2>
            <Link href="/dashboard/caja-chica/movimientos">
              <Button variant="ghost" size="sm">
                Ver todos
                <ArrowRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>

          {ultimosMovimientos.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Receipt className="h-10 w-10 mx-auto mb-3 text-gray-300" />
              <p className="text-sm">No hay movimientos registrados</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-left text-xs text-gray-500 border-b">
                    <th className="pb-2 font-medium">Tipo</th>
                    <th className="pb-2 font-medium">Concepto</th>
                    <th className="pb-2 font-medium text-right">Ingreso</th>
                    <th className="pb-2 font-medium text-right">Egreso</th>
                    <th className="pb-2 font-medium text-right">Saldo</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {ultimosMovimientos.map((mov) => (
                    <tr key={mov.id} className="border-b last:border-0">
                      <td className="py-3 font-mono text-xs text-gray-600">
                        {mov.tipo}
                      </td>
                      <td className="py-3 max-w-[200px] truncate">
                        {mov.concepto}
                      </td>
                      <td className="py-3 text-right text-green-600 font-medium">
                        {mov.ingreso ? formatMoney(mov.ingreso) : "-"}
                      </td>
                      <td className="py-3 text-right text-red-600 font-medium">
                        {mov.egreso ? formatMoney(mov.egreso) : "-"}
                      </td>
                      <td className="py-3 text-right font-semibold">
                        {formatMoney(mov.saldo_acumulado)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Quick actions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/dashboard/caja-chica/movimientos"
          className="flex items-center gap-4 p-4 bg-white border rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
            <Receipt className="h-6 w-6 text-purple-600" />
          </div>
          <div>
            <p className="font-medium text-gray-900">Movimientos</p>
            <p className="text-sm text-gray-500">Registrar ingresos y egresos</p>
          </div>
        </Link>

        <Link
          href="/dashboard/caja-chica/vales"
          className="flex items-center gap-4 p-4 bg-white border rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
            <FileText className="h-6 w-6 text-orange-600" />
          </div>
          <div>
            <p className="font-medium text-gray-900">Vales</p>
            <p className="text-sm text-gray-500">Gestionar vales provisionales</p>
          </div>
        </Link>

        <Link
          href="/dashboard/caja-chica/periodos"
          className="flex items-center gap-4 p-4 bg-white border rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <Calendar className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <p className="font-medium text-gray-900">Periodos</p>
            <p className="text-sm text-gray-500">Administrar periodos mensuales</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
