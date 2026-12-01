import { readFileSync, readdirSync, realpathSync } from 'node:fs';

const rootName = specifier =>
  specifier
    .split('/')
    .slice(0, specifier.startsWith('@') ? 2 : 1)
    .join('/');

const docsDir = new URL('./', import.meta.url);
const sproutDir = new URL('../../packages/sprout/', import.meta.url);

function packageCopy(fromDir, name) {
  try {
    return realpathSync(new URL(`node_modules/${name}`, fromDir));
  } catch {
    return undefined;
  }
}

function sproutSpecifier(specifier) {
  const name = rootName(specifier);
  const shared = packageCopy(docsDir, name);
  if (!shared || shared !== packageCopy(sproutDir, name))
    throw new Error(`apps/docs must depend on ${name} at Sprout's version so Vite pre-bundles the same copy.`);
  return specifier;
}

function bareImports(packageDir, toId) {
  const { dependencies = {} } = JSON.parse(readFileSync(new URL('package.json', packageDir), 'utf8'));
  const source = new URL('src/', packageDir);
  const found = [];
  for (const file of readdirSync(source, { recursive: true })) {
    if (!/\.(tsx?|astro)$/.test(file)) continue;
    const text = readFileSync(new URL(file, source), 'utf8');
    const imports = text.matchAll(
      /^import\s+(?!type\b)[^;]*?from\s+["']([^."'][^"']*)["']|\bimport\(\s*["']([^."'][^"']*)["']\s*\)/gm,
    );
    for (const [, staticSpecifier, dynamicSpecifier] of imports) {
      const specifier = staticSpecifier ?? dynamicSpecifier;
      const name = rootName(specifier);
      if (name in dependencies && name !== '@tulipfarm/sprout') found.push(toId(specifier));
    }
  }
  return found;
}

const wholeSurface = ['@base-ui/react'];

function exportedEntries(name) {
  const { exports } = JSON.parse(readFileSync(`${packageCopy(sproutDir, name)}/package.json`, 'utf8'));
  return Object.keys(exports)
    .filter(key => key !== './package.json' && !/\.(css|json)$/.test(key))
    .map(key => (key === '.' ? name : `${name}/${key.slice(2)}`));
}

export function docsOptimizedDeps() {
  const scanned = [...bareImports(sproutDir, sproutSpecifier), ...bareImports(docsDir, specifier => specifier)].filter(
    specifier => !wholeSurface.includes(rootName(specifier)),
  );
  return [...new Set([...scanned, ...wholeSurface.flatMap(name => exportedEntries(sproutSpecifier(name)))])].sort();
}
