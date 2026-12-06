// Applies infra/migrations/*.sql to the database in the root .env
// (ExtraOrbital writes POSTGRES_URL / POSTGRES_URL_NON_POOLING there).
// Usage:
//   node scripts/local/migrate.mjs            # apply pending files in order
//   node scripts/local/migrate.mjs --fresh    # drop + recreate public schema first
//   node scripts/local/migrate.mjs --status   # list files only
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import pg from 'pg';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..', '..');
const migrationsDir = join(root, 'infra', 'migrations');

function loadEnv(...files) {
  const env = {};
  for (const f of files) {
    let raw = '';
    try { raw = readFileSync(f, 'utf8'); } catch { continue; }
    for (const line of raw.split('\n')) {
      const m = line.match(/^\s*([^#=\s]+)\s*=\s*(.*?)\s*$/);
      if (!m) continue;
      let v = m[2];
      if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
      env[m[1]] = v;
    }
  }
  return env;
}

const env = loadEnv(join(root, '.env'), join(root, '.env.local'));
const url = env.POSTGRES_URL_NON_POOLING || env.POSTGRES_URL || env.DATABASE_URL;
if (!url) {
  console.error('No POSTGRES_URL / POSTGRES_URL_NON_POOLING in .env — run: npx extraorbital add postgres');
  process.exit(1);
}

const files = readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort();
const args = new Set(process.argv.slice(2));

if (args.has('--status')) {
  const db = new pg.Client({ connectionString: url });
  await db.connect();
  const done = await db.query(`SELECT to_regclass('public.users') IS NOT NULL AS has_users`);
  console.log('database:', new URL(url).hostname, new URL(url).pathname);
  console.log('has_users_table:', done.rows[0].has_users);
  console.log('migrations:', files.join(', '));
  await db.end();
  process.exit(0);
}

const db = new pg.Client({ connectionString: url });
await db.connect();

if (args.has('--fresh')) {
  // Managed Postgres does not let the app role drop schema public (it is owned
  // by pg_database_owner), so drop the app's own tables instead.
  console.log('dropping app tables in public…');
  await db.query(`
    DO $$
    DECLARE r record;
    BEGIN
      FOR r IN
        SELECT tablename FROM pg_tables
         WHERE schemaname = 'public' AND tableowner = current_user
      LOOP
        EXECUTE format('DROP TABLE IF EXISTS public.%I CASCADE', r.tablename);
      END LOOP;
    END $$;`);
}

for (const file of files) {
  const sql = readFileSync(join(migrationsDir, file), 'utf8');
  try {
    await db.query('BEGIN');
    await db.query(sql);
    await db.query('COMMIT');
    console.log('ok   ', file);
  } catch (err) {
    await db.query('ROLLBACK').catch(() => {});
    console.error('FAIL ', file);
    console.error(err.message);
    if (err.position) {
      const upto = sql.slice(0, Number(err.position));
      console.error('at line', upto.split('\n').length, ':', upto.split('\n').pop());
    }
    await db.end();
    process.exit(1);
  }
}
const check = await db.query(`
  SELECT
    (SELECT count(*) FROM pg_tables WHERE schemaname = 'public')::int AS tables,
    (SELECT count(*) FROM pg_policies WHERE schemaname = 'public')::int AS policies,
    (SELECT extversion FROM pg_extension WHERE extname = 'vector') AS vector`);
console.log('done: ', JSON.stringify(check.rows[0]));
await db.end();
