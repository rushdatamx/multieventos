import Image from "next/image";

export default function DashboardPage() {
  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
            <Image
              src="/logo-multieventos.jpg"
              alt="Multieventos"
              width={40}
              height={40}
              className="object-contain rounded"
            />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard Multieventos</h1>
            <p className="text-sm text-gray-500">19 dic - 4 ene, 2026</p>
          </div>
        </div>

        {/* Period selector */}
        <div className="flex items-center bg-white border border-gray-200 rounded-lg overflow-hidden">
          <button className="px-4 py-2 text-sm font-medium bg-blue-500 text-white">
            30 dias
          </button>
          <button className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50">
            60 dias
          </button>
          <button className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50">
            90 dias
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KPICard
          title="Eventos Totales"
          value="127"
          change="+12.5%"
          changeType="positive"
        />
        <KPICard
          title="Mobiliario Rentado"
          value="3,612"
          change="+8.2%"
          changeType="positive"
        />
        <KPICard
          title="Items Disponibles"
          value="842"
          change="-5.3%"
          changeType="negative"
        />
        <KPICard
          title="Clientes Activos"
          value="89"
          change="+15.0%"
          changeType="positive"
        />
      </div>

      {/* Placeholder for charts */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-2">Eventos Mensuales</h2>
        <p className="text-sm text-gray-500 mb-6">Comparativo ano actual vs anterior</p>
        <div className="h-64 flex items-center justify-center text-gray-400">
          Grafico de eventos
        </div>
      </div>
    </div>
  );
}

interface KPICardProps {
  title: string;
  value: string;
  change: string;
  changeType: "positive" | "negative" | "neutral";
}

function KPICard({ title, value, change, changeType }: KPICardProps) {
  const changeColor = {
    positive: "text-green-600",
    negative: "text-red-500",
    neutral: "text-gray-500",
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <p className="text-sm text-gray-500 mb-1">{title}</p>
      <p className="text-2xl font-bold text-gray-900 mb-1">{value}</p>
      <p className={`text-sm ${changeColor[changeType]}`}>
        {change} <span className="text-gray-400">vs 30 dias anteriores</span>
      </p>
      {/* Mini chart placeholder */}
      <div className="mt-3 h-10 bg-gradient-to-r from-blue-50 to-blue-100 rounded opacity-50" />
    </div>
  );
}
