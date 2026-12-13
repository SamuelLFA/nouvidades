import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { getAvailablePort, stopServer, waitForServer } from '../../helpers.js';

function loadEnvFile(filePath) {
  try {
    return Object.fromEntries(
      readFileSync(filePath, 'utf8')
        .split('\n')
        .filter((line) => /^[A-Z0-9_]+=/.test(line))
        .map((line) => {
          const index = line.indexOf('=');
          return [line.slice(0, index), line.slice(index + 1)];
        }),
    );
  } catch {
    return {};
  }
}

function getExpectedPostgresMajor() {
  const compose = readFileSync(
    path.join(process.cwd(), 'compose.yaml'),
    'utf8',
  );
  return compose.match(/postgres:(\d+)/)?.[1];
}

describe('GET /api/v1/status', () => {
  let baseUrl;
  let databaseUrl;
  let serverProcess;

  beforeAll(async () => {
    databaseUrl =
      process.env.DATABASE_URL ||
      loadEnvFile(path.join(process.cwd(), '.env.development')).DATABASE_URL;

    const port = await getAvailablePort();
    baseUrl = `http://127.0.0.1:${port}`;

    const nextBin = path.join(process.cwd(), 'node_modules', '.bin', 'next');
    serverProcess = spawn(
      nextBin,
      ['start', '-p', String(port), '-H', '127.0.0.1'],
      {
        stdio: 'pipe',
        env: { ...process.env, DATABASE_URL: databaseUrl },
      },
    );

    let stderr = '';
    serverProcess.stderr?.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    try {
      await waitForServer(`${baseUrl}/api/v1/status`, serverProcess);
    } catch (error) {
      await stopServer(serverProcess);
      throw new Error(
        `${error.message}${stderr ? `\nServer stderr:\n${stderr}` : ''}`,
      );
    }
  }, 20000);

  afterAll(async () => {
    await stopServer(serverProcess);
  });

  it('returns 200 with the current timestamp and database info', async () => {
    const response = await fetch(`${baseUrl}/api/v1/status`);

    expect(response.status).toBe(200);

    const body = await response.json();

    expect(Date.parse(body.updated_at)).not.toBeNaN();
    expect(Date.parse(body.updated_at)).toBeGreaterThan(Date.now() - 60000);

    expect(body.database.version).toMatch(/^\d+(\.\d+)+/);
    expect(body.database.version.split('.')[0]).toBe(
      getExpectedPostgresMajor(),
    );
    expect(body.database.max_connections).toBeGreaterThan(0);
    expect(body.database.opened_connections).toBeGreaterThanOrEqual(1);
  });

  it('returns the real database max_connections', async () => {
    const response = await fetch(`${baseUrl}/api/v1/status`);
    const body = await response.json();

    const pool = new pg.Pool({ connectionString: databaseUrl });
    try {
      const { rows } = await pool.query('SHOW max_connections');
      expect(body.database.max_connections).toBe(
        parseInt(rows[0].max_connections, 10),
      );
    } finally {
      await pool.end();
    }
  });
});
