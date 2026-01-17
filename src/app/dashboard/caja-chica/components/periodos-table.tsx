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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal, Lock, Unlock } from "lucide-react";
import { Periodo } from "@/lib/caja-chica/types";
import {
  formatMoney,
  getNombreMes,
  estadoPeriodoConfig,
} from "@/lib/caja-chica/utils";
import { cerrarPeriodo } from "@/lib/caja-chica/actions";

interface PeriodosTableProps {
  periodos: Periodo[];
}

export function PeriodosTable({ periodos }: PeriodosTableProps) {
  const [loading, setLoading] = useState<string | null>(null);

  const handleCerrarPeriodo = async (periodoId: string) => {
    if (!confirm("¿Estas seguro de cerrar este periodo? Esta accion no se puede deshacer.")) {
      return;
    }

    setLoading(periodoId);
    try {
      await cerrarPeriodo(periodoId);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Error al cerrar periodo");
    } finally {
      setLoading(null);
    }
  };

  if (periodos.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No hay periodos registrados. Crea uno nuevo para comenzar.
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Periodo</TableHead>
            <TableHead className="text-right">Saldo Inicial</TableHead>
            <TableHead className="text-right">Saldo Final</TableHead>
            <TableHead>Estado</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {periodos.map((periodo) => {
            const config = estadoPeriodoConfig[periodo.estado];
            return (
              <TableRow key={periodo.id}>
                <TableCell className="font-medium">
                  {getNombreMes(periodo.mes)} {periodo.anio}
                </TableCell>
                <TableCell className="text-right">
                  {formatMoney(periodo.saldo_inicial)}
                </TableCell>
                <TableCell className="text-right">
                  {periodo.saldo_final !== null
                    ? formatMoney(periodo.saldo_final)
                    : "-"}
                </TableCell>
                <TableCell>
                  <Badge className={`${config.bgColor} ${config.color} border-0`}>
                    {periodo.estado === "abierto" ? (
                      <Unlock className="h-3 w-3 mr-1" />
                    ) : (
                      <Lock className="h-3 w-3 mr-1" />
                    )}
                    {config.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  {periodo.estado === "abierto" && (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" disabled={loading === periodo.id}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => handleCerrarPeriodo(periodo.id)}
                          className="text-red-600"
                        >
                          <Lock className="h-4 w-4 mr-2" />
                          Cerrar Periodo
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
