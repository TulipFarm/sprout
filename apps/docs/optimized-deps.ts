import { readFileSync, readdirSync, realpathSync } from 'node:fs';

const rootName = (specifier: string): string =>
  specifier
    .split('/')
    .slice(0, specifier.startsWith('@') ? 2 : 1)
    .join('/');

const docsDir = new URL('./', import.meta.url);
const sproutDir = new URL('../../packages/sprout/', import.meta.url);

function packageCopy(fromDir: URL, name: string): string | undefined {
  try {
    return realpathSync(new URL(`node_modules/${name}`, fromDir));
  } catch {
    return undefined;
  }
}

function sproutSpecifier(specifier: string): string {
  const name = rootName(specifier);
  const shared = packageCopy(docsDir, name);
  if (!shared || shared !== packageCopy(sproutDir, name))
    throw new Error(`apps/docs must depend on ${name} at Sprout's version so Vite pre-bundles the same copy.`);
  return specifier;
}

function bareImports(packageDir: URL, toId: (specifier: string) => string): string[] {
  const { dependencies = {} } = JSON.parse(readFileSync(new URL('package.json', packageDir), 'utf8')) as {
    dependencies?: Record<string, string>;
  };
  const source = new URL('src/', packageDir);
  const found: string[] = [];
  for (const entry of readdirSync(source, { recursive: true, encoding: 'utf8' })) {
    const file = String(entry);
    if (!/\.(tsx?|astro)$/.test(file)) continue;
    const text = readFileSync(new URL(file, source), 'utf8');
    const imports = text.matchAll(
      /^import\s+(?!type\b)[^;]*?from\s+["']([^."'][^"']*)["']|\bimport\(\s*["']([^."'][^"']*)["']\s*\)/gm,
    );
    for (const [, staticSpecifier, dynamicSpecifier] of imports) {
      const specifier = staticSpecifier ?? dynamicSpecifier;
      if (!specifier) continue;
      const name = rootName(specifier);
      if (name in dependencies && name !== '@tulipfarm/sprout') found.push(toId(specifier));
    }
  }
  return found;
}

const wholeSurface = ['@base-ui/react'];

function exportedEntries(name: string): string[] {
  const { exports } = JSON.parse(readFileSync(`${packageCopy(sproutDir, name)}/package.json`, 'utf8')) as {
    exports: Record<string, unknown>;
  };
  return Object.keys(exports)
    .filter(key => key !== './package.json' && !/\.(css|json)$/.test(key))
    .map(key => (key === '.' ? name : `${name}/${key.slice(2)}`));
}

export function docsOptimizedDeps(): string[] {
  const scanned = [...bareImports(sproutDir, sproutSpecifier), ...bareImports(docsDir, specifier => specifier)].filter(
    specifier => !wholeSurface.includes(rootName(specifier)),
  );
  return [...new Set([...scanned, ...wholeSurface.flatMap(name => exportedEntries(sproutSpecifier(name)))])].sort();
}
