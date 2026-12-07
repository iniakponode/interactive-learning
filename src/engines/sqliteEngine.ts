import initSqlJs, { Database, SqlJsStatic } from 'sql.js';

let sqlPromise: Promise<SqlJsStatic> | null = null;

export async function getSqlEngine(): Promise<SqlJsStatic> {
  if (!sqlPromise) {
    sqlPromise = initSqlJs({
      locateFile: () => './sql-wasm.wasm',
    });
  }
  return sqlPromise;
}

export interface SqlResultSet {
  columns: string[];
  values: (string | number | null | Uint8Array)[][];
}

export async function executeSqlScript(
  seedSql: string,
  userSql: string
): Promise<{
  ok: boolean;
  results: SqlResultSet[];
  error?: string;
}> {
  let db: Database | null = null;
  try {
    const SQL = await getSqlEngine();
    db = new SQL.Database();
    if (seedSql.trim()) {
      db.run(seedSql);
    }
    const rawResults = db.exec(userSql);
    return {
      ok: true,
      results: rawResults.map((r) => ({
        columns: r.columns,
        values: r.values,
      })),
    };
  } catch (err) {
    return {
      ok: false,
      results: [],
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    if (db) {
      db.close();
    }
  }
}
