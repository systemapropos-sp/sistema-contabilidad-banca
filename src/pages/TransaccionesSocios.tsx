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

export default function TransaccionesSocios() {
  const utils = trpc.useUtils();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<any>({ fecha: new Date().toISOString().split("T")[0] });
  const { data: items, isLoading } = trpc.transacciones.listSocios.useQuery();
  const { data: sociosList } = trpc.socios.list.useQuery();
  const { data: cajasList } = trpc.cajas.list.useQuery();

  const createMutation = trpc.transacciones.createSocio.useMutation({
    onSuccess: () => { utils.transacciones.listSocios.invalidate(); setModalOpen(false); },
  });
  const deleteMutation = trpc.transacciones.deleteSocio.useMutation({
    onSuccess: () => utils.transacciones.listSocios.invalidate(),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Transacciones de Socios</h1>
        <Button onClick={() => { setForm({ fecha: new Date().toISOString().split("T")[0] }); setModalOpen(true); }} className="bg-blue-600 hover:bg-blue-700 text-white">
          <Plus className="w-4 h-4 mr-2" />
          Nueva Transaccion
        </Button>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="bg-blue-600 py-3">
          <CardTitle className="text-sm font-semibold text-white flex items-center gap-2">
            Transacciones de Socios
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-slate-800 text-white">
                    <th className="text-left px-4 py-2.5 text-xs font-semibold">ID</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold">Tipo</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold">Socio</th>
                    <th className="text-right px-4 py-2.5 text-xs font-semibold">Monto</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold">Caja</th>
                    <th className="w-20 px-4 py-2.5"></th>
                  </tr>
                </thead>
                <tbody>
                  {(!items || items.length === 0) ? (
                    <tr><td colSpan={6} className="text-center py-12 text-slate-400">Sin transacciones</td></tr>
                  ) : (
                    (items as any[]).map((item, idx) => (
                      <tr key={item.id} className={cn("border-b", idx % 2 === 0 ? "bg-white" : "bg-slate-50/50")}>
                        <td className="px-4 py-2.5 text-slate-500">{item.id}</td>
                        <td className="px-4 py-2.5">
                          <span className={cn(
                            "px-2 py-0.5 rounded text-xs font-semibold uppercase",
                            item.tipo === "entrada" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                          )}>{item.tipo}</span>
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-slate-700">{item.nombre}</td>
                        <td className="px-4 py-2.5 text-right font-semibold text-slate-700">{formatCurrency(item.monto)}</td>
                        <td className="px-4 py-2.5 text-slate-600">{item.cajaNombre}</td>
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
          <DialogHeader><DialogTitle>Nueva Transaccion de Socio</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5"><Label>Socio</Label>
              <Select value={String(form.socioId) || ""} onValueChange={(v) => setForm({ ...form, socioId: Number(v) })}>
                <SelectTrigger><SelectValue placeholder="Seleccione socio..." /></SelectTrigger>
                <SelectContent>{(sociosList || []).map((s: any) => <SelectItem key={s.id} value={String(s.id)}>{s.nombre}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label>Caja</Label>
              <Select value={String(form.cajaId) || ""} onValueChange={(v) => setForm({ ...form, cajaId: Number(v) })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{(cajasList || []).map((c: any) => <SelectItem key={c.id} value={String(c.id)}>{c.nombre}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Fecha</Label><Input type="date" value={form.fecha || ""} onChange={(e) => setForm({ ...form, fecha: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Tipo</Label>
                <Select value={form.tipo || ""} onValueChange={(v) => setForm({ ...form, tipo: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="entrada">Entrada</SelectItem><SelectItem value="salida">Salida</SelectItem></SelectContent>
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
