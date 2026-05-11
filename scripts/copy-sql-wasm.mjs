import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

const source = resolve("node_modules/sql.js/dist/sql-wasm.wasm");
const target = resolve("public/sql-wasm.wasm");

if (!existsSync(source)) {
  throw new Error("sql-wasm.wasm nao encontrado. Rode npm install novamente.");
}

mkdirSync(dirname(target), { recursive: true });
copyFileSync(source, target);
