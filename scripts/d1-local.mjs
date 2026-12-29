// Imitación mínima de D1 sobre node:sqlite, solo para pruebas locales (en memoria).
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';

export function localD1() {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('../db/schema.sql', import.meta.url), 'utf8'));
  return {
    raw: db,
    prepare(sql) {
      const st = db.prepare(sql);
      let args = [];
      // D1 usa ?1, ?2…: node:sqlite los enlaza por nombre.
      const named = () => Object.fromEntries(args.map((v, i) => ['?' + (i + 1), v ?? null]));
      const call = (m) => (args.length ? st[m](named()) : st[m]());
      const api = {
        bind(...a) { args = a; return api; },
        async first() { return call('get') ?? null; },
        async run() { call('run'); return { success: true }; },
      };
      return api;
    },
  };
}
