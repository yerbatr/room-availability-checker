import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import App from '@/App';

const markup = renderToStaticMarkup(createElement(App));

function expectLabeledControl(labelText: string, id: string, controlTag: 'select' | 'input') {
  expect(markup).toMatch(new RegExp(`<label for="${id}"[^>]*>\\s*${labelText}\\s*</label>`));
  expect(markup).toContain(`<${controlTag} id="${id}"`);
}

describe('App form labels', () => {
  it('associates the Room label with the room selector', () => {
    expectLabeledControl('Room', 'room-select', 'select');
  });

  it('associates the Start Time label with its input', () => {
    expectLabeledControl('Start time', 'start-time', 'input');
  });

  it('associates the End Time label with its input', () => {
    expectLabeledControl('End time', 'end-time', 'input');
  });

  it('offers an explicit end-of-day choice for 24:00', () => {
    expect(markup).toContain('Set to 24:00');
  });
});
