import { ApolloClient, InMemoryCache, HttpLink } from '@apollo/client';
import { BASE_URL } from '../utils/baseUrl';

// Cliente GraphQL compartido por la aplicación: usa el endpoint interceptado por
// MSW y una caché en memoria para reutilizar resultados durante la sesión.
export const apolloClient = new ApolloClient({
  link: new HttpLink({ uri: `${BASE_URL}graphql` }),
  cache: new InMemoryCache(),
});