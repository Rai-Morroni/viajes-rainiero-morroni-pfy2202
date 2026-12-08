/* eslint-disable no-undef */

describe('Viajes PFY - Pruebas E2E con MSW (REST + GraphQL)', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  it('1. Carga la página de inicio y navega al listado de destinos', () => {
    cy.contains('h1', /tu próximo viaje/i).should('be.visible');
    cy.contains('a', /explorar destinos/i).click();

    cy.url().should('include', '/destinos');
    cy.contains('h1', 'Destinos disponibles').should('be.visible');
  });

  it('2. Lista los destinos desde la API REST mock y filtra mediante el buscador', () => {
    cy.visit('/destinos');

    cy.contains('Tokio').should('be.visible');
    cy.contains('París').should('be.visible');
    cy.contains('Cusco').should('be.visible');
    cy.contains('Cancún').should('be.visible');

    cy.get('input[type="search"]').type('Perú');
    cy.contains('Cusco').should('be.visible');
    cy.contains('Tokio').should('not.exist');
  });

  it('3. Selecciona un destino y carga vuelos y hoteles desde GraphQL mock', () => {
    cy.visit('/destinos');
    cy.contains('article', 'Tokio').contains('Ver vuelos y hoteles').click();

    cy.url().should('include', '/destinos/1');
    cy.contains('h1', 'Tokio').should('be.visible');

    // Validación de datos GraphQL (vuelos y hoteles)
    cy.contains('h2', 'Vuelos disponibles').should('be.visible');
    cy.contains('ANA All Nippon').should('be.visible');
    cy.contains('$1350 USD').should('be.visible');

    cy.contains('h2', 'Hoteles recomendados').should('be.visible');
    cy.contains('Shinjuku Granbell Hotel').should('be.visible');
    cy.contains('$185 USD').should('be.visible');
  });

  it('4. Maneja una ruta inexistente (404) y permite volver al inicio', () => {
    cy.visit('/ruta-inexistente');

    cy.contains('h1', '404').should('be.visible');
    cy.contains('a', /volver al inicio/i).click();

    cy.url().should('eq', 'http://localhost:5173/');
    cy.contains('h1', /tu próximo viaje/i).should('be.visible');
  });
});