import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { normalize } from './data.js';

export function readInitialData() {
  const file = path.join(process.cwd(), 'data.js');
  const src = fs.readFileSync(file, 'utf8');
  const sandbox = { window: {} };
  vm.runInNewContext(src, sandbox, { timeout: 1000 });
  return normalize(sandbox.window.LEARNING_DATA);
}
