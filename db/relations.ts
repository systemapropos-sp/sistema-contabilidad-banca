import { relations } from "drizzle-orm";
import {
  clientes,
  empleados,
  socios,
  cajas,
  transaccionesClientes,
  transaccionesSocios,
  movimientosCaja,
  prestamos,
  tiposGasto,
  gastos,
  cuadres,
  cierres,
} from "./schema";

export const clientesRelations = relations(clientes, ({ many }) => ({
  transacciones: many(transaccionesClientes),
}));

export const transaccionesClientesRelations = relations(transaccionesClientes, ({ one }) => ({
  cliente: one(clientes, {
    fields: [transaccionesClientes.clienteId],
    references: [clientes.id],
  }),
  caja: one(cajas, {
    fields: [transaccionesClientes.cajaId],
    references: [cajas.id],
  }),
}));

export const empleadosRelations = relations(empleados, ({ many }) => ({
  prestamos: many(prestamos),
}));

export const prestamosRelations = relations(prestamos, ({ one }) => ({
  empleado: one(empleados, {
    fields: [prestamos.empleadoId],
    references: [empleados.id],
  }),
}));

export const sociosRelations = relations(socios, ({ many }) => ({
  transacciones: many(transaccionesSocios),
}));

export const transaccionesSociosRelations = relations(transaccionesSocios, ({ one }) => ({
  socio: one(socios, {
    fields: [transaccionesSocios.socioId],
    references: [socios.id],
  }),
  caja: one(cajas, {
    fields: [transaccionesSocios.cajaId],
    references: [cajas.id],
  }),
}));

export const cajasRelations = relations(cajas, ({ many }) => ({
  transaccionesCliente: many(transaccionesClientes),
  transaccionesSocio: many(transaccionesSocios),
}));

export const tiposGastoRelations = relations(tiposGasto, ({ many }) => ({
  gastos: many(gastos),
}));

export const gastosRelations = relations(gastos, ({ one }) => ({
  tipoGasto: one(tiposGasto, {
    fields: [gastos.tipoGastoId],
    references: [tiposGasto.id],
  }),
}));
