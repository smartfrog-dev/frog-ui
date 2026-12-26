import { TestBed } from '@angular/core/testing';
import { fireEvent } from '@testing-library/angular';
import { provideFrogIntl, FrogIntlEn } from '../intl/frog-intl';
import { provideFrogToast } from './provide-toast';
import { FrogToast } from './toast.service';

// Texts are examples, not product text.

/** Time the region waits between clearing and writing (a repeat must be a DOM change). */
const ANNOUNCE_DELAY_MS = 100;

let toast: FrogToast;

function setUp(providers: unknown[] = []): void {
  TestBed.configureTestingModule({
    providers: [provideFrogToast(), ...(providers as never[])],
  });
  toast = TestBed.inject(FrogToast);
  TestBed.tick();
}

function wait(ms: number): void {
  vi.advanceTimersByTime(ms);
  TestBed.tick();
}

const region = () => document.querySelector('fr-toast-region') as HTMLElement;
const statusRegion = () =>
  region().querySelector('[role="status"]') as HTMLElement;
const alertRegion = () =>
  region().querySelector('[role="alert"]') as HTMLElement;
const toasts = () =>
  Array.from(region().querySelectorAll<HTMLElement>('.fr-toast'));
const button = (el: HTMLElement, name: string) =>
  Array.from(el.querySelectorAll('button')).find(
    (b) => (b.getAttribute('aria-label') ?? b.textContent?.trim()) === name,
  ) as HTMLButtonElement;

/** Elements a test puts into <body>; removed even when the test fails (no leak into other files). */
const created: HTMLElement[] = [];
function outsideButton(): HTMLButtonElement {
  const el = document.createElement('button');
  el.textContent = 'Outside';
  created.push(el);
  return el;
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  created.splice(0).forEach((el) => el.remove());
});

describe('provideFrogToast: the live regions exist before the first message', () => {
  it('one region in <body> with an empty status and an empty alert region, no toasts', () => {
    setUp();

    expect(document.querySelectorAll('fr-toast-region')).toHaveLength(1);
    expect(region().parentElement).toBe(document.body);
    expect(statusRegion().textContent).toBe('');
    expect(alertRegion().textContent).toBe('');
    expect(toasts()).toHaveLength(0);
  });
});

describe('announcement', () => {
  it.each([
    ['info', 'status'],
    ['success', 'status'],
    ['warning', 'alert'],
    ['error', 'alert'],
  ] as const)('tone %s → the %s region', (tone, role) => {
    setUp();

    toast.show('Reminder sent to Anna Berger.', { tone });
    wait(ANNOUNCE_DELAY_MS);

    const [target, other] =
      role === 'status'
        ? [statusRegion(), alertRegion()]
        : [alertRegion(), statusRegion()];
    expect(target.textContent).toBe('Reminder sent to Anna Berger.');
    expect(other.textContent).toBe('');
  });

  it('title + message + "Action: <label>" (FrogIntl.actionLabel)', () => {
    setUp();

    toast.show('The file is larger than 25 MB.', {
      tone: 'error',
      title: 'Upload failed',
      action: { label: 'Retry', run: () => undefined },
    });
    wait(ANNOUNCE_DELAY_MS);

    expect(alertRegion().textContent).toBe(
      'Upload failed. The file is larger than 25 MB. Action: Retry',
    );
  });

  it('a title that already ends with a full stop gets no second one', () => {
    setUp();

    toast.show('"City Services agreement" is completed.', {
      tone: 'success',
      title: 'Signed.',
    });
    wait(ANNOUNCE_DELAY_MS);

    expect(statusRegion().textContent).toBe(
      'Signed. "City Services agreement" is completed.',
    );
  });

  it('the action word follows the UI language', () => {
    setUp([provideFrogIntl(FrogIntlEn)]);

    toast.show('Upload failed.', {
      tone: 'error',
      action: { label: 'Retry', run: () => undefined },
    });
    wait(ANNOUNCE_DELAY_MS);

    expect(alertRegion().textContent).toBe('Upload failed. Action: Retry');
  });

  it('the same message again is announced again: the region is cleared, then written', () => {
    setUp();
    toast.show('Offline.', { tone: 'warning' });
    wait(ANNOUNCE_DELAY_MS);
    expect(alertRegion().textContent).toBe('Offline.');

    toast.show('Offline.', { tone: 'warning' });
    TestBed.tick();
    expect(alertRegion().textContent).toBe('');
    wait(ANNOUNCE_DELAY_MS);
    expect(alertRegion().textContent).toBe('Offline.');
  });

  it('two messages at once: neither is lost', () => {
    setUp();

    toast.show('One.');
    toast.show('Two.');
    wait(ANNOUNCE_DELAY_MS);

    expect(statusRegion().textContent).toBe('One. Two.');
  });

  it('a queued toast (4th) is announced when it appears, not before', () => {
    setUp();
    for (const n of [1, 2, 3]) toast.show(`Error ${n}.`, { tone: 'error' });
    wait(ANNOUNCE_DELAY_MS);

    toast.show('Fourth.', { tone: 'error' });
    wait(ANNOUNCE_DELAY_MS);
    expect(alertRegion().textContent).not.toContain('Fourth.');

    button(toasts()[0], 'Close').click();
    wait(ANNOUNCE_DELAY_MS);
    expect(alertRegion().textContent).toBe('Fourth.');
  });
});

