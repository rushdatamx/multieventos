"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
import { Check, X, FileCheck, Lock, Upload } from "lucide-react";
import {
  aprobarVale,
  comprobarVale,
  cerrarVale,
  cancelarVale,
} from "@/lib/caja-chica/actions";
import { createClient } from "@/lib/supabase/client";
import { Vale, Clasificacion, Periodo } from "@/lib/caja-chica/types";

async function subirComprobanteCliente(file: File, valeId: string): Promise<string> {
  const supabase = createClient();

  const fileExt = file.name.split(".").pop();
  const fileName = `${valeId}-${Date.now()}.${fileExt}`;
  const filePath = `vales/${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from("comprobantes")
    .upload(filePath, file);

  if (uploadError) throw new Error(uploadError.message);

  const { data: urlData } = supabase.storage
    .from("comprobantes")
    .getPublicUrl(filePath);

  return urlData.publicUrl;
}

interface AprobarValeButtonProps {
  vale: Vale;
  periodoActual: Periodo | null;
  clasificaciones: Clasificacion[];
}

export function AprobarValeButton({ vale, periodoActual, clasificaciones }: AprobarValeButtonProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [receptor, setReceptor] = useState(vale.solicitante);
  const [clasificacionId, setClasificacionId] = useState("");
  const router = useRouter();

  const handleAprobar = async () => {
    if (!periodoActual) {
      alert("No hay un periodo abierto para registrar el egreso");
      return;
    }
    if (!clasificacionId) {
      alert("Selecciona una clasificacion");
      return;
    }

    setLoading(true);
    try {
      await aprobarVale({
        vale_id: vale.id,
        receptor,
        periodo_id: periodoActual.id,
        clasificacion_id: clasificacionId,
      });
      setOpen(false);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Error al aprobar vale");
    } finally {
      setLoading(false);
    }
  };

  if (vale.estado !== "pendiente") return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Check className="h-4 w-4 mr-2" />
          Aprobar Vale
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Aprobar Vale #{vale.numero_vale}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          {!periodoActual && (
            <div className="p-3 text-sm text-orange-600 bg-orange-50 rounded-md">
              No hay un periodo abierto. Crea uno antes de aprobar el vale.
            </div>
          )}

          <div className="space-y-2">
            <Label>Receptor del dinero</Label>
            <Input
              value={receptor}
              onChange={(e) => setReceptor(e.target.value)}
              placeholder="Quien recibe el dinero"
            />
            <p className="text-xs text-gray-500">
              Por defecto es el solicitante, pero puede ser otra persona
            </p>
          </div>

          <div className="space-y-2">
            <Label>Clasificacion para el egreso</Label>
            <Select value={clasificacionId} onValueChange={setClasificacionId}>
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

          <div className="bg-gray-50 p-3 rounded-lg text-sm">
            <p className="text-gray-600">
              Al aprobar se creara automaticamente un egreso en caja chica por{" "}
              <strong>${vale.monto_solicitado.toFixed(2)}</strong>
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button
              onClick={handleAprobar}
              disabled={loading || !periodoActual || !clasificacionId}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {loading ? "Aprobando..." : "Confirmar Aprobacion"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface ComprobarValeButtonProps {
  vale: Vale;
}

export function ComprobarValeButton({ vale }: ComprobarValeButtonProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const router = useRouter();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleComprobar = async () => {
    setLoading(true);
    try {
      let comprobanteUrl = "";

      if (file) {
        comprobanteUrl = await subirComprobanteCliente(file, vale.id);
      }

      await comprobarVale(vale.id, comprobanteUrl);
      setOpen(false);
      setFile(null);
      setPreview(null);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Error al comprobar vale");
    } finally {
      setLoading(false);
    }
  };

  if (vale.estado !== "aprobado") return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-green-600 hover:bg-green-700">
          <FileCheck className="h-4 w-4 mr-2" />
          Comprobar Vale
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Comprobar Vale #{vale.numero_vale}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label>Comprobante (opcional)</Label>
            <div className="border-2 border-dashed rounded-lg p-6 text-center">
              {preview ? (
                <div className="space-y-3">
                  <img
                    src={preview}
                    alt="Preview"
                    className="max-h-48 mx-auto rounded-lg"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFile(null);
                      setPreview(null);
                    }}
                  >
                    Cambiar imagen
                  </Button>
                </div>
              ) : (
                <label className="cursor-pointer block">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                      <Upload className="h-6 w-6 text-gray-400" />
                    </div>
                    <p className="text-sm text-gray-600">
                      Haz clic para subir una imagen
                    </p>
                    <p className="text-xs text-gray-400">
                      PNG, JPG hasta 5MB
                    </p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
            <p className="text-xs text-gray-500">
              Puedes adjuntar una foto del ticket o factura como comprobante
            </p>
          </div>

          <div className="bg-green-50 p-3 rounded-lg text-sm">
            <p className="text-green-700">
              Al comprobar, confirmas que el gasto de{" "}
              <strong>${vale.monto_solicitado.toFixed(2)}</strong> fue realizado correctamente.
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button
              onClick={handleComprobar}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700"
            >
              {loading ? "Comprobando..." : "Confirmar Comprobacion"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface CerrarValeButtonProps {
  vale: Vale;
}

export function CerrarValeButton({ vale }: CerrarValeButtonProps) {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleCerrar = async () => {
    if (!confirm("¿Estas seguro de cerrar este vale?")) return;

    setLoading(true);
    try {
      await cerrarVale(vale.id);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Error al cerrar vale");
    } finally {
      setLoading(false);
    }
  };

  if (vale.estado !== "comprobado") return null;

  return (
    <Button onClick={handleCerrar} disabled={loading} variant="outline">
      <Lock className="h-4 w-4 mr-2" />
      {loading ? "Cerrando..." : "Cerrar Vale"}
    </Button>
  );
}

interface CancelarValeButtonProps {
  vale: Vale;
}

export function CancelarValeButton({ vale }: CancelarValeButtonProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [motivo, setMotivo] = useState("");
  const router = useRouter();

  const handleCancelar = async () => {
    if (!motivo.trim()) {
      alert("Ingresa un motivo de cancelacion");
      return;
    }

    setLoading(true);
    try {
      await cancelarVale(vale.id, motivo);
      setOpen(false);
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Error al cancelar vale");
    } finally {
      setLoading(false);
    }
  };

  if (vale.estado === "cerrado" || vale.estado === "cancelado") return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive">
          <X className="h-4 w-4 mr-2" />
          Cancelar Vale
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancelar Vale #{vale.numero_vale}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label>Motivo de cancelacion</Label>
            <Textarea
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              placeholder="Describe el motivo de la cancelacion..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={loading}>
              Volver
            </Button>
            <Button variant="destructive" onClick={handleCancelar} disabled={loading}>
              {loading ? "Cancelando..." : "Confirmar Cancelacion"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
