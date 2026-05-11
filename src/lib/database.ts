import initSqlJs from "sql.js";
import type { GuideTab, Mission, RouteStep } from "../types";

type DbRow = Record<string, unknown>;

async function openDatabase() {
  const SQL = await initSqlJs({
    locateFile: () => "/sql-wasm.wasm",
  });
  const response = await fetch("/data/divinity-path.sqlite");

  if (!response.ok) {
    throw new Error("Nao foi possivel carregar o banco SQLite do guia.");
  }

  const bytes = new Uint8Array(await response.arrayBuffer());
  return new SQL.Database(bytes);
}

function rowsFromResult<T>(rows: DbRow[]): T[] {
  return rows as T[];
}

function selectRows(db: Awaited<ReturnType<typeof openDatabase>>, sql: string, params: unknown[] = []) {
  const statement = db.prepare(sql);
  statement.bind(params);

  const rows: DbRow[] = [];
  while (statement.step()) {
    rows.push(statement.getAsObject());
  }
  statement.free();
  return rows;
}

export async function loadGuideData() {
  const db = await openDatabase();

  try {
    const tabs = rowsFromResult<GuideTab>(
      selectRows(
        db,
        "select id, label, act, description from guide_tabs order by sort_order asc",
      ),
    );

    const missionRows = selectRows(
      db,
      `select
        id,
        tab_id as tabId,
        category,
        status,
        title,
        location,
        suggested_level as suggestedLevel,
        act,
        start_act_id as startActId,
        end_act_id as endActId,
        start_act_label as startActLabel,
        end_act_label as endActLabel,
        next_quest as nextQuest,
        summary,
        objectives_json as objectives,
        npcs_json as npcs,
        steps_json as steps,
        tips_json as tips
      from missions
      order by sort_order asc`,
    );

    const missions = missionRows.map((mission) => ({
      ...mission,
      objectives: JSON.parse(String(mission.objectives)),
      npcs: JSON.parse(String(mission.npcs)),
      steps: JSON.parse(String(mission.steps)),
      tips: JSON.parse(String(mission.tips)),
    })) as Mission[];

    const routeSteps = rowsFromResult<RouteStep>(
      selectRows(
        db,
        `select
          id,
          act_id as actId,
          type,
          title,
          body,
          mission_id as missionId
        from route_steps
        order by act_id asc, sort_order asc`,
      ),
    );

    return { tabs, missions, routeSteps };
  } finally {
    db.close();
  }
}
