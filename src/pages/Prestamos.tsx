import { useState } from "react";
import { trpc } from "@/providers/trpc";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

function formatCurrency(amount: string | number) {
  return new Intl.NumberFormat("es-DO", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
    typeof amount === "string" ? parseFloat(amount) : amount
  );
}

export default function Prestamos() {
  const utils = trpc.useUtils();
  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<any>({ fecha: new Date().toISOString().split("T")[0] });

  const { data: items, isLoading } = trpc.prestamos.list.useQuery({ fecha });
  const { data: empleadosList } = trpc.empleados.list.useQuery();

  const createMutation = trpc.prestamos.create.useMutation({
    onSuccess: () => { utils.prestamos.list.invalidate(); utils.dashboard.summary.invalidate(); setModalOpen(false); },
  });
  const deleteMutation = trpc.prestamos.delete.useMutation({
    onSuccess: () => { utils.prestamos.list.invalidate(); utils.dashboard.summary.invalidate(); },
  });

  const prestamosItems = (items || []).filter((i: any) => i.tipo === "prestamo");
  const faltantes = (items || []).filter((i: any) => i.tipo === "faltante");
  const pagos = (items || []).filter((i: any) => i.tipo === "pago");

  const openCreate = () => {
    setEditingId(null);
    setForm({ fecha: new Date().toISOString().split("T")[0] });
    setModalOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Gestion de Prestamos</h1>
        <div className="flex items-center gap-3">
          <Input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="w-40" />
          <Button onClick={openCreate} className="bg-amber-500 hover:bg-amber-600 text-white">
            <Plus className="w-4 h-4 mr-2" /> Nuevo Registro
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Prestamos */}
        <Card className="shadow-sm border-t-4 border-t-amber-400">
          <CardHeader className="bg-amber-500 py-2.5">
            <CardTitle className="text-sm font-semibold text-white">PRESTAMOS</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="bg-slate-50 border-b"><th className="text-left px-4 py-2 text-xs font-semibold text-slate-600">Empleado</th><th className="text-right px-4 py-2 text-xs font-semibold text-slate-600">Monto</th><th className="w-16 px-4 py-2"></th></tr></thead>
                <tbody>
                  {isLoading ? (
                    <tr><td colSpan={3} className="text-center py-8"><Loader2 className="w-5 h-5 animate-spin mx-auto text-blue-600" /></td></tr>
                  ) : prestamosItems.length === 0 ? (
                    <tr><td colSpan={3} className="text-center py-8 text-slate-400">Sin prestamos</td></tr>
                  ) : (
                    prestamosItems.map((item: any, idx: number) => (
                      <tr key={item.id} className={cn("border-b", idx % 2 === 0 ? "bg-white" : "bg-slate-50/50")}>
                        <td className="px-4 py-2.5 text-slate-700">{item.nombre}</td>
                        <td className="px-4 py-2.5 text-right font-semibold text-slate-700">{formatCurrency(item.monto)}</td>
                        <td className="px-4 py-2.5">
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-red-500 hover:bg-red-50" onClick={() => deleteMutation.mutate({ id: item.id })}>
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Faltantes */}
        <Card className="shadow-sm border-t-4 border-t-red-500">
          <CardHeader className="bg-red-600 py-2.5">
            <CardTitle className="text-sm font-semibold text-white">FALTANTES</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="bg-slate-50 border-b"><th className="text-left px-4 py-2 text-xs font-semibold text-slate-600">Empleado</th><th className="text-right px-4 py-2 text-xs font-semibold text-slate-600">Monto</th></tr></thead>
                <tbody>
                  {faltantes.length === 0 ? (
                    <tr><td colSpan={2} className="text-center py-8 text-slate-400">Sin faltantes</td></tr>
                  ) : (
                    faltantes.map((item: any, idx: number) => (
                      <tr key={item.id} className={cn("border-b", idx % 2 === 0 ? "bg-white" : "bg-slate-50/50")}>
                        <td className="px-4 py-2.5 text-slate-700">{item.nombre}</td>
                        <td className="px-4 py-2.5 text-right font-semibold text-red-600">{formatCurrency(item.monto)}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Pagos */}
        <Card className="shadow-sm border-t-4 border-t-emerald-500">
          <CardHeader className="bg-emerald-600 py-2.5">
            <CardTitle className="text-sm font-semibold text-white">PAGOS</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead><tr className="bg-slate-50 border-b"><th className="text-left px-4 py-2 text-xs font-semibold text-slate-600">Empleado</th><th className="text-right px-4 py-2 text-xs font-semibold text-slate-600">Monto</th><th className="w-16 px-4 py-2"></th></tr></thead>
                <tbody>
                  {pagos.length === 0 ? (
                    <tr><td colSpan={3} className="text-center py-8 text-slate-400">Sin pagos</td></tr>
                  ) : (
                    pagos.map((item: any, idx: number) => (
                      <tr key={item.id} className={cn("border-b", idx % 2 === 0 ? "bg-white" : "bg-slate-50/50")}>
                        <td className="px-4 py-2.5 text-slate-700">{item.nombre}</td>
                        <td className="px-4 py-2.5 text-right font-semibold text-emerald-600">{formatCurrency(item.monto)}</td>
                        <td className="px-4 py-2.5">
                          <Button size="icon" variant="ghost" className="h-7 w-7 text-red-500 hover:bg-red-50" onClick={() => deleteMutation.mutate({ id: item.id })}>
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Nuevo Registro de Prestamo</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5"><Label>Empleado</Label>
              <Select value={String(form.empleadoId) || ""} onValueChange={(v) => setForm({ ...form, empleadoId: Number(v) })}>
                <SelectTrigger><SelectValue placeholder="Seleccione empleado..." /></SelectTrigger>
                <SelectContent>{(empleadosList || []).map((e: any) => <SelectItem key={e.id} value={String(e.id)}>{e.nombre}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Fecha</Label><Input type="date" value={form.fecha || ""} onChange={(e) => setForm({ ...form, fecha: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Tipo</Label>
                <Select value={form.tipo || ""} onValueChange={(v) => setForm({ ...form, tipo: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="prestamo">Prestamo</SelectItem>
                    <SelectItem value="faltante">Faltante</SelectItem>
                    <SelectItem value="pago">Pago</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1.5"><Label>Monto</Label><Input type="number" step="0.01" value={form.monto || ""} onChange={(e) => setForm({ ...form, monto: e.target.value })} placeholder="0.00" /></div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button>
              <Button onClick={() => createMutation.mutate({ ...form, monto: String(form.monto) })} className="bg-emerald-600 hover:bg-emerald-700 text-white">Guardar</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
