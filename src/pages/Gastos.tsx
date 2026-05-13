import { useState } from "react";
import { trpc } from "@/providers/trpc";
import {
  Plus,
  Trash2,
  Loader2,
  Receipt,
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

export default function Gastos() {
  const utils = trpc.useUtils();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<any>({ fecha: new Date().toISOString().split("T")[0] });
  const { data: items, isLoading } = trpc.gastos.list.useQuery();
  const { data: tipos } = trpc.tiposGasto.list.useQuery();

  const createMutation = trpc.gastos.create.useMutation({
    onSuccess: () => { utils.gastos.list.invalidate(); utils.dashboard.summary.invalidate(); setModalOpen(false); },
  });
  const deleteMutation = trpc.gastos.delete.useMutation({
    onSuccess: () => { utils.gastos.list.invalidate(); utils.dashboard.summary.invalidate(); },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Control de Gastos</h1>
        <Button onClick={() => { setForm({ fecha: new Date().toISOString().split("T")[0] }); setModalOpen(true); }} className="bg-red-600 hover:bg-red-700 text-white">
          <Plus className="w-4 h-4 mr-2" /> Nuevo Gasto
        </Button>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="bg-red-600 py-3">
          <CardTitle className="text-sm font-semibold text-white flex items-center gap-2">
            <Receipt className="w-4 h-4" /> Control de Gastos
          </CardTitle>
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
                    <th className="text-left px-4 py-2.5 text-xs font-semibold">Concepto</th>
                    <th className="text-right px-4 py-2.5 text-xs font-semibold">Monto</th>
                    <th className="w-16 px-4 py-2.5"></th>
                  </tr>
                </thead>
                <tbody>
                  {(!items || items.length === 0) ? (
                    <tr><td colSpan={5} className="text-center py-12 text-slate-400">Sin gastos registrados</td></tr>
                  ) : (
                    (items as any[]).map((item, idx) => (
                      <tr key={item.id} className={cn("border-b", idx % 2 === 0 ? "bg-white" : "bg-slate-50/50")}>
                        <td className="px-4 py-2.5 text-slate-500">{item.id}</td>
                        <td className="px-4 py-2.5 text-slate-600">{new Date(item.fecha).toISOString().split("T")[0]}</td>
                        <td className="px-4 py-2.5">
                          <span className="inline-flex items-center gap-2">
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-red-100 text-red-700 uppercase">{item.tipoNombre}</span>
                            <span className="text-slate-700">{item.concepto}</span>
                          </span>
                        </td>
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
          <DialogHeader><DialogTitle>Nuevo Gasto</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5"><Label>Categoria</Label>
              <Select value={String(form.tipoGastoId) || ""} onValueChange={(v) => setForm({ ...form, tipoGastoId: Number(v) })}>
                <SelectTrigger><SelectValue placeholder="Seleccione categoria..." /></SelectTrigger>
                <SelectContent>{(tipos || []).map((t: any) => <SelectItem key={t.id} value={String(t.id)}>{t.nombre}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label>Fecha</Label><Input type="date" value={form.fecha || ""} onChange={(e) => setForm({ ...form, fecha: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Concepto</Label><Input value={form.concepto || ""} onChange={(e) => setForm({ ...form, concepto: e.target.value })} placeholder="Descripcion del gasto..." /></div>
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
