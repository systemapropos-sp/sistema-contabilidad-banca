import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { empleados, prestamos } from "../../db/schema";
import { eq } from "drizzle-orm";

export const empleadosRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(empleados).orderBy(empleados.id);
  }),

  getById: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const result = await db.select().from(empleados).where(eq(empleados.id, input.id)).limit(1);
      return result[0] || null;
    }),

  create: publicQuery
    .input(z.object({ nombre: z.string().min(1) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(empleados).values({ nombre: input.nombre, balance: "0.00" });
      return { id: Number(result[0].insertId), ...input };
    }),

  update: publicQuery
    .input(z.object({ id: z.number(), nombre: z.string().min(1) }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.update(empleados).set({ nombre: input.nombre }).where(eq(empleados.id, input.id));
      return { id: input.id, nombre: input.nombre };
    }),

  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(prestamos).where(eq(prestamos.empleadoId, input.id));
      await db.delete(empleados).where(eq(empleados.id, input.id));
      return { success: true };
    }),
});
