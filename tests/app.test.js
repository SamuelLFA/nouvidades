import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

function getAvailablePort() {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close((err) => (err ? reject(err) : resolve(port)));
    });
  });
}

async function waitForServer(url, child, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(
        `Next.js server exited prematurely (code=${child.exitCode}, signal=${child.signalCode})`,
      );
    }

    try {
      await fetch(url);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }

  throw new Error(`Timed out waiting for Next.js server at ${url}`);
}

function stopServer(child) {
  if (!child || child.exitCode !== null || child.signalCode !== null) {
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const forceKillTimer = setTimeout(() => {
      child.kill('SIGKILL');
    }, 5000);

    child.once('exit', () => {
      clearTimeout(forceKillTimer);
      resolve();
    });

    child.kill('SIGTERM');
  });
}

describe('Next.js production server', () => {
  let serverProcess;
  let baseUrl;

  beforeAll(async () => {
    const port = await getAvailablePort();
    baseUrl = `http://127.0.0.1:${port}`;

    const nextBin = path.join(process.cwd(), 'node_modules', '.bin', 'next');
    serverProcess = spawn(
      nextBin,
      ['start', '-p', String(port), '-H', '127.0.0.1'],
      {
        stdio: 'pipe',
      },
    );

    let stderr = '';
    serverProcess.stderr?.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    try {
      await waitForServer(`${baseUrl}/__ready_check__`, serverProcess);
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

  it('returns 200 and shows "Work in progress." on the home page', async () => {
    const response = await fetch(`${baseUrl}/`);

    expect(response.status).toBe(200);

    const html = await response.text();
    expect(html).toContain('Work in progress.');
  });

  it('returns 404 for a non-existent route', async () => {
    const response = await fetch(`${baseUrl}/this-page-does-not-exist`);

    expect(response.status).toBe(404);
  });
});
