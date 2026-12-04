const campos = {
  nome: { type: 'string', minLength: 1, maxLength: 100, examples: ['Maria'] },
  sobrenome: { type: 'string', minLength: 1, maxLength: 100, examples: ['Silva'] },
  email: { type: 'string', format: 'email', maxLength: 254, examples: ['maria.silva@exemplo.com'] },
  telefone: {
    type: 'string',
    pattern: '^\\+?[0-9 ()-]{8,20}$',
    description: 'Dígitos, espaços, parênteses, hífen e "+" opcional no início (8 a 20 caracteres)',
    examples: ['+55 (11) 91234-5678'],
  },
};

const usuarioEntrada = {
  $id: 'UsuarioEntrada',
  type: 'object',
  additionalProperties: false,
  required: ['nome', 'sobrenome', 'email', 'telefone'],
  properties: campos,
};

const usuario = {
  $id: 'Usuario',
  type: 'object',
  required: ['id', 'nome', 'sobrenome', 'email', 'telefone', 'criadoEm', 'atualizadoEm'],
  properties: {
    id: { type: 'integer', examples: [1] },
    ...campos,
    criadoEm: { type: 'string', format: 'date-time' },
    atualizadoEm: { type: 'string', format: 'date-time' },
  },
};

const erro = {
  $id: 'Erro',
  type: 'object',
  properties: {
    statusCode: { type: 'integer' },
    error: { type: 'string' },
    message: { type: 'string' },
  },
};

export const schemasCompartilhados = [usuarioEntrada, usuario, erro];

const paramsId = {
  type: 'object',
  required: ['id'],
  properties: { id: { type: 'integer', minimum: 1, description: 'ID do usuário' } },
};

const tags = ['Usuários'];
const ref = (id) => ({ $ref: `${id}#` });

export const rotas = {
  listar: {
    tags,
    summary: 'Lista todos os usuários',
    response: { 200: { type: 'array', items: ref('Usuario') } },
  },
  buscar: {
    tags,
    summary: 'Busca um usuário pelo ID',
    params: paramsId,
    response: { 200: ref('Usuario'), 404: ref('Erro') },
  },
  criar: {
    tags,
    summary: 'Cadastra um novo usuário',
    body: ref('UsuarioEntrada'),
    response: { 201: ref('Usuario'), 400: ref('Erro'), 409: ref('Erro') },
  },
  atualizar: {
    tags,
    summary: 'Atualiza todos os dados de um usuário',
    params: paramsId,
    body: ref('UsuarioEntrada'),
    response: { 200: ref('Usuario'), 400: ref('Erro'), 404: ref('Erro'), 409: ref('Erro') },
  },
  remover: {
    tags,
    summary: 'Remove um usuário',
    params: paramsId,
    response: { 204: { type: 'null', description: 'Usuário removido' }, 404: ref('Erro') },
  },
};
