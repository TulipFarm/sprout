import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(fileURLToPath(new URL('../../', import.meta.url)));

test('sprout/no-comments bans comments, preserves directives and shebangs, and enforces ratchets', async () => {
  const directory = await mkdtemp(path.join(root, '.no-comments-test-'));
  try {
    await mkdir(path.join(directory, 'src'), { recursive: true });
    const ratchetFile = path.join(directory, 'ratchet.json');
    await writeFile(ratchetFile, JSON.stringify({ 'src/ratcheted.ts': 1 }));

    const config = {
      jsPlugins: [path.join(root, 'tools/lint/no-comments.mjs')],
      rules: {
        'sprout/no-comments': ['error', { ratchetFile, rootDir: directory }],
      },
    };
    const configPath = path.join(directory, '.oxlintrc.json');
    await writeFile(configPath, JSON.stringify(config));

    const cases = [
      ['clean.ts', 'export const x = 1;\n', 0],
      ['shebang.ts', '#!/usr/bin/env node\nexport const x = 1;\n', 0],
      [
        'directives.ts',
        '// @vitest-environment jsdom\n// oxlint-disable-next-line no-unused-vars\n// @ts-expect-error test\nexport const x = /* @__PURE__ */ (() => 1)();\n',
        0,
      ],
      ['line-comment.ts', '// tautology\nexport const x = 1;\n', 1, 'Code comments are banned'],
      ['block-comment.ts', '/* block */\nexport const x = 1;\n', 1, 'Code comments are banned'],
      ['jsx-comment.tsx', 'export const C = () => <div>{/* comment */}</div>;\n', 1, 'Code comments are banned'],
      ['ratcheted.ts', '// existing comment\nexport const x = 1;\n', 0],
    ];

    for (const [name, source, expectedStatus, expectedText] of cases) {
      const filename = path.join(directory, 'src', name);
      await writeFile(filename, source);
      const result = spawnSync(
        process.execPath,
        [path.join(root, 'node_modules/oxlint/bin/oxlint'), '--config', configPath, filename],
        { cwd: directory, encoding: 'utf8' },
      );
      const output = result.stdout + result.stderr;
      assert.equal(result.status, expectedStatus, `${name}: ${output}`);
      if (expectedText) {
        assert(output.includes(expectedText), `${name}: expected "${expectedText}"\n${output}`);
      }
    }

    const ratchetedFile = path.join(directory, 'src/ratcheted.ts');
    await writeFile(ratchetedFile, '// one\n// two\nexport const x = 1;\n');
    const overBudget = spawnSync(
      process.execPath,
      [path.join(root, 'node_modules/oxlint/bin/oxlint'), '--config', configPath, ratchetedFile],
      { cwd: directory, encoding: 'utf8' },
    );
    assert.equal(overBudget.status, 1, overBudget.stdout + overBudget.stderr);
    assert((overBudget.stdout + overBudget.stderr).includes('ratchet budget: 1, found: 2'));

    await writeFile(ratchetedFile, 'export const x = 1;\n');
    const staleBudget = spawnSync(
      process.execPath,
      [path.join(root, 'node_modules/oxlint/bin/oxlint'), '--config', configPath, ratchetedFile],
      { cwd: directory, encoding: 'utf8' },
    );
    assert.equal(staleBudget.status, 1, staleBudget.stdout + staleBudget.stderr);
    assert((staleBudget.stdout + staleBudget.stderr).includes('Lower or remove its entry'));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
