import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { forget, hasSeen, TourController, type PresentedStop, type StopActions, type TourPlatform } from '../src/core/tour';
import type { TourEvents, TourOptions, TourStop, TourStorage } from '../src/core/types';

/** A presenter that records what it was asked to draw. */
function fakePlatform(ready: (t: object) => boolean = () => true) {
  const shown: PresentedStop[] = [];
  let actions: StopActions | null = null;
  let dismissed = 0;
  const store = new Set<string>();
  const storage: TourStorage = { has: (k) => store.has(k), set: (k) => void store.add(k), remove: (k) => void store.delete(k) };
  const platform: TourPlatform = {
    createPresenter: () => ({
      present(p, a) {
        shown.push(p);
        actions = a;
      },
      dismiss() {
        dismissed++;
      },
    }),
    isReady: ready,
    storage: () => storage,
    rtl: () => false,
    reducedMotion: () => false,
  };
  return {
    platform,
    shown,
    storage,
    get actions() {
      return actions!;
    },
    get dismissed() {
      return dismissed;
    },
  };
}

const flush = () => new Promise((r) => setTimeout(r, 0));
const view = (n: number) => ({ x: n, y: n, width: 10, height: 10 });
const stops = (n: number): TourStop[] => Array.from({ length: n }, (_, i) => ({ view: view(i), title: `Stop ${i}` }));

function tour(s: TourStop[], handlers: TourEvents = {}, options: TourOptions = {}, f = fakePlatform()) {
  return { t: new TourController(s, handlers, options, f.platform), f };
}

