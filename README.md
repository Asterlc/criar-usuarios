# Cadastro de Usuários

API REST de agenda simples (nome, sobrenome, e-mail e telefone), documentada com Swagger/OpenAPI 3.1.

**Stack:** Node.js 22.13+ (ESM), Fastify 5, @fastify/swagger + @fastify/swagger-ui, SQLite nativo (`node:sqlite`), testes com `node:test`.

## Executar

```bash
npm install
npm start        # ou: npm run dev (reinicia ao salvar)
```

- Swagger UI: http://localhost:3000/docs
- Especificação OpenAPI (JSON): http://localhost:3000/docs/json

Variáveis de ambiente opcionais: `PORT` (3000), `HOST` (0.0.0.0), `DB_PATH` (`data/usuarios.db`).

## Endpoints

| Método | Rota             | Descrição                          | Respostas          |
|--------|------------------|------------------------------------|--------------------|
| GET    | `/usuarios`      | Lista todos os usuários            | 200                |
| GET    | `/usuarios/{id}` | Busca um usuário                   | 200, 404           |
| POST   | `/usuarios`      | Cadastra um usuário                | 201, 400, 409      |
| PUT    | `/usuarios/{id}` | Atualiza todos os dados            | 200, 400, 404, 409 |
| DELETE | `/usuarios/{id}` | Remove um usuário                  | 204, 404           |

Corpo de POST/PUT (todos obrigatórios, campos extras são rejeitados):

```json
{
  "nome": "Maria",
  "sobrenome": "Silva",
  "email": "maria.silva@exemplo.com",
  "telefone": "+55 (11) 91234-5678"
}
```

Regras: e-mail válido e único (sem diferenciar maiúsculas, salvo em minúsculas); telefone com 8 a 20 caracteres entre dígitos, espaços, `()`, `-` e `+` inicial.

## Testes

```bash
npm test
```

## Estrutura

```
src/
  server.js              # inicialização do servidor
  app.js                 # montagem do Fastify + Swagger
  db.js                  # conexão e criação da tabela SQLite
  usuarios/
    schemas.js           # JSON Schemas (validação + documentação)
    repository.js        # acesso a dados
    routes.js            # endpoints
test/
  usuarios.test.js
```
