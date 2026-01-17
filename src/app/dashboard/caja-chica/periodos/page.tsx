import { obtenerPeriodos } from "@/lib/caja-chica/actions";
import { PeriodosTable } from "../components/periodos-table";
import { PeriodoForm } from "../components/periodo-form";
import { Calendar } from "lucide-react";

export default async function PeriodosPage() {
  const periodos = await obtenerPeriodos();

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
            <Calendar className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Periodos</h1>
            <p className="text-sm text-gray-500">
              Gestiona los periodos mensuales de caja chica
            </p>
          </div>
        </div>
        <PeriodoForm />
      </div>

      {/* Info card */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
        <p className="text-sm text-blue-800">
          <strong>Nota:</strong> Solo puede haber un periodo abierto a la vez.
          Al cerrar un periodo, se calcula automaticamente el saldo final basado
          en los movimientos registrados.
        </p>
      </div>

      {/* Table */}
      <PeriodosTable periodos={periodos} />
    </div>
  );
}