describe('TourController', () => {
  afterEach(() => {
    TourController.defaults = {};
  });

  it('shows the first stop and fires onShow', async () => {
    const onShow = vi.fn();
    const { t, f } = tour(stops(3), { onShow });
    void t.show();
    await flush();
    expect(t.isShowing).toBe(true);
    expect(t.currentIndex).toBe(0);
    expect(f.shown[0]).toMatchObject({ index: 0, total: 3, labels: null, rtl: false, animate: true });
    expect(f.shown[0].stop.title).toBe('Stop 0');
    expect(onShow).toHaveBeenCalledWith(0);
  });

  it('steps through and finishes, firing 1.x and new events', async () => {
    const h = { onStep: vi.fn(), onFinish: vi.fn(), finish: vi.fn(), onCancel: vi.fn() };
    const { t, f } = tour(stops(2), h);
    const done = t.show();
    await flush();
    f.actions.next();
    await flush();
    expect(t.currentIndex).toBe(1);
    f.actions.next();
    expect(await done).toEqual({ completed: true, index: 1 });
    expect(h.onStep.mock.calls).toEqual([[0], [1]]);
    expect(h.onFinish).toHaveBeenCalledOnce();
    expect(h.finish).toHaveBeenCalledOnce();
    expect(h.onCancel).not.toHaveBeenCalled();
    expect(t.isShowing).toBe(false);
    expect(t.currentIndex).toBe(-1);
    expect(f.dismissed).toBe(1);
  });

  it('cancels with the current index', async () => {
    const onCancel = vi.fn();
    const { t, f } = tour(stops(3), { onCancel });
    const done = t.show();
    await flush();
    f.actions.next();
    await flush();
    f.actions.cancel();
    expect(await done).toEqual({ completed: false, index: 1 });
    expect(onCancel).toHaveBeenCalledWith(1);
  });

  it('goes back', async () => {
    const { t, f } = tour(stops(3));
    void t.show();
    await flush();
    f.actions.back(); // no-op on the first stop
    await flush();
    expect(t.currentIndex).toBe(0);
    f.actions.next();
    await flush();
    f.actions.back();
    await flush();
    expect(t.currentIndex).toBe(0);
    expect(f.shown.map((s) => s.index)).toEqual([0, 1, 0]);
  });

  it('ends on an outside tap only when dismissable', async () => {
    const onCancel = vi.fn();
    const s = stops(2);
    s[1].dismissable = true;
    const { t, f } = tour(s, { onCancel });
    void t.show();
    await flush();
    f.actions.outside();
    expect(t.isShowing).toBe(true);
    f.actions.next();
    await flush();
    f.actions.outside();
    expect(onCancel).toHaveBeenCalledWith(1);
  });

  it('ignores actions from a stop that is no longer shown', async () => {
    const onStep = vi.fn();
    const { t, f } = tour(stops(3), { onStep });
    void t.show();
    await flush();
    const stale = f.actions;
    stale.next();
    await flush();
    stale.next();
    expect(onStep).toHaveBeenCalledTimes(1);
    expect(t.currentIndex).toBe(1);
  });

  it('merges stop, tour and app-wide defaults', async () => {
    TourController.defaults = { outerCircleColor: 'navy', rippleColor: 'pink' };
    const { t, f } = tour([{ view: view(0), titleTextColor: 'red' }]);
    t.defaults = { outerCircleColor: 'teal', titleTextColor: 'blue' };
    void t.show();
    await flush();
    expect(f.shown[0].stop).toMatchObject({ titleTextColor: 'red', outerCircleColor: 'teal', rippleColor: 'pink' });
  });

  it('passes options through', async () => {
    const { t, f } = tour(stops(1), {}, { buttons: { next: 'Weiter' }, rtl: true, animate: false });
    void t.show();
    await flush();
    expect(f.shown[0]).toMatchObject({ rtl: true, animate: false });
    expect(f.shown[0].labels?.next).toBe('Weiter');
    expect(f.shown[0].labels?.skip).toBe('Skip');
  });

  it('runs before() and resolves lazy views', async () => {
    const order: string[] = [];
    let target: object | null = null;
    const { t, f } = tour([
      {
        view: () => target,
        before: async () => {
          order.push('before');
          await new Promise((r) => setTimeout(r, 5));
          target = view(7);
        },
      },
    ]);
    void t.show();
    await new Promise((r) => setTimeout(r, 30));
    expect(order).toEqual(['before']);
    expect(f.shown[0].target).toEqual(view(7));
  });

  it('keeps going when before() throws', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { t, f } = tour([{ view: view(0), before: () => { throw new Error('boom'); } }]);
    void t.show();
    await flush();
    expect(f.shown).toHaveLength(1);
    expect(err).toHaveBeenCalled();
    err.mockRestore();
  });

  describe('missing views', () => {
    beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}));
    afterEach(() => vi.restoreAllMocks());

    it('waits for a view to be ready', async () => {
      let ready = false;
      const f = fakePlatform(() => ready);
      const { t } = tour(stops(1), {}, {}, f);
      void t.show();
      await new Promise((r) => setTimeout(r, 20));
      expect(f.shown).toHaveLength(0);
      ready = true;
      await new Promise((r) => setTimeout(r, 80));
      expect(f.shown).toHaveLength(1);
    });

    it('skips a stop whose view never shows up', async () => {
      const s = stops(3);
      s[1].view = null;
      const { t, f } = tour(s, {}, { targetTimeout: 0 });
      void t.show();
      await flush();
      f.actions.next();
      await flush();
      expect(t.currentIndex).toBe(2);
      f.actions.back();
      await flush();
      expect(t.currentIndex).toBe(0);
    });

    it('finishes when the last stops are missing', async () => {
      const s = stops(2);
      s[1].view = null;
      const { t, f } = tour(s, {}, { targetTimeout: 0 });
      const done = t.show();
      await flush();
      f.actions.next();
      expect(await done).toEqual({ completed: true, index: 0 });
    });

    it('cancels when no stop can be shown', async () => {
      const { t } = tour([{ view: null }], {}, { targetTimeout: 0 });
      expect(await t.show()).toEqual({ completed: false, index: -1 });
    });
  });

  it('finishes at once with no stops', async () => {
    const onFinish = vi.fn();
    const { t } = tour([], { onFinish });
    expect(await t.show()).toEqual({ completed: true, index: -1 });
    expect(onFinish).toHaveBeenCalled();
  });

  it('reset() hides without events and can show again', async () => {
    const h = { onCancel: vi.fn(), onFinish: vi.fn() };
    const { t, f } = tour(stops(2), h);
    void t.show();
    await flush();
    t.reset();
    expect(t.isShowing).toBe(false);
    expect(f.dismissed).toBe(1);
    expect(h.onCancel).not.toHaveBeenCalled();
    void t.show();
    await flush();
    expect(t.currentIndex).toBe(0);
  });

  it('show() while showing jumps and returns the same promise', async () => {
    const { t } = tour(stops(3));
    const a = t.show();
    await flush();
    const b = t.show(2);
    await flush();
    expect(a).toBe(b);
    expect(t.currentIndex).toBe(2);
  });

  it('updateStops() restarts a showing tour', async () => {
    const { t, f } = tour(stops(2));
    void t.show();
    await flush();
    f.actions.next();
    await flush();
    t.updateStops(stops(4));
    await flush();
    expect(t.currentIndex).toBe(0);
    expect(f.shown.at(-1)!.total).toBe(4);
  });

  it('refresh() redraws without firing onShow', async () => {
    const onShow = vi.fn();
    const { t, f } = tour(stops(2), { onShow });
    void t.show();
    await flush();
    t.refresh();
    await flush();
    expect(f.shown).toHaveLength(2);
    expect(onShow).toHaveBeenCalledTimes(1);
  });

  describe('showOnce', () => {
    it('shows once, then resolves to null', async () => {
      const f = fakePlatform();
      const { t } = tour(stops(1), {}, {}, f);
      const first = t.showOnce('welcome');
      await flush();
      f.actions.next();
      expect(await first).toEqual({ completed: true, index: 0 });
      expect(hasSeen(f.storage, 'welcome')).toBe(true);
      expect(await t.showOnce('welcome')).toBeNull();
      forget(f.storage, 'welcome');
      expect(hasSeen(f.storage, 'welcome')).toBe(false);
    });

    it('counts a skipped tour as seen', async () => {
      const f = fakePlatform();
      const { t } = tour(stops(2), {}, {}, f);
      const first = t.showOnce('welcome');
      await flush();
      f.actions.cancel();
      await first;
      expect(hasSeen(f.storage, 'welcome')).toBe(true);
    });
  });
});
