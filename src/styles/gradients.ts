// Degradados de la app.
// Ángulo 45° (como en CSS): empieza abajo a la izquierda y termina arriba a la derecha.
export const gradients = {
  principal: {
    colors: ['#1a1054', '#255ff1'] as const,
    start: { x: 0, y: 1 },
    end: { x: 1, y: 0 },
  },
};
