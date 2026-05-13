import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { transaccionesClientes, transaccionesSocios, clientes, socios, cajas } from "../../db/schema";
import { eq, and, sql } from "drizzle-orm";

export const transaccionesRouter = createRouter({
  // Transacciones de Clientes
  listClientes: publicQuery
    .input(z.object({ fecha: z.string() }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      const conditions = input?.fecha
        ? eq(transaccionesClientes.fecha, new Date(input.fecha))
        : undefined;

      const result = await db
        .select({
          id: transaccionesClientes.id,
          clienteId: transaccionesClientes.clienteId,
          nombre: clientes.nombre,
          cajaId: transaccionesClientes.cajaId,
          cajaNombre: cajas.nombre,
          fecha: transaccionesClientes.fecha,
          tipo: transaccionesClientes.tipo,
          monto: transaccionesClientes.monto,
        })
        .from(transaccionesClientes)
        .innerJoin(clientes, eq(transaccionesClientes.clienteId, clientes.id))
        .innerJoin(cajas, eq(transaccionesClientes.cajaId, cajas.id))
        .where(conditions)
        .orderBy(transaccionesClientes.id);

      return result;
    }),

  createCliente: publicQuery
    .input(
      z.object({
        clienteId: z.number(),
        cajaId: z.number(),
        fecha: z.string(),
        tipo: z.enum(["credito", "pago"]),
        monto: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(transaccionesClientes).values({
        clienteId: input.clienteId,
        cajaId: input.cajaId,
        fecha: new Date(input.fecha),
        tipo: input.tipo,
        monto: input.monto,
      });
      return { id: Number(result[0].insertId), ...input };
    }),

  updateCliente: publicQuery
    .input(
      z.object({
        id: z.number(),
        clienteId: z.number(),
        cajaId: z.number(),
        fecha: z.string(),
        tipo: z.enum(["credito", "pago"]),
        monto: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(transaccionesClientes)
        .set({
          clienteId: input.clienteId,
          cajaId: input.cajaId,
          fecha: new Date(input.fecha),
          tipo: input.tipo,
          monto: input.monto,
        })
        .where(eq(transaccionesClientes.id, input.id));
      return { id: input.id };
    }),

  deleteCliente: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(transaccionesClientes).where(eq(transaccionesClientes.id, input.id));
      return { success: true };
    }),

  // Transacciones de Socios
  listSocios: publicQuery.query(async () => {
    const db = getDb();
    return db
      .select({
        id: transaccionesSocios.id,
        socioId: transaccionesSocios.socioId,
        nombre: socios.nombre,
        cajaId: transaccionesSocios.cajaId,
        cajaNombre: cajas.nombre,
        fecha: transaccionesSocios.fecha,
        tipo: transaccionesSocios.tipo,
        monto: transaccionesSocios.monto,
      })
      .from(transaccionesSocios)
      .innerJoin(socios, eq(transaccionesSocios.socioId, socios.id))
      .innerJoin(cajas, eq(transaccionesSocios.cajaId, cajas.id))
      .orderBy(transaccionesSocios.id);
  }),

  createSocio: publicQuery
    .input(
      z.object({
        socioId: z.number(),
        cajaId: z.number(),
        fecha: z.string(),
        tipo: z.enum(["entrada", "salida"]),
        monto: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(transaccionesSocios).values({
        socioId: input.socioId,
        cajaId: input.cajaId,
        fecha: new Date(input.fecha),
        tipo: input.tipo,
        monto: input.monto,
      });
      return { id: Number(result[0].insertId), ...input };
    }),

  deleteSocio: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(transaccionesSocios).where(eq(transaccionesSocios.id, input.id));
      return { success: true };
    }),
});
