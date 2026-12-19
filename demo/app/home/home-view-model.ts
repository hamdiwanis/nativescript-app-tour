import { Frame, Observable, Page, View } from '@nativescript/core';
import { AppTour, TourEvents, TourStop } from 'nativescript-app-tour';

// App-wide defaults, applied to every tour in the app.
AppTour.defaults = { outerCircleOpacity: 0.97 };

const ONCE_ID = 'demo-welcome';

export class HomeViewModel extends Observable {
  log = 'No tour yet.';
  onceLabel = '';
  private lines: string[] = [];

  constructor(private page: Page) {
    super();
    this.updateOnceLabel();
  }

  /** Every stop on this page, with Next / Back / Skip and a counter. */
  async guided() {
    const tour = new AppTour(
      [
        { view: this.view('search'), title: 'Search', description: 'Find any message, person or file from here.' },
        { view: this.view('avatar'), title: 'Your account', description: 'Profile, notifications and sign out.' },
        { view: this.view('message'), title: 'Messages', description: 'Swipe a message to archive it.' },
        { view: this.view('compose'), title: 'Write', description: 'Start a new message.', outerCircleColor: '#006427' },
        { view: this.view('tab-stats'), title: 'Stats', description: 'See how your week went.' },
      ],
      this.handlers('guided'),
      { buttons: true },
    );
    const result = await tour.show();
    this.add(`show() resolved: ${JSON.stringify(result)}`);
  }

  /** The 1.x look and API: tap the target to move on, tap outside to dismiss. */
  classic() {
    const stops: TourStop[] = [
      { view: this.view('search'), title: 'Feature 1', description: 'Tap the circle to continue.', dismissable: true },
      { view: this.view('compose'), title: 'Feature 2', description: 'Custom colours per stop.', outerCircleColor: '#c8ff7a', titleTextColor: '#002a10', descriptionTextColor: '#006427', innerCircleColor: '#4fb406', rippleColor: '#006427' },
      { view: this.view('avatar'), title: 'Feature 3', description: 'Fixed circle sizes.', innerCircleRadius: 40, outerCircleRadius: 260 },
    ];
    // 1.x event names still work.
    const handlers: TourEvents = {
      finish: () => this.add('classic: finish'),
      onStep: (i) => this.add(`classic: onStep ${i}`),
      onCancel: (i) => this.add(`classic: onCancel ${i}`),
    };
    const tour = new AppTour(stops, handlers);
    tour.defaults = { titleTextSize: 28 }; // per-tour defaults, as in 1.x
    tour.reset();
    tour.show();
  }

  /** before() navigates; the view is looked up once the page is there. */
  acrossPages() {
    const tour = new AppTour(
      [
        { view: this.view('tab-stats'), title: 'Stats', description: 'Next we open the Stats page for you.' },
        {
          before: () => this.navigate('stats/stats-page'),
          view: () => Frame.topmost().currentPage.getViewById('chart'),
          title: 'Your week',
          description: 'Messages per day. This stop lives on another page.',
        },
        {
          view: () => Frame.topmost().currentPage.getViewById('streak'),
          title: 'Streaks',
          description: 'Reply every day to keep it going.',
        },
        {
          before: () => this.back(),
          view: () => this.view('compose'),
          title: 'Back home',
          description: 'And back again. Tours can span the whole app.',
        },
      ],
      this.handlers('pages'),
      { buttons: true },
    );
    tour.show();
  }

  /** Arabic labels, laid out right to left. */
  rtl() {
    const tour = new AppTour(
      [
        { view: this.view('search'), title: 'البحث', description: 'ابحث عن أي رسالة أو شخص أو ملف من هنا.' },
        { view: this.view('compose'), title: 'رسالة جديدة', description: 'اضغط هنا لكتابة رسالة.' },
      ],
      this.handlers('rtl'),
      { rtl: true, buttons: { next: 'التالي', back: 'السابق', skip: 'تخطي', done: 'تم', counter: '{current} من {total}' } },
    );
    tour.show();
  }

  /** showOnce(): skipped the second time, until forget(). */
  async once() {
    if (AppTour.hasSeen(ONCE_ID)) {
      AppTour.forget(ONCE_ID);
      this.add('forget(): the welcome tour will show again');
      return this.updateOnceLabel();
    }
    const tour = new AppTour(
      [
        { view: this.view('message'), title: 'Welcome!', description: 'This tour shows once. Finish or skip it, then tap the button again.' },
        { view: this.view('compose'), title: 'Write', description: 'Start a new message.' },
      ],
      this.handlers('once'),
      { buttons: true },
    );
    const result = await tour.showOnce(ONCE_ID);
    this.add(`showOnce() resolved: ${JSON.stringify(result)}`);
    this.updateOnceLabel();
  }

  /** The modal page starts its own tour; see modal/modal-page.ts. */
  modal() {
    this.page.showModal('modal/modal-page', {
      context: { handlers: this.handlers('modal') },
      closeCallback: () => this.add('modal closed'),
      fullscreen: false,
    });
  }

  openStats() {
    this.navigate('stats/stats-page');
  }

  private view(id: string): View {
    return this.page.getViewById(id);
  }

  private navigate(moduleName: string): Promise<void> {
    return new Promise((resolve) => {
      const frame = Frame.topmost();
      const done = () => {
        frame.off(Frame.navigatedToEvent, done);
        resolve();
      };
      frame.on(Frame.navigatedToEvent, done);
      frame.navigate(moduleName);
    });
  }

  private back(): Promise<void> {
    const frame = Frame.topmost();
    if (frame.currentPage === this.page) return Promise.resolve();
    return new Promise((resolve) => {
      const done = () => {
        frame.off(Frame.navigatedToEvent, done);
        resolve();
      };
      frame.on(Frame.navigatedToEvent, done);
      frame.goBack();
    });
  }

  private handlers(name: string): TourEvents {
    return {
      onShow: (i) => this.add(`${name}: onShow ${i}`),
      onStep: (i) => this.add(`${name}: onStep ${i}`),
      onFinish: () => this.add(`${name}: onFinish`),
      onCancel: (i) => this.add(`${name}: onCancel ${i}`),
    };
  }

  private updateOnceLabel() {
    this.set('onceLabel', AppTour.hasSeen(ONCE_ID) ? 'Show once: seen, tap to forget' : 'Show once: welcome tour');
  }

  private add(line: string) {
    this.lines.unshift(line);
    this.lines.length = Math.min(this.lines.length, 8);
    this.set('log', this.lines.join('\n'));
  }
}
