import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

// Devuelve siempre la misma conexión (no abre la base cada vez)
export async function getDb() {
  if (!db) {
    db = await SQLite.openDatabaseAsync('carwash.db');
  }
  return db;
}

// Se llama una vez al abrir la app
export async function initDb() {
  const db = await getDb();
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS servicios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      precio_base REAL NULL
    );

    CREATE TABLE IF NOT EXISTS ingresos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      servicio_id INTEGER NOT NULL,      
      servicio_nombre TEXT NOT NULL,      
      precio_base REAL NULL,              
      precio REAL NOT NULL,      
      comentario TEXT NULL,         
      fecha TEXT NOT NULL,
      FOREIGN KEY (servicio_id) REFERENCES servicios(id)
    );

    CREATE TABLE IF NOT EXISTS gastos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      concepto TEXT NOT NULL,
      precio REAL NOT NULL,
      fecha TEXT NOT NULL
    );
  `);
}