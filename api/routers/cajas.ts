import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { cajas, movimientosCaja } from "../../db/schema";
import { eq } from "drizzle-orm";

export const cajasRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(cajas).orderBy(cajas.id);
  }),

  create: publicQuery
    .input(z.object({ nombre: z.string().min(1) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(cajas).values({ nombre: input.nombre, balance: "0.00" });
      return { id: Number(result[0].insertId), ...input };
    }),

  update: publicQuery
    .input(z.object({ id: z.number(), nombre: z.string().min(1) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.update(cajas).set({ nombre: input.nombre }).where(eq(cajas.id, input.id));
      return { id: input.id, nombre: input.nombre };
    }),

  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(movimientosCaja).where(eq(movimientosCaja.origenId, input.id));
      await db.delete(cajas).where(eq(cajas.id, input.id));
      return { success: true };
    }),
});
