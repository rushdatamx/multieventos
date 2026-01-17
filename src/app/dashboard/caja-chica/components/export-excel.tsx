"use client";

import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import * as XLSX from "xlsx";
import { MovimientoConClasificacion, Periodo } from "@/lib/caja-chica/types";
import { formatMoney, getNombreMes } from "@/lib/caja-chica/utils";

interface ExportExcelProps {
  movimientos: MovimientoConClasificacion[];
  periodo: Periodo | null;
}

export function ExportExcel({ movimientos, periodo }: ExportExcelProps) {
  const handleExport = () => {
    if (!periodo || movimientos.length === 0) {
      alert("No hay datos para exportar");
      return;
    }

    // Preparar datos para Excel
    const data = movimientos.map((mov) => ({
      FECHA: mov.fecha,
      TIPO: mov.tipo,
      "CLASIF.": mov.clasificacion?.nombre || "",
      CONCEPTO: mov.concepto,
      INGRESO: mov.ingreso || "",
      EGRESO: mov.egreso || "",
      SALDO: mov.saldo_acumulado,
    }));

    // Agregar fila de saldo inicial al principio
    const dataConSaldoInicial = [
      {
        FECHA: "",
        TIPO: "",
        "CLASIF.": "",
        CONCEPTO: "SALDO MES ANTERIOR",
        INGRESO: periodo.saldo_inicial,
        EGRESO: "",
        SALDO: periodo.saldo_inicial,
      },
      ...data,
    ];

    // Crear workbook y worksheet
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(dataConSaldoInicial);

    // Ajustar ancho de columnas
    ws["!cols"] = [
      { wch: 12 }, // FECHA
      { wch: 10 }, // TIPO
      { wch: 15 }, // CLASIF
      { wch: 40 }, // CONCEPTO
      { wch: 12 }, // INGRESO
      { wch: 12 }, // EGRESO
      { wch: 12 }, // SALDO
    ];

    XLSX.utils.book_append_sheet(wb, ws, "Caja Chica");

    // Generar nombre de archivo
    const nombreArchivo = `CajaChica_${getNombreMes(periodo.mes)}_${periodo.anio}.xlsx`;

    // Descargar
    XLSX.writeFile(wb, nombreArchivo);
  };

  return (
    <Button variant="outline" onClick={handleExport} disabled={!periodo || movimientos.length === 0}>
      <Download className="h-4 w-4 mr-2" />
      Exportar Excel
    </Button>
  );
}
