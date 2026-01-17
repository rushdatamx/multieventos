"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { crearMovimiento } from "@/lib/caja-chica/actions";
import { Clasificacion, Periodo } from "@/lib/caja-chica/types";
import { formatDateInput } from "@/lib/caja-chica/utils";

interface MovimientoFormProps {
  periodoActual: Periodo | null;
  clasificaciones: Clasificacion[];
}

export function MovimientoForm({ periodoActual, clasificaciones }: MovimientoFormProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [fecha, setFecha] = useState(formatDateInput(new Date()));
  const [clasificacionId, setClasificacionId] = useState("");
  const [concepto, setConcepto] = useState("");
  const [tipoMovimiento, setTipoMovimiento] = useState<"ingreso" | "egreso">("egreso");
  const [monto, setMonto] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!periodoActual) {
      setError("No hay un periodo abierto. Crea uno primero.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await crearMovimiento({
        periodo_id: periodoActual.id,
        fecha,
        clasificacion_id: clasificacionId,
        concepto,
        ingreso: tipoMovimiento === "ingreso" ? parseFloat(monto) : null,
        egreso: tipoMovimiento === "egreso" ? parseFloat(monto) : null,
      });
      setOpen(false);
      // Reset form
      setConcepto("");
      setMonto("");
      setFecha(formatDateInput(new Date()));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear movimiento");
    } finally {
      setLoading(false);
    }
  };

  if (!periodoActual) {
    return (
      <Button disabled>
        <Plus className="h-4 w-4 mr-2" />
        Nuevo Movimiento
      </Button>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Movimiento
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Registrar Movimiento</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fecha">Fecha</Label>
              <Input
                id="fecha"
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select
                value={tipoMovimiento}
                onValueChange={(v) => setTipoMovimiento(v as "ingreso" | "egreso")}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ingreso">Ingreso</SelectItem>
                  <SelectItem value="egreso">Egreso</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="clasificacion">Clasificacion</Label>
            <Select value={clasificacionId} onValueChange={setClasificacionId} required>
              <SelectTrigger>
                <SelectValue placeholder="Seleccionar clasificacion" />
              </SelectTrigger>
              <SelectContent>
                {clasificaciones.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.nombre}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="concepto">Concepto</Label>
            <Textarea
              id="concepto"
              placeholder="Descripcion del movimiento..."
              value={concepto}
              onChange={(e) => setConcepto(e.target.value)}
              required
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="monto">Monto</Label>
            <Input
              id="monto"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={monto}
              onChange={(e) => setMonto(e.target.value)}
              required
            />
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
            <Button type="submit" disabled={loading || !clasificacionId}>
              {loading ? "Guardando..." : "Guardar Movimiento"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
