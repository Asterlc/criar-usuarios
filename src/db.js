import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export function abrirBanco(caminho) {
  if (caminho !== ':memory:') {
    mkdirSync(dirname(caminho), { recursive: true });
  }

  const db = new DatabaseSync(caminho);
  db.exec(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      nome          TEXT NOT NULL,
      sobrenome     TEXT NOT NULL,
      email         TEXT NOT NULL UNIQUE COLLATE NOCASE,
      telefone      TEXT NOT NULL,
      criado_em     TEXT NOT NULL,
      atualizado_em TEXT NOT NULL
    )
  `);
  return db;
}
