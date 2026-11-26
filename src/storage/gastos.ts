import { getDb } from './db';

export type Gasto = {
  id: number;
  concepto: string;
  precio: number;
  fecha: string;
};

// Obtener todos los gastos
export async function obtenerGastos(): Promise<Gasto[]> {
    const db = await getDb();
    const result = await db.getAllAsync<Gasto>(`SELECT * FROM gastos`);
    return result;
}

//Insertar un nuevo gasto
export async function insertarGasto(g: Gasto): Promise<void> {
    const db = await getDb();
    await db.runAsync(
        `INSERT INTO gastos (concepto, precio, fecha) VALUES (?, ?, ?)`,
        [g.concepto, g.precio, g.fecha]
    );
}

//Eliminar un gasto por su id
export async function eliminarGasto(id: number): Promise<void> {
    const db = await getDb();
    await db.runAsync(
        `DELETE FROM gastos WHERE id = ?`,
        [id]
    );
}





