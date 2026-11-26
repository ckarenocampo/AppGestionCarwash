// Utilidades para filtrar por periodo (hoy, semana, mes).
// Se comparten entre Ingresos, Gastos y Reportes para que todos calculen igual.

export type Periodo = 'hoy' | 'semana' | 'mes';

export const opcionesPeriodo: { value: Periodo; label: string; icon: string }[] = [
  { value: 'hoy', label: 'Hoy', icon: 'calendar-today' },
  { value: 'semana', label: 'Semana', icon: 'calendar-week' },
  { value: 'mes', label: 'Mes', icon: 'calendar-month' },
];

// Fecha desde la que empieza el periodo: hoy 00:00, lunes de esta semana o día 1 del mes
export function inicioPeriodo(p: Periodo): Date {
  const inicio = new Date();
  inicio.setHours(0, 0, 0, 0);

  if (p === 'semana') {
    const diaSemana = inicio.getDay(); // 0 = domingo, 1 = lunes... (getDay, no getDate)
    const diasDesdeLunes = (diaSemana + 6) % 7;
    inicio.setDate(inicio.getDate() - diasDesdeLunes);
  }
  if (p === 'mes') {
    inicio.setDate(1);
  }
  return inicio;
}

// Filtra cualquier lista que tenga "fecha" (ingresos, gastos...) por periodo
export function filtrarPorPeriodo<T extends { fecha: string }>(lista: T[], p: Periodo): T[] {
  const desde = inicioPeriodo(p);
  return lista.filter((item) => new Date(item.fecha) >= desde);
}

// Formatea un monto: 1234.5 -> "$1,234.50"
export function formatoMoneda(valor: number): string {
  return `$${valor.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
