import { getDb } from './db';

export type Servicio = {
  id: number;
  nombre: string;
  precio_base: number;
};

// Obtener todos los servicios  
export async function obtenerServicios(): Promise<Servicio[]> {
    const db = await getDb();
    const result = await db.getAllAsync<Servicio>(`SELECT * FROM servicios`);
    return result;
}

//Insertar un nuevo servicio
export async function insertarServicio(s: Servicio): Promise<void> {
    const db = await getDb();
    await db.runAsync(
        `INSERT INTO servicios (nombre, precio_base) VALUES (?, ?)`,
        [s.nombre, s.precio_base]
    );
}

//Eliminar un servicio por su id
export async function eliminarServicio(id: number): Promise<void> {
    const db = await getDb();
    await db.runAsync(
        `DELETE FROM servicios WHERE id = ?`,
        [id]
    );
}