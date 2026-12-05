import { readFile } from 'node:fs/promises';
import { buildReview } from './review.mjs';

const fixture = new URL('../fixtures/exercise.json', import.meta.url);
try {
  const data = JSON.parse(await readFile(fixture, 'utf8'));
  process.stdout.write(JSON.stringify(buildReview(data), null, 2) + '\n');
} catch (error) {
  process.stderr.write('Review failed: ' + error.message + '\n');
  process.exitCode = 1;
}
