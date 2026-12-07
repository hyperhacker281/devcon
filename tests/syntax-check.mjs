import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

for (const file of fs.readdirSync('ui/js').filter(file => file.endsWith('.js'))) {
  execFileSync(process.execPath, ['--check', path.join('ui/js', file)], {stdio:'inherit'});
}
console.log('Shared JavaScript syntax checks passed.');
