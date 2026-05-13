import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { cierres } from "../../db/schema";
import { eq } from "drizzle-orm";

export const cierresRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(cierres).orderBy(cierres.id);
  }),

  create: publicQuery
    .input(
      z.object({
        anio: z.number(),
        mes: z.number(),
        ventasResumen: z.string().default("0.00"),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(cierres).values(input);
      return { id: Number(result[0].insertId), ...input };
    }),

  update: publicQuery
    .input(
      z.object({
        id: z.number(),
        anio: z.number(),
        mes: z.number(),
        ventasResumen: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(cierres)
        .set({ anio: input.anio, mes: input.mes, ventasResumen: input.ventasResumen })
        .where(eq(cierres.id, input.id));
      return { id: input.id };
    }),

  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(cierres).where(eq(cierres.id, input.id));
      return { success: true };
    }),
});