describe('the visible toast', () => {
  it('has no role (the region speaks), message and bold title, a close button', () => {
    setUp();

    toast.show('is completed.', { tone: 'success', title: 'Signed.' });
    TestBed.tick();

    const [el] = toasts();
    expect(el.hasAttribute('role')).toBe(false);
    expect(el.querySelector('b')?.textContent).toBe('Signed.');
    expect(el.textContent).toContain('is completed.');
    expect(button(el, 'Close')).toBeTruthy();
  });

  it.each([
    ['info', 'fr-icon-info', null],
    ['success', 'fr-icon-circle-check', 'fr-toast--success'],
    ['warning', 'fr-icon-triangle-alert', 'fr-toast--warning'],
    ['error', 'fr-icon-circle-alert', 'fr-toast--error'],
  ] as const)(
    'tone %s: icon %s (as in Alert), class %s',
    (tone, iconClass, toneClass) => {
      setUp();

      toast.show('Text.', { tone });
      TestBed.tick();

      const [el] = toasts();
      const icon = el.querySelector(':scope > svg');
      expect(icon).toHaveClass('fr-ico', iconClass);
      expect(icon).toHaveAttribute('aria-hidden', 'true');
      if (toneClass) expect(el).toHaveClass(toneClass);
      else expect(el.className).not.toMatch(/fr-toast--/);
    },
  );

  it('the close button closes it; info is the default tone', () => {
    setUp();
    toast.show('Text.');
    TestBed.tick();

    button(toasts()[0], 'Close').click();
    TestBed.tick();

    expect(toasts()).toHaveLength(0);
  });

  it('the action runs and then the toast closes', () => {
    setUp();
    const run = vi.fn();
    toast.show('The file is larger than 25 MB.', {
      tone: 'error',
      action: { label: 'Retry', run },
    });
    TestBed.tick();

    button(toasts()[0], 'Retry').click();
    TestBed.tick();

    expect(run).toHaveBeenCalledTimes(1);
    expect(toasts()).toHaveLength(0);
  });
});

describe('time', () => {
  it('info and success leave after 5000 ms, not earlier', () => {
    setUp();
    toast.show('Info.');
    toast.show('Success.', { tone: 'success' });

    wait(4999);
    expect(toasts()).toHaveLength(2);
    wait(1);
    expect(toasts()).toHaveLength(0);
  });

  it('durationMs sets the time', () => {
    setUp();
    toast.show('Short.', { durationMs: 2000 });

    wait(1999);
    expect(toasts()).toHaveLength(1);
    wait(1);
    expect(toasts()).toHaveLength(0);
  });

  it('warning, error and any toast with an action stay until closed', () => {
    setUp();
    toast.show('Warning.', { tone: 'warning', durationMs: 1000 });
    toast.show('Error.', { tone: 'error' });
    toast.show('Signed.', {
      tone: 'success',
      action: { label: 'Open', run: () => undefined },
    });

    wait(60_000);

    expect(toasts()).toHaveLength(3);
  });

  it('the mouse over the toast pauses its timer; the rest of the time is kept', () => {
    setUp();
    toast.show('Info.');
    wait(3000);

    fireEvent.mouseEnter(toasts()[0]);
    wait(10_000);
    expect(toasts()).toHaveLength(1);

    fireEvent.mouseLeave(toasts()[0]);
    wait(1999);
    expect(toasts()).toHaveLength(1);
    wait(1);
    expect(toasts()).toHaveLength(0);
  });

  it('the focus inside the toast pauses its timer', () => {
    setUp();
    toast.show('Info.');
    wait(3000);

    button(toasts()[0], 'Close').focus();
    wait(10_000);
    expect(toasts()).toHaveLength(1);

    (document.activeElement as HTMLElement).blur();
    wait(2000);
    expect(toasts()).toHaveLength(0);
  });

  it('max 3 visible; the 4th waits, and its timer starts only when it appears', () => {
    setUp();
    for (const n of [1, 2, 3]) toast.show(`Error ${n}.`, { tone: 'error' });
    toast.show('Info.');
    TestBed.tick();
    expect(toasts()).toHaveLength(3);

    wait(10_000);
    button(toasts()[0], 'Close').click();
    TestBed.tick();
    expect(toasts().map((t) => t.textContent?.trim())).toEqual([
      'Error 2.',
      'Error 3.',
      'Info.',
    ]);

    wait(4999);
    expect(toasts()).toHaveLength(3);
    wait(1);
    expect(toasts()).toHaveLength(2);
  });
});

describe('focus', () => {
  it('never takes the focus itself', () => {
    setUp();
    const outside = document.body.appendChild(outsideButton());
    outside.focus();

    toast.show('Error.', { tone: 'error' });
    TestBed.tick();

    expect(document.activeElement).toBe(outside);
  });

  it('closing the toast you tabbed into returns the focus to where it was before', () => {
    setUp();
    const outside = document.body.insertBefore(outsideButton(), region());
    toast.show('Error.', { tone: 'error' });
    TestBed.tick();
    outside.focus();

    const close = button(toasts()[0], 'Close');
    close.focus();
    close.click();
    TestBed.tick();

    expect(toasts()).toHaveLength(0);
    expect(document.activeElement).toBe(outside);
  });
});

describe('without provideFrogToast()', () => {
  it('show() reports the missing provider in the console and does not throw', () => {
    const error = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);
    const service = TestBed.inject(FrogToast);

    expect(() => service.show('Text.')).not.toThrow();
    expect(error).toHaveBeenCalledWith(
      expect.stringContaining('provideFrogToast()'),
    );
    error.mockRestore();
  });
});
