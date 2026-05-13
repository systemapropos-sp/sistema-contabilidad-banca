import { authRouter } from "./auth-router";
import { createRouter, publicQuery } from "./middleware";
import { clientesRouter } from "./routers/clientes";
import { empleadosRouter } from "./routers/empleados";
import { sociosRouter } from "./routers/socios";
import { cajasRouter } from "./routers/cajas";
import { transaccionesRouter } from "./routers/transacciones";
import { movimientosRouter } from "./routers/movimientos";
import { prestamosRouter } from "./routers/prestamos";
import { gastosRouter, tiposGastoRouter } from "./routers/gastos";
import { cuadresRouter } from "./routers/cuadres";
import { cierresRouter } from "./routers/cierres";
import { dashboardRouter } from "./routers/dashboard";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  dashboard: dashboardRouter,
  clientes: clientesRouter,
  empleados: empleadosRouter,
  socios: sociosRouter,
  cajas: cajasRouter,
  transacciones: transaccionesRouter,
  movimientos: movimientosRouter,
  prestamos: prestamosRouter,
  gastos: gastosRouter,
  tiposGasto: tiposGastoRouter,
  cuadres: cuadresRouter,
  cierres: cierresRouter,
});

export type AppRouter = typeof appRouter;
