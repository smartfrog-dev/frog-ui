import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  ViewEncapsulation,
} from '@angular/core';
import { FrogIntl } from '../intl/frog-intl';
import { clampPercent, formatPercent } from './percent';

export type ProgressTone = 'brand' | 'success' | 'error';

let nextId = 0;

/**
 * Frog UI Progress - `<fr-progress label="Recognizing text" [value]="68" />`. The visible label row (label left, percent right) above a 6 px bar.
 *
 * - The bar is role="progressbar", named by the visible label (aria-labelledby).
 * - The percent is formatted per UI language (FrogIntl.locale) and given to screen
 *   readers as aria-valuetext; the visible copy is aria-hidden, so it is not read twice.
 * - value null = indeterminate: a sweeping bar, no aria-valuenow, no percent.
 */
@Component({
  selector: 'fr-progress',
  template: `
    <div class="fr-progress-head">
      <span class="fr-caption fr-progress-label" [id]="labelId">{{
        label()
      }}</span>
      @if (text(); as text) {
        <span class="fr-caption fr-num" aria-hidden="true">{{ text }}</span>
      }
    </div>
    <div
      class="fr-progress"
      role="progressbar"
      [class.fr-progress--success]="tone() === 'success'"
      [class.fr-progress--error]="tone() === 'error'"
      [class.is-indeterminate]="percent() === null"
      [attr.aria-labelledby]="labelId"
      aria-valuemin="0"
      aria-valuemax="100"
      [attr.aria-valuenow]="percent()"
      [attr.aria-valuetext]="text()"
    >
      <span [style.width.%]="percent()"></span>
    </div>
  `,
  styleUrl: './progress.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.fr-progress-item--error]': 'tone() === "error"' },
})
export class ProgressComponent {
  /** 0–100; null = indeterminate. */
  readonly value = input.required<number | null>();
  readonly label = input.required<string>();
  readonly tone = input<ProgressTone>('brand');

  private readonly intl = inject(FrogIntl);
  protected readonly labelId = `fr-progress-label-${nextId++}`;

  protected readonly percent = computed(() => {
    const value = this.value();
    return value === null ? null : clampPercent(value);
  });
  protected readonly text = computed(() => {
    const percent = this.percent();
    return percent === null ? null : formatPercent(percent, this.intl.locale());
  });
}
