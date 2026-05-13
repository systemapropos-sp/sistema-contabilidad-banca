import { useState } from "react";
import { trpc } from "@/providers/trpc";
import {
  Plus,
  Pencil,
  Trash2,
  Loader2,
  AlertCircle,
  Calendar,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

function formatCurrency(amount: string | number) {
  return new Intl.NumberFormat("es-DO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(typeof amount === "string" ? parseFloat(amount) : amount);
}

export default function TransaccionesClientes() {
  const utils = trpc.useUtils();
  const [fecha, setFecha] = useState(new Date().toISOString().split("T")[0]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<any>({});

  const { data: items, isLoading, error } = trpc.transacciones.listClientes.useQuery(
    { fecha },
    { enabled: !!fecha }
  );
  const { data: clientes } = trpc.clientes.list.useQuery();
  const { data: cajas } = trpc.cajas.list.useQuery();

  const createMutation = trpc.transacciones.createCliente.useMutation({
    onSuccess: () => {
      utils.transacciones.listClientes.invalidate();
      utils.dashboard.summary.invalidate();
    },
  });
  const updateMutation = trpc.transacciones.updateCliente.useMutation({
    onSuccess: () => {
      utils.transacciones.listClientes.invalidate();
      utils.dashboard.summary.invalidate();
    },
  });
  const deleteMutation = trpc.transacciones.deleteCliente.useMutation({
    onSuccess: () => {
      utils.transacciones.listClientes.invalidate();
      utils.dashboard.summary.invalidate();
    },
  });

  const creditos = (items || []).filter((i: any) => i.tipo === "credito");
  const pagos = (items || []).filter((i: any) => i.tipo === "pago");

  const openCreate = (tipo: string) => {
    setEditingId(null);
    setForm({ tipo, fecha: new Date().toISOString().split("T")[0], monto: "" });
    setModalOpen(true);
  };

  const openEdit = (item: any) => {
    setEditingId(item.id);
    setForm({
      clienteId: item.clienteId,
      cajaId: item.cajaId,
      fecha: new Date(item.fecha).toISOString().split("T")[0],
      tipo: item.tipo,
      monto: item.monto,
    });
    setModalOpen(true);
  };

  const handleSubmit = () => {
    if (editingId) {
      updateMutation.mutate({ id: editingId, ...form });
    } else {
      createMutation.mutate({ ...form, monto: String(form.monto) });
    }
    setModalOpen(false);
  };

  const fechasDisponibles = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - i);
    return d.toISOString().split("T")[0];
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Historial de Transacciones</h1>
        </div>
        <Button
          onClick={() => openCreate("credito")}
          className="bg-emerald-600 hover:bg-emerald-700 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nueva Transaccion
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <Calendar className="w-4 h-4 text-slate-400" />
        <Select value={fecha} onValueChange={setFecha}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {fechasDisponibles.map((f) => (
              <SelectItem key={f} value={f}>
                {f.split("-").reverse().join(" / ")}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Creditos */}
        <Card className="shadow-sm border-t-4 border-t-emerald-500">
          <CardHeader className="bg-emerald-600 py-2.5">
            <CardTitle className="text-sm font-semibold text-white flex items-center gap-2">
              CREDITOS
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b">
                      <th className="text-left px-4 py-2 font-semibold text-slate-600">Cliente</th>
                      <th className="text-right px-4 py-2 font-semibold text-slate-600">Monto</th>
                      <th className="w-20 px-4 py-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {creditos.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="text-center py-8 text-slate-400">Sin creditos</td>
                      </tr>
                    ) : (
                      creditos.map((item: any, idx: number) => (
                        <tr key={item.id} className={cn("border-b", idx % 2 === 0 ? "bg-white" : "bg-slate-50/50")}>
                          <td className="px-4 py-2.5 font-semibold text-slate-700 uppercase">{item.nombre}</td>
                          <td className="px-4 py-2.5 text-right font-semibold text-emerald-600">
                            {formatCurrency(item.monto)}
                          </td>
                          <td className="px-4 py-2.5">
                            <div className="flex items-center justify-end gap-1">
                              <Button size="icon" variant="ghost" className="h-7 w-7 text-amber-600 hover:bg-amber-50" onClick={() => openEdit(item)}>
                                <Pencil className="w-3 h-3" />
                              </Button>
                              <Button size="icon" variant="ghost" className="h-7 w-7 text-red-500 hover:bg-red-50" onClick={() => deleteMutation.mutate({ id: item.id })}>
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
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

        {/* Pagos */}
        <Card className="shadow-sm border-t-4 border-t-cyan-400">
          <CardHeader className="bg-cyan-500 py-2.5">
            <CardTitle className="text-sm font-semibold text-white flex items-center gap-2">
              PAGOS
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b">
                      <th className="text-left px-4 py-2 font-semibold text-slate-600">Cliente</th>
                      <th className="text-right px-4 py-2 font-semibold text-slate-600">Monto</th>
                      <th className="w-20 px-4 py-2"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagos.length === 0 ? (
                      <tr>
                        <td colSpan={3} className="text-center py-8 text-slate-400">Sin pagos</td>
                      </tr>
                    ) : (
                      pagos.map((item: any, idx: number) => (
                        <tr key={item.id} className={cn("border-b", idx % 2 === 0 ? "bg-white" : "bg-slate-50/50")}>
                          <td className="px-4 py-2.5 font-semibold text-slate-700 uppercase">{item.nombre}</td>
                          <td className="px-4 py-2.5 text-right font-semibold text-cyan-600">
                            {formatCurrency(item.monto)}
                          </td>
                          <td className="px-4 py-2.5">
                            <div className="flex items-center justify-end gap-1">
                              <Button size="icon" variant="ghost" className="h-7 w-7 text-amber-600 hover:bg-amber-50" onClick={() => openEdit(item)}>
                                <Pencil className="w-3 h-3" />
                              </Button>
                              <Button size="icon" variant="ghost" className="h-7 w-7 text-red-500 hover:bg-red-50" onClick={() => deleteMutation.mutate({ id: item.id })}>
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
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
      </div>

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? "Editar" : "Nueva"} Transaccion</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-2 gap-4 py-2">
            <div className="space-y-1.5">
              <Label>Cliente</Label>
              <Select
                value={String(form.clienteId) || ""}
                onValueChange={(v) => setForm({ ...form, clienteId: Number(v) })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleccione cliente..." />
                </SelectTrigger>
                <SelectContent>
                  {(clientes || []).map((c: any) => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Caja</Label>
              <Select
                value={String(form.cajaId) || ""}
                onValueChange={(v) => setForm({ ...form, cajaId: Number(v) })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(cajas || []).map((c: any) => (
                    <SelectItem key={c.id} value={String(c.id)}>{c.nombre}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Fecha</Label>
              <Input type="date" value={form.fecha || ""} onChange={(e) => setForm({ ...form, fecha: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label>Tipo</Label>
              <Select value={form.tipo || ""} onValueChange={(v) => setForm({ ...form, tipo: v })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="credito">Credito</SelectItem>
                  <SelectItem value="pago">Pago</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 col-span-2">
              <Label>Monto</Label>
              <Input
                type="number"
                step="0.01"
                value={form.monto || ""}
                onChange={(e) => setForm({ ...form, monto: e.target.value })}
                placeholder="0.00"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancelar</Button>
            <Button onClick={handleSubmit} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              Guardar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
