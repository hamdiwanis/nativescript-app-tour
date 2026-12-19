import { TourController } from './core/tour';
import type { TourEvents, TourOptions, TourStop } from './core/types';

export * from './common';

/**
 * A tour: a sequence of stops, each pointing at a view with a title and a
 * description.
 *
 * ```ts
 * const tour = new AppTour([
 *   { view: page.getViewById('search'), title: 'Search', description: 'Find anything from here.' },
 * ]);
 * await tour.show();
 * ```
 */
export declare class AppTour extends TourController {
  constructor(stops: TourStop[], handlers?: TourEvents, options?: TourOptions);
  /** Has the user finished or skipped the tour with this id? */
  static hasSeen(id: string): boolean;
  /** Forgets that the tour with this id was seen, so `showOnce` shows it again. */
  static forget(id: string): void;
}
