import { describe, expect, it } from 'vitest';

import { DIGITS, yearSign } from '../../src/scripts/decor/year';

describe('yearSign', () => {
  it('has ten different digits of the same size', () => {
    expect(new Set(DIGITS.map((digit) => digit.join('\n'))).size).toBe(10);
    for (const digit of DIGITS) {
      expect(digit.map((row) => row.length)).toEqual(Array(7).fill(6));
    }
  });

  it('draws the year it is given', () => {
    const draw = (year: number) => yearSign(year, 0, 2, () => 50);
    expect(draw(2027)).toContain('data-year="2027"');
    expect(draw(2028)).not.toBe(draw(2027).replace('2027', '2028'));
  });
});
