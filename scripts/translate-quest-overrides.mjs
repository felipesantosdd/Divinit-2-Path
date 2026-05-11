import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const importedPath = resolve("src/data/imported-quests.json");
const seedPath = resolve("scripts/seed-database.mjs");
const outPath = resolve("src/data/quest-pt-overrides.json");

function sleep(ms) {
  return new Promise((resolveSleep) => setTimeout(resolveSleep, ms));
}

function actRouteIds() {
  const seed = readFileSync(seedPath, "utf8");
  return [
    ...new Set(
      [...seed.matchAll(/routeMission\("([^"]+)", "act-[34]"/g)].map((match) => match[1]),
    ),
  ];
}

function cleanSourceText(text) {
  return String(text)
    .replace(/Divinity: Original Sin II/g, "Divinity: Original Sin 2")
    .replace(/Divinity Original Sin 2 \(DOS ?2\)\s*\./gi, "Divinity: Original Sin 2.")
    .replace(/\s+/g, " ")
    .trim();
}

function applyGlossary(text) {
  return String(text)
    .replace(/Lady Vengeance/g, "Dama Vingadora")
    .replace(/Lady Vingança/g, "Dama Vingadora")
    .replace(/Fonte Collar/g, "Coleira Antiessência")
    .replace(/Colar de Fonte/g, "Coleira Antiessência")
    .replace(/Colar da Fonte/g, "Coleira Antiessência")
    .replace(/Fonte Vampirismo/g, "Vampirismo de Essência")
    .replace(/Vampirismo de Origem/g, "Vampirismo de Essência")
    .replace(/\bFonte\b/g, "Essência")
    .replace(/\bfontes\b/gi, "Essencialistas")
    .replace(/\bSourcerers\b/g, "Essencialistas")
    .replace(/\bSourcerer\b/g, "Essencialista")
    .replace(/\bMagisters\b/g, "Mestres")
    .replace(/\bMagister\b/g, "Mestre")
    .replace(/Voidwokens/g, "Criaturas do Vazio")
    .replace(/Voidwoken/g, "Criaturas do Vazio")
    .replace(/Reaper's Coast/g, "Costa do Ceifador")
    .replace(/Costa de Reaper/g, "Costa do Ceifador")
    .replace(/Driftwood/g, "Floresta Flutuante")
    .replace(/Hall of Echoes/g, "Salão dos Ecos")
    .replace(/Salão de Echoes/g, "Salão dos Ecos")
    .replace(/Godwoken/g, "Escolhido dos Deuses")
    .replace(/Pet Pal/g, "Amigo dos Animais")
    .replace(/Wrecker's Cave/g, "Caverna dos Naufrágios")
    .replace(/Caverna de Wrecker/g, "Caverna dos Naufrágios")
    .replace(/Source/g, "Essência")
    .replace(/Bless\b/g, "Abençoar")
    .replace(/Spirit Vision/g, "Visão Espiritual")
    .replace(/Dallis/g, "Dallis")
    .replace(/\s+/g, " ")
    .trim();
}

async function translateText(text) {
  const cleaned = cleanSourceText(text);

  if (!cleaned) {
    return "";
  }

  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=pt&dt=t&q=${encodeURIComponent(cleaned)}`;
  const response = await fetch(url, {
    headers: {
      "user-agent": "Mozilla/5.0 DivinityPathTranslator/1.0",
    },
  });

  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }

  const payload = await response.json();
  return applyGlossary(payload[0].map((part) => part[0]).join(""));
}

async function translateList(list) {
  const translated = [];

  for (const item of list ?? []) {
    translated.push(await translateText(item));
    await sleep(80);
  }

  return translated.filter(Boolean);
}

async function main() {
  const imported = JSON.parse(readFileSync(importedPath, "utf8")).quests;
  const ids = actRouteIds();
  const existing = existsSync(outPath)
    ? JSON.parse(readFileSync(outPath, "utf8"))
    : { quests: {}, failed: [] };
  const overrides = existing.quests ?? {};
  const failed = existing.failed ?? [];

  function saveProgress() {
    const payload = {
      generatedAt: new Date().toISOString(),
      source: importedPath,
      scope: "act-3-act-4",
      quests: overrides,
      failed,
    };

    if (!existsSync(dirname(outPath))) {
      mkdirSync(dirname(outPath), { recursive: true });
    }

    writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`);
  }

  for (const id of ids) {
    if (overrides[id]) {
      console.log(`SKIP ${id}`);
      continue;
    }

    const quest = imported[id];

    if (!quest) {
      failed.push({ id, error: "Sem dados importados" });
      saveProgress();
      continue;
    }

    try {
      overrides[id] = {
        summary: await translateText(quest.summary),
        objectives: await translateList(quest.objectives),
        steps: await translateList(quest.steps),
        tips: await translateList(quest.tips),
      };
      console.log(`OK ${id}`);
      saveProgress();
    } catch (error) {
      failed.push({ id, error: error.message });
      console.log(`FAIL ${id}: ${error.message}`);
      saveProgress();
    }
  }

  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

main();
