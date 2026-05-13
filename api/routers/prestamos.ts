import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { prestamos, empleados } from "../../db/schema";
import { eq } from "drizzle-orm";

export const prestamosRouter = createRouter({
  list: publicQuery
    .input(z.object({ fecha: z.string() }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      const result = await db
        .select({
          id: prestamos.id,
          empleadoId: prestamos.empleadoId,
          nombre: empleados.nombre,
          fecha: prestamos.fecha,
          tipo: prestamos.tipo,
          monto: prestamos.monto,
        })
        .from(prestamos)
        .innerJoin(empleados, eq(prestamos.empleadoId, empleados.id))
        .orderBy(prestamos.id);

      return result.filter((r) => {
        if (!input?.fecha) return true;
        const f = new Date(r.fecha).toISOString().split("T")[0];
        return f === input.fecha;
      });
    }),

  create: publicQuery
    .input(
      z.object({
        empleadoId: z.number(),
        fecha: z.string(),
        tipo: z.enum(["prestamo", "pago", "faltante"]),
        monto: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(prestamos).values({
        empleadoId: input.empleadoId,
        fecha: new Date(input.fecha),
        tipo: input.tipo,
        monto: input.monto,
      });
      return { id: Number(result[0].insertId), ...input };
    }),

  update: publicQuery
    .input(
      z.object({
        id: z.number(),
        empleadoId: z.number(),
        fecha: z.string(),
        tipo: z.enum(["prestamo", "pago", "faltante"]),
        monto: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(prestamos)
        .set({
          empleadoId: input.empleadoId,
          fecha: new Date(input.fecha),
          tipo: input.tipo,
          monto: input.monto,
        })
        .where(eq(prestamos.id, input.id));
      return { id: input.id };
    }),

  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(prestamos).where(eq(prestamos.id, input.id));
      return { success: true };
    }),
});
