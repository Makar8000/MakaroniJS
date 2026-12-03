// ONE-TIME: moves the season end from the old season table into config, then drops the table.
// Run `bun utils/aion/migrate-odyle-config.ts` once the new code is running, then delete this file.
import { Database } from "bun:sqlite";
import { readFileSync } from "node:fs";
import { join } from "node:path";

const file = join(Bun.env.DATA_DIR ?? join(import.meta.dirname, "../../data"), "aion.db"); // same rule as db.ts
const db = new Database(file, { readwrite: true, strict: true }); // no `create`: a wrong path fails instead
const backup = `${file}.${Date.now()}.bak`;
db.run("VACUUM INTO ?", [backup]);
db.transaction(() => {
  db.run(readFileSync(join(import.meta.dirname, "aion-schema.sql"), "utf8")); // config + its defaults, if still missing
  // OR IGNORE: keeps a season end already set through the new /odyle update-season.
  db.run("INSERT OR IGNORE INTO config (key, value) SELECT 'season_end_time', ends_at FROM season");
  db.run("DROP TABLE season");
})();
db.close();
console.log(`Migrated ${file}\nBackup: ${backup}`);
