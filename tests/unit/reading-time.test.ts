import { describe, expect, it } from 'vitest';

import { readingTime } from '../../src/lib/format';

const words = (n: number) => Array.from({ length: n }, () => 'mot').join(' ');
const code = (lines: number) => ['```bash', ...Array.from({ length: lines - 2 }, () => 'ls -la'), '```'].join('\n');

describe('readingTime', () => {
  it('counts about 220 words per minute', () => {
    expect(readingTime(words(660))).toBe(3);
    expect(readingTime(words(1100))).toBe(5);
  });

  it('never shows less than one minute', () => {
    expect(readingTime('')).toBe(1);
    expect(readingTime(words(20))).toBe(1);
  });

  it('counts code blocks by lines, about 40 per minute', () => {
    expect(readingTime(`${words(440)}\n\n${code(80)}`)).toBe(4);
  });

  it('ignores the words inside code blocks', () => {
    const block = ['```txt', words(2200), '```'].join('\n');
    expect(readingTime(block)).toBe(1);
  });

  it('ignores HTML tags and their attributes, but keeps their text', () => {
    const video = `<video src="/demo.mp4" controls aria-label="${words(660)}"></video>`;
    expect(readingTime(`${words(440)}\n\n${video}`)).toBe(2);
    expect(readingTime(`<strong>${words(660)}</strong>`)).toBe(3);
  });

  it('ignores the alt text of images', () => {
    expect(readingTime(`${words(440)}\n\n![${words(660)}](./image.png)`)).toBe(2);
  });
});
