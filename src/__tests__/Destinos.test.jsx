import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { Destinos } from '../pages/Destinos';
import * as destinosService from '../services/destinosService';

const destinosMock = [
  {
    id: '1',
    nombre: 'Tokio',
    pais: 'Japón',
    descripcion: 'Metrópolis vibrante.',
    actividadesPopulares: ['Cruce de Shibuya', 'Monte Fuji'],
    imagen: 'https://example.com/tokio.jpg',
  },
  {
    id: '3',
    nombre: 'Cusco',
    pais: 'Perú',
    descripcion: 'Puerta a Machu Picchu.',
    actividadesPopulares: ['Machu Picchu', 'Valle Sagrado'],
    imagen: 'https://example.com/cusco.jpg',
  },
];

describe('Página Destinos', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('muestra indicador de carga y luego renderiza los destinos obtenidos vía REST', async () => {
    jest.spyOn(destinosService, 'obtenerDestinos').mockResolvedValue(destinosMock);

    render(
      <MemoryRouter initialEntries={['/destinos']}>
        <Destinos />
      </MemoryRouter>
    );

    expect(screen.getByText(/cargando destinos/i)).toBeInTheDocument();

    expect(await screen.findByText('Tokio')).toBeInTheDocument();
    expect(screen.getByText('Cusco')).toBeInTheDocument();
    expect(screen.getByText('Japón')).toBeInTheDocument();
    expect(screen.getByText('Machu Picchu')).toBeInTheDocument();
  });

  test('filtra destinos por búsqueda y muestra mensaje cuando no hay coincidencias', async () => {
    const user = userEvent.setup();
    jest.spyOn(destinosService, 'obtenerDestinos').mockResolvedValue(destinosMock);

    render(
      <MemoryRouter initialEntries={['/destinos']}>
        <Destinos />
      </MemoryRouter>
    );

    await screen.findByText('Tokio');

    const input = screen.getByPlaceholderText(/buscar por ciudad o país/i);
    await user.type(input, 'Perú');

    expect(screen.getByText('Cusco')).toBeInTheDocument();
    expect(screen.queryByText('Tokio')).not.toBeInTheDocument();

    await user.clear(input);
    await user.type(input, 'Antártida');

    expect(screen.getByText(/sin coincidencias/i)).toBeInTheDocument();
  });

  test('muestra mensaje de error y permite reintentar la carga', async () => {
    const user = userEvent.setup();
    const spy = jest
      .spyOn(destinosService, 'obtenerDestinos')
      .mockRejectedValueOnce(new Error('Fallo de conexión'))
      .mockResolvedValueOnce(destinosMock);

    render(
      <MemoryRouter initialEntries={['/destinos']}>
        <Destinos />
      </MemoryRouter>
    );

    expect(await screen.findByText(/error al cargar destinos/i)).toBeInTheDocument();
    expect(screen.getByText('Fallo de conexión')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /reintentar/i }));

    await waitFor(() => {
      expect(screen.getByText('Tokio')).toBeInTheDocument();
    });
    expect(spy).toHaveBeenCalledTimes(2);
  });
});