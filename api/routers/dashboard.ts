import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import {
  cajas,
  clientes,
  transaccionesClientes,
  gastos,
  prestamos,
  movimientosCaja,
} from "../../db/schema";
import { eq, sql, and, gte } from "drizzle-orm";

export const dashboardRouter = createRouter({
  summary: publicQuery.query(async () => {
    const db = getDb();
    const today = new Date().toISOString().split("T")[0];

    // Balances de cajas
    const cajasList = await db.select().from(cajas);

    // Balance global de clientes
    const balanceClientes = await db
      .select({
        clienteId: transaccionesClientes.clienteId,
        nombre: clientes.nombre,
        totalCreditos: sql<string>`SUM(CASE WHEN ${transaccionesClientes.tipo} = 'credito' THEN ${transaccionesClientes.monto} ELSE 0 END)`,
        totalPagos: sql<string>`SUM(CASE WHEN ${transaccionesClientes.tipo} = 'pago' THEN ${transaccionesClientes.monto} ELSE 0 END)`,
      })
      .from(transaccionesClientes)
      .innerJoin(clientes, eq(transaccionesClientes.clienteId, clientes.id))
      .groupBy(transaccionesClientes.clienteId, clientes.nombre);

    // Créditos de hoy
    const creditosHoy = await db
      .select({
        id: transaccionesClientes.id,
        clienteId: transaccionesClientes.clienteId,
        nombre: clientes.nombre,
        monto: transaccionesClientes.monto,
      })
      .from(transaccionesClientes)
      .innerJoin(clientes, eq(transaccionesClientes.clienteId, clientes.id))
      .where(
        and(
          eq(transaccionesClientes.tipo, "credito"),
          sql`DATE(${transaccionesClientes.fecha}) = ${today}`
        )
      );

    // Pagos de hoy
    const pagosHoy = await db
      .select({
        id: transaccionesClientes.id,
        clienteId: transaccionesClientes.clienteId,
        nombre: clientes.nombre,
        monto: transaccionesClientes.monto,
      })
      .from(transaccionesClientes)
      .innerJoin(clientes, eq(transaccionesClientes.clienteId, clientes.id))
      .where(
        and(
          eq(transaccionesClientes.tipo, "pago"),
          sql`DATE(${transaccionesClientes.fecha}) = ${today}`
        )
      );

    // Gastos de hoy
    const gastosHoy = await db
      .select()
      .from(gastos)
      .where(sql`DATE(${gastos.fecha}) = ${today}`);

    // Préstamos totales
    const prestamosList = await db
      .select({
        id: prestamos.id,
        empleadoId: prestamos.empleadoId,
        tipo: prestamos.tipo,
        monto: prestamos.monto,
      })
      .from(prestamos)
      .where(sql`DATE(${prestamos.fecha}) = ${today}`);

    const totalPrestamosEntregados = prestamosList
      .filter((p) => p.tipo === "prestamo")
      .reduce((sum, p) => sum + parseFloat(p.monto), 0);
    const totalPrestamosPagos = prestamosList
      .filter((p) => p.tipo === "pago")
      .reduce((sum, p) => sum + parseFloat(p.monto), 0);

    // Total créditos, pagos, gastos
    const totalCreditos = creditosHoy.reduce((sum, c) => sum + parseFloat(c.monto), 0);
    const totalPagos = pagosHoy.reduce((sum, p) => sum + parseFloat(p.monto), 0);
    const totalGastos = gastosHoy.reduce((sum, g) => sum + parseFloat(g.monto), 0);
    const totalBalanceGlobal = balanceClientes.reduce(
      (sum, b) => sum + (parseFloat(b.totalCreditos) - parseFloat(b.totalPagos)),
      0
    );

    return {
      cajas: cajasList,
      balanceGlobal: { total: totalBalanceGlobal, detalle: balanceClientes },
      creditosHoy: { total: totalCreditos, items: creditosHoy },
      pagosHoy: { total: totalPagos, items: pagosHoy },
      gastosHoy: { total: totalGastos, items: gastosHoy },
      prestamos: {
        entregados: totalPrestamosEntregados,
        pagos: totalPrestamosPagos,
        items: prestamosList,
      },
    };
  }),
});
