import { readFileSync } from 'node:fs';
const here = new URL('.', import.meta.url);
/** 밝은 화면과 어두운 화면 색을 한 스타일로 합친다. */
export function css(): string {
  const dark = readFileSync(new URL('dark.css', here), 'utf8').trim();
  return readFileSync(new URL('styles.css', here), 'utf8').replace('/*dark*/',
    `@media(prefers-color-scheme:dark){:root:not([data-theme=light]){${dark}}}:root[data-theme=dark]{${dark}}`);
}
