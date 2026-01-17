"use client";

import { useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Trash2, ArrowUpCircle, ArrowDownCircle } from "lucide-react";
import { MovimientoConClasificacion } from "@/lib/caja-chica/types";
import { formatMoney, formatDate } from "@/lib/caja-chica/utils";
import { eliminarMovimiento } from "@/lib/caja-chica/actions";

interface MovimientosTableProps {
  movimientos: MovimientoConClasificacion[];
}

export function MovimientosTable({ movimientos }: MovimientosTableProps) {
  const [loading, setLoading] = useState<string | null>(null);

  const handleEliminar = async (movimientoId: string) => {
    if (!confirm("¿Estas seguro de eliminar este movimiento?")) {
      return;
    }

    setLoading(movimientoId);
    try {
      await eliminarMovimiento(movimientoId);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Error al eliminar movimiento");
    } finally {
      setLoading(null);
    }
  };

  if (movimientos.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No hay movimientos registrados en este periodo.
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">Fecha</TableHead>
            <TableHead className="w-[80px]">Tipo</TableHead>
            <TableHead className="w-[120px]">Clasificacion</TableHead>
            <TableHead>Concepto</TableHead>
            <TableHead className="text-right w-[120px]">Ingreso</TableHead>
            <TableHead className="text-right w-[120px]">Egreso</TableHead>
            <TableHead className="text-right w-[120px]">Saldo</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {movimientos.map((mov) => (
            <TableRow key={mov.id}>
              <TableCell className="text-sm">{formatDate(mov.fecha)}</TableCell>
              <TableCell>
                <span className="inline-flex items-center gap-1 text-sm font-mono bg-gray-100 px-2 py-0.5 rounded">
                  {mov.tipo}
                </span>
              </TableCell>
              <TableCell className="text-sm">{mov.clasificacion?.nombre}</TableCell>
              <TableCell className="text-sm max-w-[300px] truncate">
                {mov.concepto}
              </TableCell>
              <TableCell className="text-right">
                {mov.ingreso ? (
                  <span className="text-green-600 flex items-center justify-end gap-1">
                    <ArrowUpCircle className="h-4 w-4" />
                    {formatMoney(mov.ingreso)}
                  </span>
                ) : (
                  "-"
                )}
              </TableCell>
              <TableCell className="text-right">
                {mov.egreso ? (
                  <span className="text-red-600 flex items-center justify-end gap-1">
                    <ArrowDownCircle className="h-4 w-4" />
                    {formatMoney(mov.egreso)}
                  </span>
                ) : (
                  "-"
                )}
              </TableCell>
              <TableCell className="text-right font-medium">
                {formatMoney(mov.saldo_acumulado)}
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" disabled={loading === mov.id}>
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => handleEliminar(mov.id)}
                      className="text-red-600"
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Eliminar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
