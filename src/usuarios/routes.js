import { EmailDuplicadoError } from './repository.js';
import { rotas } from './schemas.js';

function naoEncontrado(reply, id) {
  return reply.code(404).send({
    statusCode: 404,
    error: 'Not Found',
    message: `Usuário ${id} não encontrado`,
  });
}

function normalizar({ nome, sobrenome, email, telefone }) {
  return {
    nome: nome.trim(),
    sobrenome: sobrenome.trim(),
    email: email.trim().toLowerCase(),
    telefone: telefone.trim(),
  };
}

export default async function usuariosRoutes(app, { repositorio }) {
  app.setErrorHandler((err, request, reply) => {
    if (err instanceof EmailDuplicadoError) {
      return reply.code(409).send({ statusCode: 409, error: 'Conflict', message: err.message });
    }
    return reply.send(err);
  });

  app.get('/', { schema: rotas.listar }, async () => repositorio.listar());

  app.get('/:id', { schema: rotas.buscar }, async (request, reply) => {
    const usuario = repositorio.buscarPorId(request.params.id);
    return usuario ?? naoEncontrado(reply, request.params.id);
  });

  app.post('/', { schema: rotas.criar }, async (request, reply) => {
    const usuario = repositorio.criar(normalizar(request.body));
    return reply.code(201).header('location', `${request.url.replace(/\/$/, '')}/${usuario.id}`).send(usuario);
  });

  app.put('/:id', { schema: rotas.atualizar }, async (request, reply) => {
    const usuario = repositorio.atualizar(request.params.id, normalizar(request.body));
    return usuario ?? naoEncontrado(reply, request.params.id);
  });

  app.delete('/:id', { schema: rotas.remover }, async (request, reply) => {
    if (!repositorio.remover(request.params.id)) return naoEncontrado(reply, request.params.id);
    return reply.code(204).send();
  });
}
