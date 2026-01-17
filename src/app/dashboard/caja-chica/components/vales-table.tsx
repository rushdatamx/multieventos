"use client";

import Link from "next/link";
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
import { Eye } from "lucide-react";
import { Vale } from "@/lib/caja-chica/types";
import { formatMoney, formatDate, estadoValeConfig } from "@/lib/caja-chica/utils";

interface ValesTableProps {
  vales: Vale[];
}

export function ValesTable({ vales }: ValesTableProps) {
  if (vales.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        No hay vales registrados. Crea uno nuevo para comenzar.
      </div>
    );
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[70px]">#</TableHead>
            <TableHead className="w-[100px]">Fecha</TableHead>
            <TableHead>Solicitante</TableHead>
            <TableHead>Concepto</TableHead>
            <TableHead className="text-right w-[120px]">Monto</TableHead>
            <TableHead className="w-[120px]">Estado</TableHead>
            <TableHead className="w-[70px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {vales.map((vale) => {
            const config = estadoValeConfig[vale.estado];
            return (
              <TableRow key={vale.id}>
                <TableCell className="font-mono text-sm">
                  #{vale.numero_vale}
                </TableCell>
                <TableCell className="text-sm">
                  {formatDate(vale.fecha_solicitud)}
                </TableCell>
                <TableCell className="text-sm font-medium">
                  {vale.solicitante}
                </TableCell>
                <TableCell className="text-sm max-w-[250px] truncate">
                  {vale.concepto}
                </TableCell>
                <TableCell className="text-right font-medium">
                  {formatMoney(vale.monto_solicitado)}
                </TableCell>
                <TableCell>
                  <Badge className={`${config.bgColor} ${config.color} border-0`}>
                    {config.label}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Link href={`/dashboard/caja-chica/vales/${vale.id}`}>
                    <Button variant="ghost" size="icon">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
