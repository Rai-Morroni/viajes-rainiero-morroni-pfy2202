import { setupServer } from 'msw/node';
import { handlers } from './handlers';

// Configuración del servidor MSW para pruebas unitarias y de integración. Se exporta para que los tests puedan iniciar y detener el worker según sea necesario.
export const server = setupServer(...handlers);