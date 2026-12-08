import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router';
import { useQuery } from '@apollo/client/react';
import { DetalleDestino } from '../pages/DetalleDestino';
import * as destinosService from '../services/destinosService';

jest.mock('@apollo/client/react', () => ({
  useQuery: jest.fn(),
}));

const destinoMock = {
  id: '1',
  nombre: 'Tokio',
  pais: 'Japón',
  descripcion: 'Metrópolis vibrante.',
  actividadesPopulares: ['Cruce de Shibuya'],
  imagen: 'https://example.com/tokio.jpg',
};

const renderDetalle = (ruta = '/destinos/1') =>
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <Routes>
        <Route path="/destinos/:id" element={<DetalleDestino />} />
      </Routes>
    </MemoryRouter>
  );

describe('Página DetalleDestino', () => {
  afterEach(() => {
    jest.clearAllMocks();
    jest.restoreAllMocks();
  });

  test('muestra el destino (REST) junto a vuelos y hoteles (GraphQL)', async () => {
    jest.spyOn(destinosService, 'obtenerDestinoPorId').mockResolvedValue(destinoMock);
    useQuery.mockReturnValue({
      loading: false,
      error: null,
      refetch: jest.fn(),
      data: {
        vuelos: [
          { id: 'v1', aerolinea: 'ANA All Nippon', precio: 1350, fechaSalida: '2026-06-15', fechaRegreso: '2026-06-28', disponibilidad: 'Disponible', escalas: '1 escala' },
          { id: 'v2', aerolinea: 'Iberia', precio: 890, fechaSalida: '2026-05-18', fechaRegreso: '2026-05-30', disponibilidad: 'Agotado', escalas: '1 escala' },
          { id: 'v3', aerolinea: 'LATAM Airlines', precio: 1490, fechaSalida: '2026-07-02', fechaRegreso: '2026-07-16', disponibilidad: 'Últimos asientos', escalas: 'Directo' },
        ],
        hoteles: [
          { id: 'h1', nombre: 'Shinjuku Granbell Hotel', precioNoche: 185, estrellas: 4, fechas: '15 Jun - 28 Jun', disponibilidad: 'Disponible' },
          { id: 'h2', nombre: 'Pullman Hotel', precioNoche: 350, estrellas: 4, fechas: '18 May - 30 May', disponibilidad: 'Agotado' },
          { id: 'h3', nombre: 'Park Hyatt Tokyo', precioNoche: 420, estrellas: 5, fechas: '02 Jul - 16 Jul', disponibilidad: 'Últimas habitaciones' },
        ],
      },
    });

    renderDetalle();

    expect(await screen.findByText('Tokio')).toBeInTheDocument();
    expect(screen.getByText('ANA All Nippon')).toBeInTheDocument();
    expect(screen.getByText('$1350 USD')).toBeInTheDocument();
    expect(screen.getByText('Shinjuku Granbell Hotel')).toBeInTheDocument();
    expect(screen.getByText('$185 USD')).toBeInTheDocument();
  });

  test('muestra estados vacíos cuando no hay vuelos ni hoteles', async () => {
    jest.spyOn(destinosService, 'obtenerDestinoPorId').mockResolvedValue(destinoMock);
    useQuery.mockReturnValue({
      loading: false,
      error: null,
      refetch: jest.fn(),
      data: { vuelos: [], hoteles: [] },
    });

    renderDetalle();

    expect(await screen.findByText(/sin vuelos disponibles/i)).toBeInTheDocument();
    expect(screen.getByText(/sin hoteles disponibles/i)).toBeInTheDocument();
  });

  test('muestra estado de carga y error en GraphQL con botón reintentar', async () => {
    const user = userEvent.setup();
    const refetchMock = jest.fn();
    jest.spyOn(destinosService, 'obtenerDestinoPorId').mockResolvedValue(destinoMock);
    useQuery.mockReturnValue({
      loading: false,
      error: { message: 'Error GraphQL simulado' },
      data: null,
      refetch: refetchMock,
    });

    renderDetalle();

    expect(await screen.findByText(/error al consultar opciones de viaje/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /reintentar/i }));
    expect(refetchMock).toHaveBeenCalledTimes(1);
  });

  test('muestra mensaje de error cuando el destino no existe en REST', async () => {
    jest
      .spyOn(destinosService, 'obtenerDestinoPorId')
      .mockRejectedValue(new Error('No se encontró el destino solicitado.'));
    useQuery.mockReturnValue({ loading: true, error: null, data: null, refetch: jest.fn() });

    renderDetalle('/destinos/999');

    expect(await screen.findByText(/destino no encontrado/i)).toBeInTheDocument();
  });
});