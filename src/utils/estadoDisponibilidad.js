// Función para obtener la variante de estado basada en la disponibilidad del vuelo.
export function obtenerVarianteEstado(estado) {
  if (estado === 'Disponible') return 'verde';
  if (estado === 'Agotado') return 'rojo';
  return 'amarillo';
}