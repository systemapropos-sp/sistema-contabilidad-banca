import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { gastos, tiposGasto } from "../../db/schema";
import { eq, desc } from "drizzle-orm";

export const gastosRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db
      .select({
        id: gastos.id,
        tipoGastoId: gastos.tipoGastoId,
        tipoNombre: tiposGasto.nombre,
        fecha: gastos.fecha,
        concepto: gastos.concepto,
        monto: gastos.monto,
      })
      .from(gastos)
      .innerJoin(tiposGasto, eq(gastos.tipoGastoId, tiposGasto.id))
      .orderBy(desc(gastos.id))
      .limit(100);
  }),

  create: publicQuery
    .input(
      z.object({
        tipoGastoId: z.number(),
        fecha: z.string(),
        concepto: z.string().min(1),
        monto: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(gastos).values({
        tipoGastoId: input.tipoGastoId,
        fecha: new Date(input.fecha),
        concepto: input.concepto,
        monto: input.monto,
      });
      return { id: Number(result[0].insertId), ...input };
    }),

  update: publicQuery
    .input(
      z.object({
        id: z.number(),
        tipoGastoId: z.number(),
        fecha: z.string(),
        concepto: z.string().min(1),
        monto: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(gastos)
        .set({
          tipoGastoId: input.tipoGastoId,
          fecha: new Date(input.fecha),
          concepto: input.concepto,
          monto: input.monto,
        })
        .where(eq(gastos.id, input.id));
      return { id: input.id };
    }),

  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(gastos).where(eq(gastos.id, input.id));
      return { success: true };
    }),
});

export const tiposGastoRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(tiposGasto).orderBy(tiposGasto.id);
  }),

  create: publicQuery
    .input(z.object({ nombre: z.string().min(1) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(tiposGasto).values(input);
      return { id: Number(result[0].insertId), ...input };
    }),

  update: publicQuery
    .input(z.object({ id: z.number(), nombre: z.string().min(1) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.update(tiposGasto).set({ nombre: input.nombre }).where(eq(tiposGasto.id, input.id));
      return { id: input.id, nombre: input.nombre };
    }),

  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(gastos).where(eq(gastos.tipoGastoId, input.id));
      await db.delete(tiposGasto).where(eq(tiposGasto.id, input.id));
      return { success: true };
    }),
});
