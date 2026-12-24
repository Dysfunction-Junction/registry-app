// Rebuilds functions/vendor/pattern-analyzer from the sibling pattern-analyzer
// repo. Only functions/ is uploaded on deploy, so the package must live inside it.
// Run after changing pattern-analyzer: npm run vendor:analyzer && npm install
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const functionsDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const source = resolve(functionsDir, '../../pattern-analyzer');
const target = join(functionsDir, 'vendor/pattern-analyzer');
const tsc = join(functionsDir, 'node_modules/typescript/bin/tsc');

if (!existsSync(join(source, 'package.json'))) {
  throw new Error(`pattern-analyzer not found at ${source}`);
}

rmSync(join(target, 'dist'), { recursive: true, force: true });
execFileSync(
  process.execPath,
  [tsc, '-p', join(source, 'tsconfig.json'), '--outDir', join(target, 'dist'), '--sourceMap', 'false', '--declarationMap', 'false'],
  { stdio: 'inherit' }
);

const { name, version, license, main, types } = JSON.parse(
  readFileSync(join(source, 'package.json'), 'utf8')
);
const commit = execFileSync('git', ['-C', source, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
writeFileSync(
  join(target, 'package.json'),
  JSON.stringify({ name, version, private: true, license, main, types, vendoredFrom: commit }, null, 2) + '\n'
);
console.log(`Vendored ${name}@${version} from ${commit}`);
