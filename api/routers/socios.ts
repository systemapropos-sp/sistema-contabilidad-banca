import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { socios } from "../../db/schema";
import { eq } from "drizzle-orm";

export const sociosRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(socios).orderBy(socios.id);
  }),

  create: publicQuery
    .input(z.object({ nombre: z.string().min(1), porcentaje: z.string() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(socios).values(input);
      return { id: Number(result[0].insertId), ...input };
    }),

  update: publicQuery
    .input(z.object({ id: z.number(), nombre: z.string().min(1), porcentaje: z.string() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.update(socios).set({ nombre: input.nombre, porcentaje: input.porcentaje }).where(eq(socios.id, input.id));
      return { id: input.id, nombre: input.nombre, porcentaje: input.porcentaje };
    }),

  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(socios).where(eq(socios.id, input.id));
      return { success: true };
    }),
});
