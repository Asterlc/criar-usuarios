import Fastify from 'fastify';
import swagger from '@fastify/swagger';
import swaggerUi from '@fastify/swagger-ui';
import { abrirBanco } from './db.js';
import { criarRepositorioUsuarios } from './usuarios/repository.js';
import usuariosRoutes from './usuarios/routes.js';
import { schemasCompartilhados } from './usuarios/schemas.js';

export async function buildApp({ dbPath = ':memory:', logger = false } = {}) {
  const app = Fastify({
    logger,
    // Rejeita campos desconhecidos (400) em vez de descartá-los silenciosamente.
    ajv: { customOptions: { removeAdditional: false } },
  });

  const db = abrirBanco(dbPath);
  app.addHook('onClose', async () => db.close());

  for (const schema of schemasCompartilhados) app.addSchema(schema);

  await app.register(swagger, {
    openapi: {
      openapi: '3.1.0',
      info: {
        title: 'Cadastro de Usuários',
        description: 'Agenda simples: nome, sobrenome, e-mail e telefone.',
        version: '1.0.0',
      },
      tags: [{ name: 'Usuários', description: 'Operações de cadastro de usuários' }],
    },
    refResolver: { buildLocalReference: (json) => json.$id },
  });
  await app.register(swaggerUi, { routePrefix: '/docs' });

  await app.register(usuariosRoutes, {
    prefix: '/usuarios',
    repositorio: criarRepositorioUsuarios(db),
  });

  return app;
}
