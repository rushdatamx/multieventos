"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import { crearPeriodo } from "@/lib/caja-chica/actions";
import { getNombreMes, getMesAnioActual } from "@/lib/caja-chica/utils";

export function PeriodoForm() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { mes: mesActual, anio: anioActual } = getMesAnioActual();
  const [mes, setMes] = useState(mesActual.toString());
  const [anio, setAnio] = useState(anioActual.toString());
  const [saldoInicial, setSaldoInicial] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await crearPeriodo({
        mes: parseInt(mes),
        anio: parseInt(anio),
        saldo_inicial: parseFloat(saldoInicial) || 0,
      });
      setOpen(false);
      setSaldoInicial("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear periodo");
    } finally {
      setLoading(false);
    }
  };

  const meses = Array.from({ length: 12 }, (_, i) => ({
    value: (i + 1).toString(),
    label: getNombreMes(i + 1),
  }));

  const anios = Array.from({ length: 5 }, (_, i) => ({
    value: (anioActual - 2 + i).toString(),
    label: (anioActual - 2 + i).toString(),
  }));

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Periodo
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Crear Nuevo Periodo</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="mes">Mes</Label>
              <Select value={mes} onValueChange={setMes}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar mes" />
                </SelectTrigger>
                <SelectContent>
                  {meses.map((m) => (
                    <SelectItem key={m.value} value={m.value}>
                      {m.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="anio">Ano</Label>
              <Select value={anio} onValueChange={setAnio}>
                <SelectTrigger>
                  <SelectValue placeholder="Seleccionar ano" />
                </SelectTrigger>
                <SelectContent>
                  {anios.map((a) => (
                    <SelectItem key={a.value} value={a.value}>
                      {a.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="saldoInicial">Saldo Inicial</Label>
            <Input
              id="saldoInicial"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={saldoInicial}
              onChange={(e) => setSaldoInicial(e.target.value)}
              required
            />
            <p className="text-xs text-gray-500">
              Saldo del mes anterior o monto inicial de caja chica
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creando..." : "Crear Periodo"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
