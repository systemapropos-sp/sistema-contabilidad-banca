import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  decimal,
  bigint,
  date,
  int,
  json,
  tinyint,
} from "drizzle-orm/mysql-core";

// Usuarios del sistema (ya existe, adaptada)
export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// Clientes
export const clientes = mysqlTable("clientes", {
  id: serial("id").primaryKey(),
  nombre: varchar("nombre", { length: 255 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
});

export type Cliente = typeof clientes.$inferSelect;
export type InsertCliente = typeof clientes.$inferInsert;

// Empleados
export const empleados = mysqlTable("empleados", {
  id: serial("id").primaryKey(),
  nombre: varchar("nombre", { length: 255 }).notNull(),
  balance: decimal("balance", { precision: 12, scale: 2 }).default("0.00").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
});

export type Empleado = typeof empleados.$inferSelect;
export type InsertEmpleado = typeof empleados.$inferInsert;

// Socios
export const socios = mysqlTable("socios", {
  id: serial("id").primaryKey(),
  nombre: varchar("nombre", { length: 255 }).notNull(),
  porcentaje: decimal("porcentaje", { precision: 5, scale: 2 }).default("50.00").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
});

export type Socio = typeof socios.$inferSelect;
export type InsertSocio = typeof socios.$inferInsert;

// Cajas
export const cajas = mysqlTable("cajas", {
  id: serial("id").primaryKey(),
  nombre: varchar("nombre", { length: 255 }).notNull(),
  balance: decimal("balance", { precision: 12, scale: 2 }).default("0.00").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
});

export type Caja = typeof cajas.$inferSelect;
export type InsertCaja = typeof cajas.$inferInsert;

// Transacciones de Clientes (Créditos y Pagos)
export const transaccionesClientes = mysqlTable("transacciones_clientes", {
  id: serial("id").primaryKey(),
  clienteId: bigint("cliente_id", { mode: "number", unsigned: true }).notNull(),
  cajaId: bigint("caja_id", { mode: "number", unsigned: true }).notNull(),
  fecha: date("fecha").notNull(),
  tipo: mysqlEnum("tipo", ["credito", "pago"]).notNull(),
  monto: decimal("monto", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TransaccionCliente = typeof transaccionesClientes.$inferSelect;
export type InsertTransaccionCliente = typeof transaccionesClientes.$inferInsert;

// Transacciones de Socios
export const transaccionesSocios = mysqlTable("transacciones_socios", {
  id: serial("id").primaryKey(),
  socioId: bigint("socio_id", { mode: "number", unsigned: true }).notNull(),
  cajaId: bigint("caja_id", { mode: "number", unsigned: true }).notNull(),
  fecha: date("fecha").notNull(),
  tipo: mysqlEnum("tipo", ["entrada", "salida"]).notNull(),
  monto: decimal("monto", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TransaccionSocio = typeof transaccionesSocios.$inferSelect;
export type InsertTransaccionSocio = typeof transaccionesSocios.$inferInsert;

// Movimientos de Caja (Transferencias)
export const movimientosCaja = mysqlTable("movimientos_caja", {
  id: serial("id").primaryKey(),
  fecha: date("fecha").notNull(),
  origenId: bigint("origen_id", { mode: "number", unsigned: true }).notNull(),
  destinoId: bigint("destino_id", { mode: "number", unsigned: true }).notNull(),
  monto: decimal("monto", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MovimientoCaja = typeof movimientosCaja.$inferSelect;
export type InsertMovimientoCaja = typeof movimientosCaja.$inferInsert;

// Prestamos
export const prestamos = mysqlTable("prestamos", {
  id: serial("id").primaryKey(),
  empleadoId: bigint("empleado_id", { mode: "number", unsigned: true }).notNull(),
  fecha: date("fecha").notNull(),
  tipo: mysqlEnum("tipo", ["prestamo", "pago", "faltante"]).notNull(),
  monto: decimal("monto", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Prestamo = typeof prestamos.$inferSelect;
export type InsertPrestamo = typeof prestamos.$inferInsert;

// Tipos de Gasto (Categorías)
export const tiposGasto = mysqlTable("tipos_gasto", {
  id: serial("id").primaryKey(),
  nombre: varchar("nombre", { length: 100 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TipoGasto = typeof tiposGasto.$inferSelect;
export type InsertTipoGasto = typeof tiposGasto.$inferInsert;

// Gastos
export const gastos = mysqlTable("gastos", {
  id: serial("id").primaryKey(),
  tipoGastoId: bigint("tipo_gasto_id", { mode: "number", unsigned: true }).notNull(),
  fecha: date("fecha").notNull(),
  concepto: varchar("concepto", { length: 255 }).notNull(),
  monto: decimal("monto", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Gasto = typeof gastos.$inferSelect;
export type InsertGasto = typeof gastos.$inferInsert;

// Cuadre Diario
export const cuadres = mysqlTable("cuadres", {
  id: serial("id").primaryKey(),
  fecha: date("fecha").notNull(),
  turno: mysqlEnum("turno", ["manana", "tarde"]).notNull(),
  vendedor: varchar("vendedor", { length: 255 }).notNull(),
  faltante: decimal("faltante", { precision: 12, scale: 2 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Cuadre = typeof cuadres.$inferSelect;
export type InsertCuadre = typeof cuadres.$inferInsert;

// Cierres Mensuales
export const cierres = mysqlTable("cierres", {
  id: serial("id").primaryKey(),
  anio: int("anio").notNull(),
  mes: int("mes").notNull(),
  ventasResumen: decimal("ventas_resumen", { precision: 14, scale: 2 }).default("0.00").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Cierre = typeof cierres.$inferSelect;
export type InsertCierre = typeof cierres.$inferInsert;
