const SQLITE_CONSTRAINT_UNIQUE = 2067;

export class EmailDuplicadoError extends Error {
  constructor(email) {
    super(`Já existe um usuário com o e-mail ${email}`);
    this.name = 'EmailDuplicadoError';
  }
}

function paraUsuario(linha) {
  if (!linha) return null;
  return {
    id: linha.id,
    nome: linha.nome,
    sobrenome: linha.sobrenome,
    email: linha.email,
    telefone: linha.telefone,
    criadoEm: linha.criado_em,
    atualizadoEm: linha.atualizado_em,
  };
}

function tratarErroUnique(err, email) {
  if (err?.errcode === SQLITE_CONSTRAINT_UNIQUE) {
    throw new EmailDuplicadoError(email);
  }
  throw err;
}

export function criarRepositorioUsuarios(db) {
  const stmts = {
    listar: db.prepare('SELECT * FROM usuarios ORDER BY nome, sobrenome, id'),
    buscarPorId: db.prepare('SELECT * FROM usuarios WHERE id = ?'),
    inserir: db.prepare(`
      INSERT INTO usuarios (nome, sobrenome, email, telefone, criado_em, atualizado_em)
      VALUES (:nome, :sobrenome, :email, :telefone, :agora, :agora)
    `),
    atualizar: db.prepare(`
      UPDATE usuarios
         SET nome = :nome, sobrenome = :sobrenome, email = :email,
             telefone = :telefone, atualizado_em = :agora
       WHERE id = :id
    `),
    remover: db.prepare('DELETE FROM usuarios WHERE id = ?'),
  };

  return {
    listar() {
      return stmts.listar.all().map(paraUsuario);
    },

    buscarPorId(id) {
      return paraUsuario(stmts.buscarPorId.get(id));
    },

    criar({ nome, sobrenome, email, telefone }) {
      const agora = new Date().toISOString();
      try {
        const { lastInsertRowid } = stmts.inserir.run({ nome, sobrenome, email, telefone, agora });
        return this.buscarPorId(Number(lastInsertRowid));
      } catch (err) {
        tratarErroUnique(err, email);
      }
    },

    atualizar(id, { nome, sobrenome, email, telefone }) {
      const agora = new Date().toISOString();
      try {
        const { changes } = stmts.atualizar.run({ id, nome, sobrenome, email, telefone, agora });
        return changes === 0 ? null : this.buscarPorId(id);
      } catch (err) {
        tratarErroUnique(err, email);
      }
    },

    remover(id) {
      return stmts.remover.run(id).changes > 0;
    },
  };
}
