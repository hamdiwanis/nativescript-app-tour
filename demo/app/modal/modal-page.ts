import { EventData, Page, ShownModallyData } from '@nativescript/core';
import { AppTour } from 'nativescript-app-tour';

let close: Function | undefined;

/** Stops on views inside a modal show on top of the modal. */
export function onShownModally(args: ShownModallyData) {
  const page = args.object as Page;
  close = args.closeCallback;
  new AppTour(
    [
      { view: page.getViewById('filter-name'), title: 'Inside a modal', description: 'The tour draws over the modal, not under it.' },
      { view: page.getViewById('filter-save'), title: 'Save', description: 'Tap Done, then Save filter to close.' },
    ],
    args.context.handlers,
    { buttons: true },
  ).show();
}

export function onClose(_args: EventData) {
  close?.();
}
