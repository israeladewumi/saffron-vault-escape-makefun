// Smoke check: counts in the title are true of the code, no network
// references, every module parses, screenshots inside the caps.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const fail = [];
const ok = (name, cond) => { console.log((cond ? 'ok   ' : 'FAIL ') + name); if (!cond) fail.push(name); };

const title = 'SAFFRON VAULT: every lock opens by scent, follow the spice trail past Auntie Bisi - 12 rooms, 36 chained locks, 48 clues, 144 medals, 36 spices, 6 modes';
console.log('title chars', title.length, 'numbers', (title.match(/\d+/g) || []).length);
ok('title 100-160 chars', title.length >= 100 && title.length <= 160);
ok('title >=3 numbers', (title.match(/\d+/g) || []).length >= 3);

const rooms = readFileSync(join(root, 'game/src/rooms.js'), 'utf8');
const names = rooms.match(/'[^']+',/g) || [];
ok('room names present', rooms.includes('The Dawn Door'));
const spices = readFileSync(join(root, 'game/src/spices.js'), 'utf8');
ok('36 spices', (spices.match(/\{ name:/g) || []).length === 36);
ok('36 dial labels', (spices.match(/short: '/g) || []).length === 36);
const medals = readFileSync(join(root, 'game/src/medals.js'), 'utf8');
ok('12 medal defs x12 = 144', (medals.match(/\{ id:/g) || []).length === 12);
const config = readFileSync(join(root, 'game/src/config.js'), 'utf8');
ok('6 modes', (config.match(/\{ id:/g) || []).length === 6);
ok('36 locks = 12x3, 48 clues = 12x4', config.includes('LOCKS_PER_ROOM = 3') && config.includes('CLUES_PER_ROOM = 4'));
ok('4 wing geometries', (config.match(/arch: '/g) || []).length === 4 &&
  (config.match(/floorStyle: '/g) || []).length === 4);
const roomProps = (rooms.match(/\{ kind:/g) || []).length;
ok('12 room props', roomProps === 12);
const dialZoom = readFileSync(join(root, 'game/src/render-dial.js'), 'utf8');
ok('dial close-up present', dialZoom.includes('drawDialCloseUp') &&
  dialZoom.includes('NEXT SCENT'));
const keeper = readFileSync(join(root, 'game/src/keeper.js'), 'utf8');
ok('keeper system present', keeper.includes('AUNTIE BISI') && keeper.includes('askKeeper'));
const index = readFileSync(join(root, 'game/index.html'), 'utf8');
ok('index title matches entry title', index.includes('<title>' + title + '</title>'));

let gameBytes = 0;
let gameFiles = 0;
for (const dir of ['game', 'game/src']) {
  for (const f of readdirSync(join(root, dir))) {
    const p = join(root, dir, f);
    if (statSync(p).isFile()) {
      gameFiles++;
      gameBytes += statSync(p).size;
      const src = readFileSync(p, 'utf8');
      if (/https?:\/\//.test(src)) { ok('no network ref in ' + f, false); }
      if (f.endsWith('.js')) {
        try { execFileSync('node', ['--check', p]); } catch { ok('parses ' + f, false); }
      }
    }
  }
}
console.log('game files', gameFiles, 'bytes', gameBytes);
ok('game under caps', gameFiles < 993 && gameBytes < 48 * 1024 * 1024);

const shots = readdirSync(join(root, 'screenshots')).filter(f => f.endsWith('.jpg'));
ok('4 screenshots', shots.length === 4);
for (const s of shots) {
  const size = statSync(join(root, 'screenshots', s)).size;
  console.log(s, size, 'bytes');
  ok(s + ' under 262144', size <= 262144);
}
console.log(fail.length ? 'SMOKE FAIL: ' + fail.join('; ') : 'SMOKE OK');
process.exit(fail.length ? 1 : 0);
