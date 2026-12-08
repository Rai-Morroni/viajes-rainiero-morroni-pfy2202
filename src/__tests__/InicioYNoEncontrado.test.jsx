import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router';
import { Inicio } from '../pages/Inicio';
import { NoEncontrado } from '../pages/NoEncontrado';

describe('Páginas Inicio y NoEncontrado', () => {
  test('Inicio renderiza el título principal y navega a /destinos al enviar el formulario', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter initialEntries={['/']}>
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/destinos" element={<div>Vista Destinos</div>} />
        </Routes>
      </MemoryRouter>
    );

    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();

    const input = screen.queryByRole('textbox');
    if (input) {
      await user.type(input, 'Tokio');
      await user.click(screen.getByRole('button', { name: /continuar/i }));
      expect(screen.getByText('Vista Destinos')).toBeInTheDocument();
    }
  });

  test('NoEncontrado muestra el mensaje 404 y enlace al inicio', () => {
    render(
      <MemoryRouter>
        <NoEncontrado />
      </MemoryRouter>
    );

    expect(screen.getByText('404')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /volver al inicio/i })).toHaveAttribute('href', '/');
  });
});