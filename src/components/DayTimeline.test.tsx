import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DayTimeline } from '@/components/DayTimeline';

function renderTimeline(checkStart: number | null, checkEnd: number | null, checkResult: 'available' | 'unavailable' | null) {
  return renderToStaticMarkup(createElement(DayTimeline, {
    bookings: [],
    currentTime: 8 * 60 + 30,
    checkStart,
    checkEnd,
    checkResult,
  }));
}

describe('DayTimeline', () => {
  it('keeps the default 07:00–22:00 display range when the checked slot fits', () => {
    const markup = renderTimeline(600, 660, 'available');

    expect(markup).toContain('07:00');
    expect(markup).toContain('22:00');
  });

  it('expands to show the complete checked interval after 22:00', () => {
    const markup = renderTimeline(22 * 60 + 30, 23 * 60 + 30, 'available');

    expect(markup).toContain('23:00');
    expect(markup).toContain('24:00');
    expect(markup).toMatch(/left:91\.1764\d*%;width:5\.8823\d*%/);
  });
});
