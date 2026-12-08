import { obtenerDestinos, obtenerDestinoPorId } from '../services/destinosService';

describe('destinosService (API REST)', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('obtenerDestinos devuelve la lista de destinos cuando la respuesta es exitosa', async () => {
    const mockData = [{ id: '1', nombre: 'Tokio', pais: 'Japón' }];
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockData,
    });

    const resultado = await obtenerDestinos();
    expect(globalThis.fetch).toHaveBeenCalledWith('/api/destinos');
    expect(resultado).toEqual(mockData);
  });

  test('obtenerDestinos lanza un error cuando la respuesta falla', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: false });
    await expect(obtenerDestinos()).rejects.toThrow(
      'No se pudieron cargar los destinos disponibles.'
    );
  });

  test('obtenerDestinoPorId devuelve el destino solicitado', async () => {
    const mockDestino = { id: '2', nombre: 'París', pais: 'Francia' };
    globalThis.fetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => mockDestino,
    });

    const resultado = await obtenerDestinoPorId('2');
    expect(globalThis.fetch).toHaveBeenCalledWith('/api/destinos/2');
    expect(resultado).toEqual(mockDestino);
  });

  test('obtenerDestinoPorId lanza un error si el destino no existe', async () => {
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: false });
    await expect(obtenerDestinoPorId('999')).rejects.toThrow(
      'No se encontró el destino solicitado.'
    );
  });
});