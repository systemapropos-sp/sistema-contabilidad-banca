import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { movimientosCaja, cajas } from "../../db/schema";
import { eq, and, gte, lte } from "drizzle-orm";

export const movimientosRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    const origenAlias = "origen";
    const destinoAlias = "destino";

    const result = await db
      .select({
        id: movimientosCaja.id,
        fecha: movimientosCaja.fecha,
        origenId: movimientosCaja.origenId,
        origenNombre: cajas.nombre,
        destinoId: movimientosCaja.destinoId,
        destinoNombre: cajas.nombre,
        monto: movimientosCaja.monto,
      })
      .from(movimientosCaja)
      .innerJoin(cajas, eq(movimientosCaja.origenId, cajas.id))
      .orderBy(movimientosCaja.id);

    // Get destino names in a separate query for simplicity
    const cajasList = await db.select().from(cajas);
    const cajasMap = new Map(cajasList.map((c) => [c.id, c.nombre]));

    return result.map((r) => ({
      ...r,
      destinoNombre: cajasMap.get(r.destinoId) || "",
    }));
  }),

  create: publicQuery
    .input(
      z.object({
        fecha: z.string(),
        origenId: z.number(),
        destinoId: z.number(),
        monto: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const result = await db.insert(movimientosCaja).values({
        fecha: new Date(input.fecha),
        origenId: input.origenId,
        destinoId: input.destinoId,
        monto: input.monto,
      });
      return { id: Number(result[0].insertId), ...input };
    }),

  delete: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(movimientosCaja).where(eq(movimientosCaja.id, input.id));
      return { success: true };
    }),
});
