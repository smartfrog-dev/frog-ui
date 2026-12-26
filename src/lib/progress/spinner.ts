import {
  ChangeDetectionStrategy,
  Component,
  input,
  ViewEncapsulation,
} from '@angular/core';

/**
 * Frog UI Spinner - `<fr-spinner label="Loading" />`.
 * role="status" with the label as its name: a screen reader hears what is loading.
 * size in px (20).
 */
@Component({
  selector: 'fr-spinner',
  template: '',
  styleUrl: './progress.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'fr-spinner',
    role: 'status',
    '[attr.aria-label]': 'label()',
    '[style.width.px]': 'size()',
    '[style.height.px]': 'size()',
  },
})
export class SpinnerComponent {
  readonly label = input.required<string>();
  readonly size = input(20);
}
