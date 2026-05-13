import { trpc } from "@/providers/trpc";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Receipt,
  Banknote,
  ArrowRight,
  Loader2,
  AlertCircle,
  Plus,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router";
import { cn } from "@/lib/utils";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("es-DO", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function Dashboard() {
  const { data, isLoading, error } = trpc.dashboard.summary.useQuery();
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96 text-red-600 gap-2">
        <AlertCircle className="w-5 h-5" />
        Error cargando datos
      </div>
    );
  }

  const cajas = data?.cajas || [];
  const balanceGlobal = data?.balanceGlobal;
  const creditosHoy = data?.creditosHoy;
  const pagosHoy = data?.pagosHoy;
  const gastosHoy = data?.gastosHoy;
  const prestamos = data?.prestamos;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Resumen general del sistema</p>
      </div>

      {/* Cajas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {cajas.map((caja) => (
          <Card
            key={caja.id}
            className="border-l-4 border-l-blue-500 shadow-sm hover:shadow-md transition-shadow"
          >
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{caja.nombre}</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    RD$ {formatCurrency(parseFloat(caja.balance))}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">Balance Actual</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Grid principal */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Balance Global Clientes */}
        <Card className="lg:row-span-2 shadow-sm">
          <CardHeader className="pb-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-lg">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <Wallet className="w-4 h-4" />
                BALANCE GLOBAL CLIENTES
              </CardTitle>
              <span className="text-lg font-bold">
                ${formatCurrency(balanceGlobal?.total || 0)}
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-[360px] overflow-y-auto">
              {(balanceGlobal?.detalle || []).map((item: any) => (
                <div
                  key={item.clienteId}
                  className="flex items-center justify-between px-4 py-2.5 border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors"
                >
                  <span className="text-sm font-medium text-slate-700 uppercase">{item.nombre}</span>
                  <span className="text-sm font-semibold text-red-600">
                    {formatCurrency(item.balance)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Creditos Hoy */}
        <Card className="shadow-sm border-t-4 border-t-red-500">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-red-700 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                CREDITOS HOY
              </CardTitle>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-slate-900">
                  {formatCurrency(creditosHoy?.total || 0)}
                </span>
                <Button
                  size="icon"
                  variant="outline"
                  className="h-7 w-7 border-red-200 text-red-600 hover:bg-red-50"
                  onClick={() => navigate("/transacciones-clientes")}
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="max-h-[140px] overflow-y-auto space-y-1">
              {(creditosHoy?.items || []).map((item: any) => (
                <div key={item.id} className="flex items-center justify-between py-1.5">
                  <span className="text-sm font-medium text-slate-700 uppercase">{item.nombre}</span>
                  <span className="text-sm font-semibold text-red-600">{formatCurrency(parseFloat(item.monto))}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Gastos Hoy */}
        <Card className="shadow-sm border-t-4 border-t-amber-400">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-amber-700 flex items-center gap-2">
                <Receipt className="w-4 h-4" />
                GASTOS HOY
              </CardTitle>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-slate-900">
                  {formatCurrency(gastosHoy?.total || 0)}
                </span>
                <Button
                  size="icon"
                  variant="outline"
                  className="h-7 w-7 border-amber-200 text-amber-600 hover:bg-amber-50"
                  onClick={() => navigate("/gastos")}
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="max-h-[140px] overflow-y-auto space-y-1">
              {(gastosHoy?.items || []).map((item: any) => (
                <div key={item.id} className="flex items-center justify-between py-1.5">
                  <span className="text-sm font-medium text-slate-700 uppercase">{item.concepto}</span>
                  <span className="text-sm font-semibold text-slate-700">{formatCurrency(parseFloat(item.monto))}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Pagos Hoy */}
        <Card className="shadow-sm border-t-4 border-t-emerald-500">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-emerald-700 flex items-center gap-2">
                <TrendingDown className="w-4 h-4" />
                PAGOS HOY
              </CardTitle>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-slate-900">
                  {formatCurrency(pagosHoy?.total || 0)}
                </span>
                <Button
                  size="icon"
                  variant="outline"
                  className="h-7 w-7 border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                  onClick={() => navigate("/transacciones-clientes")}
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="max-h-[140px] overflow-y-auto space-y-1">
              {(pagosHoy?.items || []).map((item: any) => (
                <div key={item.id} className="flex items-center justify-between py-1.5">
                  <span className="text-sm font-medium text-slate-700 uppercase">{item.nombre}</span>
                  <span className="text-sm font-semibold text-emerald-600">{formatCurrency(parseFloat(item.monto))}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Prestamos */}
        <Card className="shadow-sm border-t-4 border-t-cyan-500">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-semibold text-cyan-700 flex items-center gap-2">
                <Banknote className="w-4 h-4" />
                PRESTAMOS
              </CardTitle>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">
                  E: {formatCurrency(prestamos?.entregados || 0)} | R: {formatCurrency(prestamos?.pagos || 0)}
                </span>
                <Button
                  size="icon"
                  variant="outline"
                  className="h-7 w-7 border-cyan-200 text-cyan-600 hover:bg-cyan-50"
                  onClick={() => navigate("/prestamos")}
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="space-y-3">
              <div>
                <p className="text-xs font-semibold text-cyan-600 uppercase mb-1.5">Entregados (Salida)</p>
                <div className="max-h-[80px] overflow-y-auto space-y-1">
                  {(prestamos?.items || [])
                    .filter((p: any) => p.tipo === "prestamo")
                    .map((item: any) => (
                      <div key={item.id} className="flex items-center justify-between py-1">
                        <span className="text-sm text-slate-600">Empleado #{item.empleadoId}</span>
                        <span className="text-sm font-semibold text-cyan-600">{formatCurrency(parseFloat(item.monto))}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Movimiento de Caja */}
      <Button
        variant="secondary"
        className="w-full h-12 text-sm font-semibold bg-slate-800 hover:bg-slate-900 text-white shadow-md"
        onClick={() => navigate("/movimiento-caja")}
      >
        <ArrowRight className="w-4 h-4 mr-2" />
        MOV. CAJA - Transferencias entre Cajas
      </Button>
    </div>
  );
}
