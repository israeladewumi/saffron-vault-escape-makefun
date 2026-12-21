// Playtest: loads the game in headless Chrome with ?selftest=1 and
// reads the verdict the game writes into the page title.
import { spawn, execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.CHROME || '/opt/meta-chromium/chrome';
const port = 18752;
const server = spawn('node', ['serve.ts'], {
  cwd: root,
  env: { ...process.env, PORT: String(port) },
  stdio: 'pipe',
});
await new Promise(resolve => setTimeout(resolve, 900));
try {
  const dom = execFileSync(chrome, [
    '--headless=new', '--no-sandbox', '--enable-unsafe-swiftshader',
    '--virtual-time-budget=6000', '--dump-dom',
    'http://localhost:' + port + '/?selftest=1',
  ], { encoding: 'utf8', timeout: 60000 });
  const match = dom.match(/SELFTEST [^<]+/);
  console.log(match ? match[0] : 'SELFTEST NOT FOUND');
  process.exit(match && match[0].includes('PASS') ? 0 : 1);
} finally {
  server.kill();
}
