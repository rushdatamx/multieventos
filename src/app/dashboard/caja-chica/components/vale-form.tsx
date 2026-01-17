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
import { Plus } from "lucide-react";
import { crearVale } from "@/lib/caja-chica/actions";
import { formatDateInput } from "@/lib/caja-chica/utils";

export function ValeForm() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [fechaSolicitud, setFechaSolicitud] = useState(formatDateInput(new Date()));
  const [concepto, setConcepto] = useState("");
  const [montoSolicitado, setMontoSolicitado] = useState("");
  const [solicitante, setSolicitante] = useState("");
  const [notas, setNotas] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      await crearVale({
        fecha_solicitud: fechaSolicitud,
        concepto,
        monto_solicitado: parseFloat(montoSolicitado),
        solicitante,
        notas: notas || undefined,
      });
      setOpen(false);
      // Reset form
      setConcepto("");
      setMontoSolicitado("");
      setSolicitante("");
      setNotas("");
      setFechaSolicitud(formatDateInput(new Date()));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al crear vale");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Vale
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Crear Vale Provisional</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 text-sm text-red-600 bg-red-50 rounded-md">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fechaSolicitud">Fecha de Solicitud</Label>
              <Input
                id="fechaSolicitud"
                type="date"
                value={fechaSolicitud}
                onChange={(e) => setFechaSolicitud(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="montoSolicitado">Monto Solicitado</Label>
              <Input
                id="montoSolicitado"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                value={montoSolicitado}
                onChange={(e) => setMontoSolicitado(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="solicitante">Solicitante</Label>
            <Input
              id="solicitante"
              type="text"
              placeholder="Nombre de quien solicita"
              value={solicitante}
              onChange={(e) => setSolicitante(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="concepto">Concepto</Label>
            <Textarea
              id="concepto"
              placeholder="Descripcion del uso del dinero..."
              value={concepto}
              onChange={(e) => setConcepto(e.target.value)}
              required
              rows={2}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notas">Notas (opcional)</Label>
            <Textarea
              id="notas"
              placeholder="Notas adicionales..."
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              rows={2}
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
            <Button type="submit" disabled={loading}>
              {loading ? "Creando..." : "Crear Vale"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
