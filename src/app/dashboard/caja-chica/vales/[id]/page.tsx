import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FileText, User, Calendar, DollarSign, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  obtenerVale,
  obtenerPeriodoActual,
  obtenerClasificaciones,
} from "@/lib/caja-chica/actions";
import { formatMoney, formatDate, estadoValeConfig } from "@/lib/caja-chica/utils";
import {
  AprobarValeButton,
  ComprobarValeButton,
  CerrarValeButton,
  CancelarValeButton,
} from "../../components/vale-actions";

interface ValeDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ValeDetailPage({ params }: ValeDetailPageProps) {
  const { id } = await params;
  const vale = await obtenerVale(id);

  if (!vale) {
    notFound();
  }

  const periodoActual = await obtenerPeriodoActual();
  const clasificaciones = await obtenerClasificaciones();
  const config = estadoValeConfig[vale.estado];

  // Timeline de estados
  const timeline = [
    {
      estado: "Solicitud creada",
      fecha: vale.fecha_solicitud,
      activo: true,
    },
    {
      estado: "Aprobado",
      fecha: vale.fecha_aprobacion,
      activo: !!vale.fecha_aprobacion,
    },
    {
      estado: "Comprobado",
      fecha: vale.fecha_comprobacion,
      activo: !!vale.fecha_comprobacion,
    },
    {
      estado: "Cerrado",
      fecha: vale.fecha_cierre,
      activo: !!vale.fecha_cierre,
    },
  ];

  const isCancelado = vale.estado === "cancelado";

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/caja-chica/vales">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
              <FileText className="h-5 w-5 text-orange-600" />
            </div>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-gray-900">
                  Vale #{vale.numero_vale}
                </h1>
                <Badge className={`${config.bgColor} ${config.color} border-0`}>
                  {config.label}
                </Badge>
              </div>
              <p className="text-sm text-gray-500">
                Creado el {formatDate(vale.fecha_solicitud)}
              </p>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <AprobarValeButton
            vale={vale}
            periodoActual={periodoActual}
            clasificaciones={clasificaciones}
          />
          <ComprobarValeButton vale={vale} />
          <CerrarValeButton vale={vale} />
          <CancelarValeButton vale={vale} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Detalles del vale */}
          <div className="bg-white border rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Detalles del Vale
            </h2>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <User className="h-4 w-4" />
                  Solicitante
                </div>
                <p className="text-base font-medium text-gray-900">
                  {vale.solicitante}
                </p>
              </div>

              {vale.receptor && (
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <User className="h-4 w-4" />
                    Receptor
                  </div>
                  <p className="text-base font-medium text-gray-900">
                    {vale.receptor}
                  </p>
                </div>
              )}

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <DollarSign className="h-4 w-4" />
                  Monto Solicitado
                </div>
                <p className="text-xl font-bold text-gray-900">
                  {formatMoney(vale.monto_solicitado)}
                </p>
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Calendar className="h-4 w-4" />
                  Fecha de Solicitud
                </div>
                <p className="text-base font-medium text-gray-900">
                  {formatDate(vale.fecha_solicitud)}
                </p>
              </div>
            </div>

            {/* Concepto */}
            <div className="mt-6 pt-6 border-t">
              <h3 className="text-sm font-medium text-gray-500 mb-2">Concepto</h3>
              <p className="text-gray-900">{vale.concepto}</p>
            </div>

            {/* Notas */}
            {vale.notas && (
              <div className="mt-4 pt-4 border-t">
                <h3 className="text-sm font-medium text-gray-500 mb-2">Notas</h3>
                <p className="text-gray-700">{vale.notas}</p>
              </div>
            )}

            {/* Motivo cancelacion */}
            {isCancelado && vale.motivo_cancelacion && (
              <div className="mt-4 pt-4 border-t">
                <h3 className="text-sm font-medium text-red-500 mb-2">
                  Motivo de Cancelacion
                </h3>
                <p className="text-red-700 bg-red-50 p-3 rounded-md">
                  {vale.motivo_cancelacion}
                </p>
              </div>
            )}
          </div>

          {/* Movimiento vinculado */}
          {vale.movimiento_id && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h3 className="text-sm font-medium text-blue-800 mb-2">
                Movimiento Vinculado
              </h3>
              <p className="text-sm text-blue-700">
                Este vale tiene un egreso registrado en caja chica.{" "}
                <Link
                  href="/dashboard/caja-chica/movimientos"
                  className="underline font-medium"
                >
                  Ver movimientos
                </Link>
              </p>
            </div>
          )}

          {/* Comprobante */}
          {vale.comprobante_url && (
            <div className="bg-white border rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Comprobante
              </h2>
              <div className="border rounded-lg overflow-hidden">
                <img
                  src={vale.comprobante_url}
                  alt="Comprobante"
                  className="w-full max-h-96 object-contain bg-gray-50"
                />
              </div>
            </div>
          )}
        </div>

        {/* Sidebar - Timeline */}
        <div className="space-y-6">
          <div className="bg-white border rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-gray-500" />
              Historial
            </h2>

            {isCancelado ? (
              <div className="text-center py-6">
                <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl">✕</span>
                </div>
                <p className="text-sm font-medium text-red-600">Vale Cancelado</p>
                {vale.fecha_cancelacion && (
                  <p className="text-xs text-gray-500 mt-1">
                    {formatDate(vale.fecha_cancelacion)}
                  </p>
                )}
              </div>
            ) : (
              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-3 top-3 bottom-3 w-0.5 bg-gray-200" />

                <div className="space-y-6">
                  {timeline.map((item, index) => (
                    <div key={index} className="relative flex items-start gap-4">
                      <div
                        className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center ${
                          item.activo
                            ? "bg-green-500 text-white"
                            : "bg-gray-200 text-gray-400"
                        }`}
                      >
                        {item.activo ? (
                          <svg
                            className="w-3 h-3"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        ) : (
                          <span className="w-2 h-2 bg-gray-400 rounded-full" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p
                          className={`text-sm font-medium ${
                            item.activo ? "text-gray-900" : "text-gray-400"
                          }`}
                        >
                          {item.estado}
                        </p>
                        {item.fecha && (
                          <p className="text-xs text-gray-500">
                            {formatDate(item.fecha)}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick info card */}
          <div className="bg-gray-50 border rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-3">
              Informacion Rapida
            </h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-gray-500">Numero:</dt>
                <dd className="font-mono text-gray-900">#{vale.numero_vale}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Estado:</dt>
                <dd>
                  <Badge className={`${config.bgColor} ${config.color} border-0 text-xs`}>
                    {config.label}
                  </Badge>
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-gray-500">Monto:</dt>
                <dd className="font-medium text-gray-900">
                  {formatMoney(vale.monto_solicitado)}
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
