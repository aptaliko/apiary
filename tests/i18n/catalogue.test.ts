import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { el } from '@/i18n/el';

// Every key passed to t('…') anywhere in src/ must exist in the Greek catalogue.
function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) return sourceFiles(full);
    return /\.(ts|tsx)$/.test(name) ? [full] : [];
  });
}

describe('message catalogue', () => {
  it('has every key that the source passes to t()', () => {
    const used = new Set<string>();
    for (const file of sourceFiles(path.resolve(process.cwd(), 'src'))) {
      const text = readFileSync(file, 'utf8');
      for (const match of text.matchAll(/\bt\('([^']+)'\)/g)) used.add(match[1]);
    }
    const missing = [...used].filter((key) => !(key in el));
    expect(missing).toEqual([]);
  });
});
