import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { cuadres } from "../../db/schema";
import { eq, desc } from "drizzle-orm";

export const cuadresRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(cuadres).orderBy(desc(cuadres.id)).limit(50);
  }),

  create: publicQuery
    .input(
      z.object({
        fecha: z.string(),
        turno: z.enum(["manana", "tarde"]),
        vendedor: z.string().min(1),
        faltante: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(cuadres).values({
        fecha: new Date(input.fecha),
        turno: input.turno,
        vendedor: input.vendedor,
        faltante: input.faltante,
      });
      return { id: Number(result[0].insertId), ...input };
    }),

  update: publicQuery
    .input(
      z.object({
        id: z.number(),
        fecha: z.string(),
        turno: z.enum(["manana", "tarde"]),
        vendedor: z.string().min(1),
        faltante: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(cuadres)
        .set({
          fecha: new Date(input.fecha),
          turno: input.turno,
          vendedor: input.vendedor,
          faltante: input.faltante,
        })
        .where(eq(cuadres.id, input.id));
      return { id: input.id };
    }),

  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(cuadres).where(eq(cuadres.id, input.id));
      return { success: true };
    }),
});
