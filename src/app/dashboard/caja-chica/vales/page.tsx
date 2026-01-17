import { obtenerVales } from "@/lib/caja-chica/actions";
import { ValesTable } from "../components/vales-table";
import { ValeForm } from "../components/vale-form";
import { FileText } from "lucide-react";

export default async function ValesPage() {
  const vales = await obtenerVales();

  // Contadores por estado
  const pendientes = vales.filter((v) => v.estado === "pendiente").length;
  const aprobados = vales.filter((v) => v.estado === "aprobado").length;
  const comprobados = vales.filter((v) => v.estado === "comprobado").length;

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
            <FileText className="h-5 w-5 text-orange-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Vales Provisionales</h1>
            <p className="text-sm text-gray-500">
              Gestiona los vales de caja chica
            </p>
          </div>
        </div>
        <ValeForm />
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-500">Total Vales</p>
          <p className="text-2xl font-bold text-gray-900">{vales.length}</p>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-sm text-yellow-700">Pendientes</p>
          <p className="text-2xl font-bold text-yellow-800">{pendientes}</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-700">Aprobados</p>
          <p className="text-2xl font-bold text-blue-800">{aprobados}</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <p className="text-sm text-green-700">Comprobados</p>
          <p className="text-2xl font-bold text-green-800">{comprobados}</p>
        </div>
      </div>

      {/* Table */}
      <ValesTable vales={vales} />
    </div>
  );
}
