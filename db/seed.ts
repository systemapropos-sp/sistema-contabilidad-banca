import { getDb } from "../api/queries/connection";
import {
  clientes,
  empleados,
  socios,
  cajas,
  tiposGasto,
} from "./schema";

async function seed() {
  const db = getDb();

  // Insertar cajas
  await db.insert(cajas).values([
    { nombre: "MERCADO", balance: "117270.00" },
    { nombre: "VICTOR", balance: "299000.00" },
  ]).onDuplicateKeyUpdate({
    set: { balance: "117270.00" },
  });

  // Insertar clientes
  const nombresClientes = [
    "PEDRO", "SONONO", "MAXIMO", "CHILIN", "SAMUEL", "DELCIO",
    "WILLI", "ARISLEYDI", "ANDRES", "VITO", "LUCA", "RAFAEL",
    "MAMI", "PACHICA", "YOSE PAULA", "DOMINGO", "IVI", "GUILLERMO",
    "BIRUTA", "DANIEL", "FALCO EL CONSTRUCTOR", "QUESERO",
    "JUAN PLOMERO", "LA NEGRA", "YASEL", "MANUEL", "ANDRES PINTOR", "EDWARD",
    "RADAME", "ESTRELLA", "JOSE", "JULISSA", "TONY", "ELIAS"
  ];
  for (const nombre of nombresClientes) {
    await db.insert(clientes).values({ nombre }).onDuplicateKeyUpdate({
      set: { nombre },
    });
  }

  // Insertar empleados
  await db.insert(empleados).values([
    { nombre: "ROSSY", balance: "2460.00" },
    { nombre: "JULISSA", balance: "995.00" },
    { nombre: "ANDRELISA", balance: "0.00" },
    { nombre: "VICTOR GARCIA", balance: "34600.00" },
    { nombre: "YOEL", balance: "3000.00" },
  ]).onDuplicateKeyUpdate({
    set: { balance: "0.00" },
  });

  // Insertar socios
  await db.insert(socios).values([
    { nombre: "VICTOR", porcentaje: "50.00" },
    { nombre: "VALE", porcentaje: "50.00" },
  ]).onDuplicateKeyUpdate({
    set: { porcentaje: "50.00" },
  });

  // Insertar tipos de gasto
  await db.insert(tiposGasto).values([
    { nombre: "DIETA" },
    { nombre: "NOMINA" },
    { nombre: "VARIOS" },
  ]).onDuplicateKeyUpdate({
    set: { nombre: "VARIOS" },
  });

  console.log("Seed completed successfully!");
}

seed().catch(console.error);
