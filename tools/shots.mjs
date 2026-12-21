// Screenshot tool: renders the four ?shot= scenes in headless Chrome
// at 1280x720 and converts PNG to JPEG under the 262144-byte cap.
import { spawn, execFileSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { statSync } from 'node:fs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const chrome = process.env.CHROME || '/opt/meta-chromium/chrome';
const port = 18751;
const scenes = [
  ['cover', '1-cover.jpg'],
  ['dial', '2-dial.jpg'],
  ['atlas', '3-atlas.jpg'],
  ['finale', '4-finale.jpg'],
];

const server = spawn('node', ['serve.ts'], {
  cwd: root,
  env: { ...process.env, PORT: String(port) },
  stdio: 'pipe',
});
await new Promise(resolve => setTimeout(resolve, 900));
try {
  for (const [scene, file] of scenes) {
    const png = join('/tmp', 'saffron-' + scene + '.png');
    execFileSync(chrome, [
      '--headless=new', '--no-sandbox', '--hide-scrollbars',
      '--enable-unsafe-swiftshader', '--force-device-scale-factor=1',
      '--window-size=1280,720', '--virtual-time-budget=6000',
      '--screenshot=' + png,
      'http://localhost:' + port + '/?shot=' + scene,
    ], { stdio: 'pipe', timeout: 60000 });
    const jpg = join(root, 'screenshots', file);
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', png, '-q:v', '4', jpg]);
    console.log(file, statSync(jpg).size, 'bytes');
  }
} finally {
  server.kill();
}
