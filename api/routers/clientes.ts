import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { clientes, transaccionesClientes } from "../../db/schema";
import { eq, like, sql } from "drizzle-orm";

export const clientesRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(clientes).orderBy(clientes.id);
  }),

  search: publicQuery
    .input(z.object({ query: z.string() }))
    .query(async ({ input }) => {
      const db = getDb();
      return db
        .select()
        .from(clientes)
        .where(like(clientes.nombre, `%${input.query}%`))
        .orderBy(clientes.id);
    }),

  getById: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const result = await db
        .select()
        .from(clientes)
        .where(eq(clientes.id, input.id))
        .limit(1);
      return result[0] || null;
    }),

  create: publicQuery
    .input(z.object({ nombre: z.string().min(1) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(clientes).values({ nombre: input.nombre });
      return { id: Number(result[0].insertId), nombre: input.nombre };
    }),

  update: publicQuery
    .input(z.object({ id: z.number(), nombre: z.string().min(1) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(clientes)
        .set({ nombre: input.nombre })
        .where(eq(clientes.id, input.id));
      return { id: input.id, nombre: input.nombre };
    }),

  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(transaccionesClientes).where(eq(transaccionesClientes.clienteId, input.id));
      await db.delete(clientes).where(eq(clientes.id, input.id));
      return { success: true };
    }),

  balanceGlobal: publicQuery.query(async () => {
    const db = getDb();
    const result = await db
      .select({
        clienteId: transaccionesClientes.clienteId,
        nombre: clientes.nombre,
        totalCreditos: sql<string>`SUM(CASE WHEN ${transaccionesClientes.tipo} = 'credito' THEN ${transaccionesClientes.monto} ELSE 0 END)`,
        totalPagos: sql<string>`SUM(CASE WHEN ${transaccionesClientes.tipo} = 'pago' THEN ${transaccionesClientes.monto} ELSE 0 END)`,
      })
      .from(transaccionesClientes)
      .innerJoin(clientes, eq(transaccionesClientes.clienteId, clientes.id))
      .groupBy(transaccionesClientes.clienteId, clientes.nombre);

    return result.map((r) => ({
      clienteId: r.clienteId,
      nombre: r.nombre,
      balance: parseFloat(r.totalCreditos) - parseFloat(r.totalPagos),
    }));
  }),
});
