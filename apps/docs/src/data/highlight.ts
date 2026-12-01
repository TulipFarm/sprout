import { codeToHtml } from 'shiki';

export async function highlight(code: string, lang: string) {
  const html = await codeToHtml(code, {
    lang,
    themes: { light: 'github-light-high-contrast', dark: 'github-dark-default' },
    defaultColor: false,
  });
  return html.match(/<code[^>]*>([\s\S]*)<\/code>/)?.[1] ?? '';
}
