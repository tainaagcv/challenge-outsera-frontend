import { setupServer } from 'msw/node'

// Sem handlers globais: cada teste declara as respostas de que precisa.
export const server = setupServer()
