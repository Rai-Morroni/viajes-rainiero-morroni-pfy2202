import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router';
import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';
import { server } from '../mocks/server';
import { Destinos } from '../pages/Destinos';
import { DetalleDestino } from '../pages/DetalleDestino';

beforeAll(() => server.listen({ onUnhandledRequest: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('Integración real con handlers de MSW (REST + GraphQL)', () => {
  test('Destinos carga los datos reales desde el handler REST de MSW', async () => {
    render(
      <MemoryRouter initialEntries={['/destinos']}>
        <Destinos />
      </MemoryRouter>
    );

    expect(await screen.findByText('Tokio')).toBeInTheDocument();
    expect(screen.getByText('París')).toBeInTheDocument();
    expect(screen.getByText('Cusco')).toBeInTheDocument();
  });

  test('DetalleDestino carga destino (REST) y vuelos/hoteles (GraphQL) desde MSW', async () => {
    const client = new ApolloClient({
      link: new HttpLink({ uri: 'http://localhost/graphql' }),
      cache: new InMemoryCache(),
    });

    render(
      <ApolloProvider client={client}>
        <MemoryRouter initialEntries={['/destinos/1']}>
          <Routes>
            <Route path="/destinos/:id" element={<DetalleDestino />} />
          </Routes>
        </MemoryRouter>
      </ApolloProvider>
    );

    expect(await screen.findByText('Tokio')).toBeInTheDocument();
    expect(await screen.findByText('ANA All Nippon')).toBeInTheDocument();
    expect(await screen.findByText('Shinjuku Granbell Hotel')).toBeInTheDocument();
  });
});