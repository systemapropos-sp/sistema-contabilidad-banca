import { useState } from "react";
import { trpc } from "@/providers/trpc";
import {
  Plus,
  Trash2,
  Loader2,
  ArrowRight,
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

export default function MovimientoCaja() {
  const utils = trpc.useUtils();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<any>({ fecha: new Date().toISOString().split("T")[0] });
  const { data: items, isLoading } = trpc.movimientos.list.useQuery();
  const { data: cajas } = trpc.cajas.list.useQuery();

  const createMutation = trpc.movimientos.create.useMutation({
    onSuccess: () => { utils.movimientos.list.invalidate(); utils.cajas.list.invalidate(); utils.dashboard.summary.invalidate(); setModalOpen(false); },
  });
  const deleteMutation = trpc.movimientos.delete.useMutation({
    onSuccess: () => { utils.movimientos.list.invalidate(); utils.cajas.list.invalidate(); },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Transferencias entre Cajas</h1>
        <Button onClick={() => { setForm({ fecha: new Date().toISOString().split("T")[0] }); setModalOpen(true); }} className="bg-blue-600 hover:bg-blue-700 text-white">
          <Plus className="w-4 h-4 mr-2" /> Nuevo Movimiento
        </Button>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="bg-slate-800 py-3">
          <CardTitle className="text-sm font-semibold text-white">Transferencias entre Cajas</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-16"><Loader2 className="w-6 h-6 animate-spin text-blue-600" /></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-800 text-white">
                    <th className="text-left px-4 py-2.5 text-xs font-semibold">ID</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold">Fecha</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold">Desde</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold">Hasta</th>
                    <th className="text-right px-4 py-2.5 text-xs font-semibold">Monto</th>
                    <th className="w-16 px-4 py-2.5"></th>
                  </tr>
                </thead>
                <tbody>
                  {(!items || items.length === 0) ? (
                    <tr><td colSpan={6} className="text-center py-12 text-slate-400">Sin transferencias</td></tr>
                  ) : (
                    (items as any[]).map((item, idx) => (
                      <tr key={item.id} className={cn("border-b", idx % 2 === 0 ? "bg-white" : "bg-slate-50/50")}>
                        <td className="px-4 py-2.5 text-slate-500">{item.id}</td>
                        <td className="px-4 py-2.5 text-slate-600">{new Date(item.fecha).toISOString().split("T")[0]}</td>
                        <td className="px-4 py-2.5"><span className="px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-700">{item.origenNombre}</span></td>
                        <td className="px-4 py-2.5"><span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-700">{item.destinoNombre}</span></td>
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
          )}
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Nuevo Movimiento de Caja</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5"><Label>Fecha</Label><Input type="date" value={form.fecha || ""} onChange={(e) => setForm({ ...form, fecha: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Desde</Label>
                <Select value={String(form.origenId) || ""} onValueChange={(v) => setForm({ ...form, origenId: Number(v) })}>
                  <SelectTrigger><SelectValue placeholder="Caja origen..." /></SelectTrigger>
                  <SelectContent>{(cajas || []).map((c: any) => <SelectItem key={c.id} value={String(c.id)}>{c.nombre}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5"><Label>Hasta</Label>
                <Select value={String(form.destinoId) || ""} onValueChange={(v) => setForm({ ...form, destinoId: Number(v) })}>
                  <SelectTrigger><SelectValue placeholder="Caja destino..." /></SelectTrigger>
                  <SelectContent>{(cajas || []).map((c: any) => <SelectItem key={c.id} value={String(c.id)}>{c.nombre}</SelectItem>)}</SelectContent>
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
