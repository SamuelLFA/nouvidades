import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export const dynamic = 'force-dynamic';

export async function GET() {
  const [versionResult, maxConnectionsResult, openedConnectionsResult] =
    await pool.query(`
      SHOW server_version;
      SHOW max_connections;
      SELECT count(*)::int AS opened_connections
      FROM pg_stat_activity
      WHERE datname = current_database();
    `);

  return Response.json({
    updated_at: new Date().toISOString(),
    database: {
      version: versionResult.rows[0].server_version,
      max_connections: parseInt(
        maxConnectionsResult.rows[0].max_connections,
        10,
      ),
      opened_connections: openedConnectionsResult.rows[0].opened_connections,
    },
  });
}
