import { useState } from "react";
import { trpc } from "@/providers/trpc";
import {
  Plus,
  Trash2,
  Loader2,
  CalendarCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

function formatCurrency(amount: string | number) {
  return new Intl.NumberFormat("es-DO", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
    typeof amount === "string" ? parseFloat(amount) : amount
  );
}

export default function Cierre() {
  const utils = trpc.useUtils();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<any>({});
  const { data: items, isLoading } = trpc.cierres.list.useQuery();

  const createMutation = trpc.cierres.create.useMutation({
    onSuccess: () => { utils.cierres.list.invalidate(); setModalOpen(false); },
  });
  const deleteMutation = trpc.cierres.delete.useMutation({
    onSuccess: () => utils.cierres.list.invalidate(),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Cierres Mensuales</h1>
        <Button onClick={() => { setForm({}); setModalOpen(true); }} className="bg-blue-600 hover:bg-blue-700 text-white">
          <Plus className="w-4 h-4 mr-2" /> Nuevo Cierre
        </Button>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="bg-slate-800 py-3">
          <CardTitle className="text-sm font-semibold text-white flex items-center gap-2">
            <CalendarCheck className="w-4 h-4" /> Cierres Mensuales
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
                    <th className="text-left px-4 py-2.5 text-xs font-semibold">Ano</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold">Mes</th>
                    <th className="text-right px-4 py-2.5 text-xs font-semibold">Ventas (Resumen)</th>
                    <th className="w-16 px-4 py-2.5"></th>
                  </tr>
                </thead>
                <tbody>
                  {(!items || items.length === 0) ? (
                    <tr><td colSpan={4} className="text-center py-12 text-slate-400">Sin cierres registrados</td></tr>
                  ) : (
                    (items as any[]).map((item, idx) => (
                      <tr key={item.id} className={cn("border-b", idx % 2 === 0 ? "bg-white" : "bg-slate-50/50")}>
                        <td className="px-4 py-2.5 font-semibold text-slate-700">{item.anio}</td>
                        <td className="px-4 py-2.5 text-slate-700">{item.mes}</td>
                        <td className="px-4 py-2.5 text-right font-semibold text-slate-700">{formatCurrency(item.ventasResumen)}</td>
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
          <DialogHeader><DialogTitle>Nuevo Cierre Mensual</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Ano</Label><Input type="number" value={form.anio || new Date().getFullYear()} onChange={(e) => setForm({ ...form, anio: Number(e.target.value) })} /></div>
              <div className="space-y-1.5"><Label>Mes</Label><Input type="number" min="1" max="12" value={form.mes || new Date().getMonth() + 1} onChange={(e) => setForm({ ...form, mes: Number(e.target.value) })} /></div>
            </div>
            <div className="space-y-1.5"><Label>Ventas Resumen</Label><Input type="number" step="0.01" value={form.ventasResumen || ""} onChange={(e) => setForm({ ...form, ventasResumen: e.target.value })} placeholder="0.00" /></div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button>
              <Button onClick={() => createMutation.mutate({ ...form, ventasResumen: String(form.ventasResumen || "0.00") })} className="bg-emerald-600 hover:bg-emerald-700 text-white">Guardar</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
