import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  Directive,
  ElementRef,
  HostAttributeToken,
  inject,
  input,
  isDevMode,
  ViewEncapsulation,
} from '@angular/core';
import { IconComponent } from '../icon/icon';
import { FR_FORM_FIELD } from '../form-field/form-field-context';

export type NativeSelectSize = 'md' | 'sm' | 'touch';

/**
 * `<fr-select-wrap>` - the frame of a native select, as
 * (`<span class="fr-field-wrap"><select class="fr-select">…</select><svg class="fr-ico">`).
 * It loads the styles and draws the chevron: decorative (aria-hidden), click-through
 * (pointer-events: none in .fr-field-wrap .fr-ico), colour from the tokens via currentColor.
 */
@Component({
  selector: 'fr-select-wrap',
  imports: [IconComponent],
  template: `<ng-content /><svg
      frIcon="chevron-down"
      class="fr-ico"
      aria-hidden="true"
    ></svg>`,
  styleUrls: ['../form-field/form-field.css', './native-select.css'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'fr-field-wrap' },
})
export class SelectWrapComponent {}

/**
 * `select[fr-select]` - Frog UI classes on the native `<select>`. It stays native, so the
 * keyboard, screen readers and Angular forms work as the browser made them.
 * Inside fr-form-field it takes the id and ARIA links, like fr-input; outside it needs a
 * name of its own (aria-label / aria-labelledby).
 */
@Directive({
  selector: 'select[fr-select]',
  host: {
    '[class]': 'hostClass()',
    '[attr.id]': 'id',
    // `size` is the Frog UI size here. A static size="sm" would otherwise stay as the native
    // attribute (visible rows) and turn the select into a list box.
    '[attr.size]': 'null',
    '[attr.aria-describedby]': 'field?.describedBy() ?? null',
    '[attr.aria-invalid]': 'field?.invalid() ? "true" : null',
    '[attr.aria-required]': 'field?.required() ? "true" : null',
  },
})
export class NativeSelectDirective {
  readonly size = input<NativeSelectSize>('md');

  protected readonly field = inject(FR_FORM_FIELD, { optional: true });

  readonly id: string | null =
    inject(new HostAttributeToken('id'), { optional: true }) ??
    this.field?.generatedId ??
    null;

  protected readonly hostClass = computed(() => {
    const classes = ['fr-select'];
    if (this.size() === 'sm') classes.push('fr-select--sm');
    if (this.size() === 'touch') classes.push('fr-select--touch');
    if (this.field?.invalid()) classes.push('is-invalid');
    return classes.join(' ');
  });

  constructor() {
    if (!isDevMode()) return;
    // Without the wrapper there are no styles and no chevron.
    if (!inject(SelectWrapComponent, { optional: true })) {
      throw new Error(
        'select[fr-select] must be placed inside <fr-select-wrap>.',
      );
    }
    // The name is often a binding ([attr.aria-label]="t(…)"), so it is checked once
    // rendered, not from the static attributes.
    const element =
      inject<ElementRef<HTMLSelectElement>>(ElementRef).nativeElement;
    afterNextRender(() => {
      const named =
        this.field !== null ||
        element.hasAttribute('aria-label') ||
        element.hasAttribute('aria-labelledby');
      if (!named) {
        console.error(
          'select[fr-select] needs a name: aria-label, aria-labelledby or a surrounding fr-form-field.',
          element,
        );
      }
    });
  }
}
