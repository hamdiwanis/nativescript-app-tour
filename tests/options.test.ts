import { describe, expect, it } from 'vitest';
import { BUILT_IN_STYLE, counterText, DEFAULT_LABELS, resolveLabels, resolveStop } from '../src/core/options';

describe('resolveStop', () => {
  const view = { x: 0, y: 0, width: 10, height: 10 };

  it('fills every field from the built-in look', () => {
    const s = resolveStop({ view });
    expect(s).toMatchObject({ ...BUILT_IN_STYLE, title: '', description: '' });
    expect(s.view).toBe(view);
  });

  it('prefers the stop, then each layer in order', () => {
    const s = resolveStop(
      { view, titleTextColor: 'red' },
      { titleTextColor: 'blue', outerCircleColor: 'green' },
      { outerCircleColor: 'orange', rippleColor: 'pink' },
    );
    expect(s.titleTextColor).toBe('red');
    expect(s.outerCircleColor).toBe('green');
    expect(s.rippleColor).toBe('pink');
  });

  it('keeps falsy values (1.x dropped them)', () => {
    const s = resolveStop({ view, outerCircleOpacity: 0, title: '' }, { title: 'Default', dismissable: true }, { dismissable: true });
    expect(s.outerCircleOpacity).toBe(0);
    expect(s.title).toBe('');
    expect(resolveStop({ view, dismissable: false }, { dismissable: true }).dismissable).toBe(false);
  });

  it('takes dismissable from defaults (1.x ignored them)', () => {
    expect(resolveStop({ view }, { dismissable: true }).dismissable).toBe(true);
  });

  it('clamps opacity', () => {
    expect(resolveStop({ view, outerCircleOpacity: 3 }).outerCircleOpacity).toBe(1);
    expect(resolveStop({ view, outerCircleOpacity: -1 }).outerCircleOpacity).toBe(0);
  });

  it('does not mutate the stop', () => {
    const stop = { view };
    resolveStop(stop, { title: 'x' });
    expect(stop).toEqual({ view });
  });
});

describe('resolveLabels', () => {
  it('is null without buttons', () => {
    expect(resolveLabels(undefined)).toBeNull();
    expect(resolveLabels(false)).toBeNull();
  });
  it('uses English labels for true and merges objects', () => {
    expect(resolveLabels(true)).toEqual(DEFAULT_LABELS);
    expect(resolveLabels({ next: 'Weiter' })).toEqual({ ...DEFAULT_LABELS, next: 'Weiter' });
  });
});

describe('counterText', () => {
  it('is 1-based', () => {
    expect(counterText('{current} of {total}', 0, 3)).toBe('1 of 3');
    expect(counterText('{current}/{total}', 2, 3)).toBe('3/3');
  });
});
