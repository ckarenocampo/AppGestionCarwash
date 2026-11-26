import { getDb } from './db';

export type Ingreso = {
  id: number;
  servicio_id: number;
  servicio_nombre: string;
  precio_base: number | null;
  precio: number;
  comentario: string | null;
  fecha: string;
};

// Obtener todos los ingresos
export async function obtenerIngresos(): Promise<Ingreso[]> {
    const db = await getDb();
    const result = await db.getAllAsync<Ingreso>(`SELECT * FROM ingresos`);
    return result;
}

//Insertar un nuevo ingreso
export async function insertarIngreso(i: Ingreso): Promise<void> {
    const db = await getDb();
    await db.runAsync(
        `INSERT INTO ingresos (servicio_id, servicio_nombre, precio_base, precio, comentario, fecha) VALUES (?, ?, ?, ?, ?, ?)`,
        [i.servicio_id, i.servicio_nombre, i.precio_base, i.precio, i.comentario, i.fecha]
    );
}

//Eliminar un ingreso por su id
export async function eliminarIngreso(id: number): Promise<void> {
    const db = await getDb();
    await db.runAsync(
        `DELETE FROM ingresos WHERE id = ?`,
        [id]
    );
}



