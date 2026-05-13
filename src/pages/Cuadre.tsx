import { useState } from "react";
import { trpc } from "@/providers/trpc";
import {
  Plus,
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
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

function formatCurrency(amount: string | number) {
  return new Intl.NumberFormat("es-DO", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(
    typeof amount === "string" ? parseFloat(amount) : amount
  );
}

export default function Cuadre() {
  const utils = trpc.useUtils();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<any>({ fecha: new Date().toISOString().split("T")[0] });
  const { data: items, isLoading } = trpc.cuadres.list.useQuery();

  const createMutation = trpc.cuadres.create.useMutation({
    onSuccess: () => { utils.cuadres.list.invalidate(); setModalOpen(false); },
  });
  const deleteMutation = trpc.cuadres.delete.useMutation({
    onSuccess: () => utils.cuadres.list.invalidate(),
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">Cuadre Diario</h1>
        <Button onClick={() => { setForm({ fecha: new Date().toISOString().split("T")[0] }); setModalOpen(true); }} className="bg-emerald-600 hover:bg-emerald-700 text-white">
          <Plus className="w-4 h-4 mr-2" /> Nuevo Cuadre
        </Button>
      </div>

      <Card className="shadow-sm">
        <CardHeader className="bg-emerald-600 py-3">
          <CardTitle className="text-sm font-semibold text-white">Cuadre Diario</CardTitle>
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
                    <th className="text-left px-4 py-2.5 text-xs font-semibold">Turno</th>
                    <th className="text-left px-4 py-2.5 text-xs font-semibold">Vendedor</th>
                    <th className="text-right px-4 py-2.5 text-xs font-semibold">Faltante</th>
                    <th className="w-16 px-4 py-2.5"></th>
                  </tr>
                </thead>
                <tbody>
                  {(!items || items.length === 0) ? (
                    <tr><td colSpan={6} className="text-center py-12 text-slate-400">Sin registros de cuadre</td></tr>
                  ) : (
                    (items as any[]).map((item, idx) => {
                      const faltanteVal = parseFloat(item.faltante);
                      return (
                        <tr key={item.id} className={cn("border-b", idx % 2 === 0 ? "bg-white" : "bg-slate-50/50")}>
                          <td className="px-4 py-2.5 text-slate-500">{item.id}</td>
                          <td className="px-4 py-2.5 text-slate-600">{new Date(item.fecha).toISOString().split("T")[0]}</td>
                          <td className="px-4 py-2.5">
                            <Badge variant={item.turno === "manana" ? "default" : "secondary"} className={item.turno === "manana" ? "bg-blue-100 text-blue-700 hover:bg-blue-100" : "bg-purple-100 text-purple-700 hover:bg-purple-100"}>
                              {item.turno === "manana" ? "Manana" : "Tarde"}
                            </Badge>
                          </td>
                          <td className="px-4 py-2.5 font-semibold text-slate-700">{item.vendedor}</td>
                          <td className={cn("px-4 py-2.5 text-right font-semibold", faltanteVal > 0 ? "text-red-600" : "text-emerald-600")}>
                            {formatCurrency(item.faltante)}
                          </td>
                          <td className="px-4 py-2.5">
                            <Button size="icon" variant="ghost" className="h-7 w-7 text-red-500 hover:bg-red-50" onClick={() => deleteMutation.mutate({ id: item.id })}>
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Nuevo Cuadre</DialogTitle></DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5"><Label>Fecha</Label><Input type="date" value={form.fecha || ""} onChange={(e) => setForm({ ...form, fecha: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Turno</Label>
              <Select value={form.turno || ""} onValueChange={(v) => setForm({ ...form, turno: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="manana">Manana</SelectItem><SelectItem value="tarde">Tarde</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5"><Label>Vendedor</Label><Input value={form.vendedor || ""} onChange={(e) => setForm({ ...form, vendedor: e.target.value })} placeholder="Nombre del vendedor" /></div>
            <div className="space-y-1.5"><Label>Faltante</Label><Input type="number" step="0.01" value={form.faltante || ""} onChange={(e) => setForm({ ...form, faltante: e.target.value })} placeholder="0.00 (positivo = falta, negativo = sobra)" /></div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button>
              <Button onClick={() => createMutation.mutate({ ...form, faltante: String(form.faltante) })} className="bg-emerald-600 hover:bg-emerald-700 text-white">Guardar</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
