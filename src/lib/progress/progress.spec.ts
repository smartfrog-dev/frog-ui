import { Injectable, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { render, screen } from '@testing-library/angular';
import {
  FrogIntl,
  FrogIntlDe,
  FrogIntlEn,
  FrogIntlRu,
  provideFrogIntl,
} from '../intl/frog-intl';
import { ProgressComponent } from './progress';
import { ProgressRingComponent } from './progress-ring';
import { SpinnerComponent } from './spinner';

// Texts are examples, not product text.

const NBSP = ' ';
// getByText collapses whitespace by default, NBSP included; the exact text matters here.
const exact = { normalizer: (text: string) => text };

describe('fr-spinner', () => {
  it('is a status with the given name; 20 px by default', async () => {
    await render(`<fr-spinner label="Loading" />`, {
      imports: [SpinnerComponent],
    });

    const spinner = screen.getByRole('status', { name: 'Loading' });
    expect(spinner.classList).toContain('fr-spinner');
    expect(spinner.style.width).toBe('20px');
    expect(spinner.style.height).toBe('20px');
  });

  it('size in px', async () => {
    await render(`<fr-spinner label="Loading" [size]="32" />`, {
      imports: [SpinnerComponent],
    });

    expect(screen.getByRole('status').style.width).toBe('32px');
  });
});

describe('fr-progress', () => {
  it('a progressbar named by its visible label, with value, range and the percent', async () => {
    await render(`<fr-progress label="Recognizing text" [value]="68" />`, {
      imports: [ProgressComponent],
    });

    const bar = screen.getByRole('progressbar', { name: 'Recognizing text' });
    expect(bar.classList).toContain('fr-progress');
    expect(bar.getAttribute('aria-valuenow')).toBe('68');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('100');
    expect(bar.getAttribute('aria-valuetext')).toBe('68%');
    expect((bar.firstElementChild as HTMLElement).style.width).toBe('68%');
    // The visible percent is the same text; hidden from screen readers (the bar says it).
    const percent = screen.getByText('68%', exact);
    expect(percent.getAttribute('aria-hidden')).toBe('true');
    expect(percent.classList).toContain('fr-num');
  });

  it.each([
    [FrogIntlDe, `68${NBSP}%`],
    [FrogIntlEn, '68%'],
    [FrogIntlRu, `68${NBSP}%`],
  ])('the percent follows the UI language: %o → %s', async (intl, text) => {
    await render(`<fr-progress label="Recognizing text" [value]="68" />`, {
      imports: [ProgressComponent],
      providers: [provideFrogIntl(intl)],
    });

    expect(screen.getByRole('progressbar').getAttribute('aria-valuetext')).toBe(
      text,
    );
    expect(screen.getByText(text, exact)).toBeTruthy();
  });

  it('a fraction is shown rounded: 33.4 → 33%', async () => {
    await render(`<fr-progress label="Uploading" [value]="33.4" />`, {
      imports: [ProgressComponent],
    });

    expect(screen.getByRole('progressbar').getAttribute('aria-valuetext')).toBe(
      '33%',
    );
  });

  it.each([
    [-5, '0'],
    [140, '100'],
  ])('the value stays within 0–100: %d → %s', async (value, now) => {
    await render(`<fr-progress label="Uploading" [value]="value" />`, {
      imports: [ProgressComponent],
      componentProperties: { value },
    });

    const bar = screen.getByRole('progressbar');
    expect(bar.getAttribute('aria-valuenow')).toBe(now);
    expect((bar.firstElementChild as HTMLElement).style.width).toBe(`${now}%`);
  });

  it('value null → indeterminate: no aria-valuenow, no percent, the sweep class', async () => {
    await render(`<fr-progress label="Preparing" [value]="null" />`, {
      imports: [ProgressComponent],
    });

    const bar = screen.getByRole('progressbar', { name: 'Preparing' });
    expect(bar.classList).toContain('is-indeterminate');
    expect(bar.hasAttribute('aria-valuenow')).toBe(false);
    expect(bar.hasAttribute('aria-valuetext')).toBe(false);
    expect(screen.queryByText(/%/)).toBeNull();
  });

  it.each([
    ['success', 'fr-progress--success'],
    ['error', 'fr-progress--error'],
  ])('tone %s → %s', async (tone, cls) => {
    await render(`<fr-progress label="x" [value]="50" [tone]="tone" />`, {
      imports: [ProgressComponent],
      componentProperties: { tone },
    });

    expect(screen.getByRole('progressbar').classList).toContain(cls);
  });

  it('two bars on a page have different label ids', async () => {
    await render(
      `<fr-progress label="One" [value]="1" /><fr-progress label="Two" [value]="2" />`,
      { imports: [ProgressComponent] },
    );

    expect(screen.getByRole('progressbar', { name: 'One' })).toBeTruthy();
    expect(screen.getByRole('progressbar', { name: 'Two' })).toBeTruthy();
  });

  it('follows a language switch at run time', async () => {
    @Injectable()
    class SwitchableIntl extends FrogIntl {
      readonly removeLabel = signal('Remove').asReadonly();
      readonly closeLabel = signal('Close').asReadonly();
      readonly actionLabel = signal('Action').asReadonly();
      readonly current = signal('de-DE');
      readonly locale = this.current.asReadonly();
    }
    const { fixture } = await render(
      `<fr-progress label="Recognizing text" [value]="68" />`,
      {
        imports: [ProgressComponent],
        providers: [provideFrogIntl(SwitchableIntl)],
      },
    );

    (TestBed.inject(FrogIntl) as SwitchableIntl).current.set('en-GB');
    fixture.detectChanges();

    expect(screen.getByRole('progressbar').getAttribute('aria-valuetext')).toBe(
      '68%',
    );
  });
});

describe('fr-progress-ring', () => {
  it('a named progressbar; the SVG (r 20, track and bar) is decoration', async () => {
    const { container } = await render(
      `<fr-progress-ring label="Recognizing text" [value]="68" />`,
      { imports: [ProgressRingComponent] },
    );

    const ring = screen.getByRole('progressbar', { name: 'Recognizing text' });
    expect(ring.getAttribute('aria-valuenow')).toBe('68');
    expect(ring.getAttribute('aria-valuetext')).toBe('68%');
    const svg = container.querySelector('svg.fr-ring') as SVGElement;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('width')).toBe('48');
    const bar = svg.querySelector('.fr-ring-bar') as SVGCircleElement;
    // 2πr = 125.66; 32 % of it left open.
    expect(Number(bar.getAttribute('stroke-dasharray'))).toBeCloseTo(125.66, 1);
    expect(Number(bar.getAttribute('stroke-dashoffset'))).toBeCloseTo(40.21, 1);
    expect(svg.querySelector('.fr-ring-track')).not.toBeNull();
  });

  it('showValue: the percent in the centre (hidden from screen readers, the ring says it)', async () => {
    await render(
      `<fr-progress-ring label="Recognizing text" [value]="68" showValue [size]="64" />`,
      { imports: [ProgressRingComponent] },
    );

    const value = screen.getByText('68%', exact);
    expect(value.getAttribute('aria-hidden')).toBe('true');
    expect(document.querySelector('svg.fr-ring')?.getAttribute('width')).toBe(
      '64',
    );
  });

  it('without showValue there is no visible percent', async () => {
    await render(`<fr-progress-ring label="Recognizing text" [value]="68" />`, {
      imports: [ProgressRingComponent],
    });

    expect(screen.queryByText(/%/)).toBeNull();
  });
});
