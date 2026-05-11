# Divinity Path

Guia dark e responsivo para missoes de Divinity: Original Sin 2.

## Scripts

- `npm install`: instala dependencias, copia o WASM do SQLite e cria o banco em `public/data/divinity-path.sqlite`.
- `npm run dev`: inicia o Vite.
- `npm run build`: valida TypeScript e gera build de producao.
- `npm run db:seed`: recria o SQLite estatico a partir de `scripts/seed-database.mjs`.

## Estrutura de dados

O front carrega `public/data/divinity-path.sqlite` com `sql.js`. O progresso de cada missao fica no `localStorage`, usando o id da missao como chave logica.
