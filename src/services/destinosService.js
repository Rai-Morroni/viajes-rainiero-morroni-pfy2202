import { BASE_URL } from '../utils/baseUrl';

// Acceso a los endpoints REST simulados por MSW. Los errores HTTP se convierten
// en excepciones para que las páginas puedan mostrar un estado de error explícito.
export async function obtenerDestinos() {
  const respuesta = await fetch(`${BASE_URL}api/destinos`);
  if (!respuesta.ok) {
    throw new Error('No se pudieron cargar los destinos disponibles.');
  }
  return respuesta.json();
}

// Solicita un destino individual; el ID forma parte de la ruta REST.
export async function obtenerDestinoPorId(id) {
  const respuesta = await fetch(`${BASE_URL}api/destinos/${id}`);
  if (!respuesta.ok) {
    throw new Error('No se encontró el destino solicitado.');
  }
  return respuesta.json();
}